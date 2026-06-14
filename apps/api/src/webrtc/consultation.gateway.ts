import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from '../chat/chat.service';
import { ConsultationsService } from '../consultations/consultations.service';
import { MediaMode } from '@prisma/client';

@WebSocketGateway({
  cors: { origin: process.env.CORS_ORIGIN || 'http://localhost:3000', credentials: true },
  namespace: '/consultation',
})
export class ConsultationGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private chatService: ChatService,
    private consultationsService: ConsultationsService,
  ) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(@ConnectedSocket() client: Socket, @MessageBody() data: { consultationId: string; userId: string }) {
    client.join(data.consultationId);
    client.data.userId = data.userId;
    client.data.consultationId = data.consultationId;
    client.to(data.consultationId).emit('user-joined', { userId: data.userId, socketId: client.id });
    return { success: true };
  }

  @SubscribeMessage('offer')
  handleOffer(@ConnectedSocket() client: Socket, @MessageBody() data: { consultationId: string; offer: RTCSessionDescriptionInit }) {
    client.to(data.consultationId).emit('offer', { offer: data.offer, from: client.id });
  }

  @SubscribeMessage('answer')
  handleAnswer(@ConnectedSocket() client: Socket, @MessageBody() data: { consultationId: string; answer: RTCSessionDescriptionInit }) {
    client.to(data.consultationId).emit('answer', { answer: data.answer, from: client.id });
  }

  @SubscribeMessage('ice-candidate')
  handleIceCandidate(@ConnectedSocket() client: Socket, @MessageBody() data: { consultationId: string; candidate: RTCIceCandidateInit }) {
    client.to(data.consultationId).emit('ice-candidate', { candidate: data.candidate, from: client.id });
  }

  @SubscribeMessage('chat-message')
  async handleChatMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { consultationId: string; senderId: string; content: string },
  ) {
    const message = await this.chatService.sendMessage(data.consultationId, data.senderId, data.content);
    this.server.to(data.consultationId).emit('chat-message', message);
    return message;
  }

  @SubscribeMessage('network-quality')
  async handleNetworkQuality(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { consultationId: string; quality: string; userId: string; role: string },
  ) {
    if (data.quality === 'POOR') {
      await this.consultationsService.updateMediaMode(
        data.consultationId,
        MediaMode.AUDIO_ONLY,
        data.userId,
        data.role as any,
      );
      this.server.to(data.consultationId).emit('media-mode-change', {
        mediaMode: MediaMode.AUDIO_ONLY,
        reason: 'low_bandwidth',
      });
    }
  }

  @SubscribeMessage('queue-update')
  broadcastQueueUpdate(consultationId: string, payload: object) {
    this.server.to(consultationId).emit('queue-update', payload);
  }

  @SubscribeMessage('consultation-status')
  broadcastStatus(consultationId: string, payload: object) {
    this.server.to(consultationId).emit('consultation-status', payload);
  }
}
