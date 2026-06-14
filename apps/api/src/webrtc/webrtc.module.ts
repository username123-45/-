import { Module } from '@nestjs/common';
import { ConsultationGateway } from './consultation.gateway';
import { ChatModule } from '../chat/chat.module';
import { ConsultationsModule } from '../consultations/consultations.module';

@Module({
  imports: [ChatModule, ConsultationsModule],
  providers: [ConsultationGateway],
})
export class WebRtcModule {}
