'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Mic, MicOff, Video, VideoOff, Send } from 'lucide-react';
import { SecureConnectionBadge } from '@/components/consultation/secure-badge';
import { NetworkQualityBanner } from '@/components/consultation/network-banner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/auth-store';
import { useConsultationStore } from '@/stores/consultation-store';
import { useWebRTC } from '@/hooks/use-webrtc';
import { api } from '@/lib/api';
import { QUICK_TAGS } from '@telemed/shared';
import { MediaMode } from '@telemed/shared';

export default function ConsultationRoomPage() {
  const params = useParams();
  const router = useRouter();
  const consultationId = params.id as string;
  const { accessToken, user } = useAuthStore();
  const { chatMessages, mediaMode } = useConsultationStore();
  const { localVideoRef, remoteVideoRef, sendChat, toggleVideo, toggleAudio } =
    useWebRTC(consultationId);

  const [consultation, setConsultation] = useState<any>(null);
  const [chatInput, setChatInput] = useState('');
  const [record, setRecord] = useState({
    complaints: '',
    anamnesis: '',
    diagnosis: '',
    conclusion: '',
    quickTags: [] as string[],
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (accessToken && consultationId) {
      api<{ data: any }>(`/consultations/${consultationId}`, { token: accessToken })
        .then((res) => {
          setConsultation(res.data);
          if (res.data.medicalRecord) {
            setRecord({
              complaints: res.data.medicalRecord.complaints || '',
              anamnesis: res.data.medicalRecord.anamnesis || '',
              diagnosis: res.data.medicalRecord.diagnosis || '',
              conclusion: res.data.medicalRecord.conclusion || '',
              quickTags: (res.data.medicalRecord.quickTags as string[]) || [],
            });
          }
        });
    }
  }, [accessToken, consultationId]);

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    sendChat(chatInput);
    setChatInput('');
  };

  const toggleTag = (tag: string) => {
    setRecord((r) => ({
      ...r,
      quickTags: r.quickTags.includes(tag)
        ? r.quickTags.filter((t) => t !== tag)
        : [...r.quickTags, tag],
    }));
  };

  const saveRecord = async () => {
    if (!accessToken || user?.role !== 'DOCTOR') return;
    setSaving(true);
    try {
      await api('/medical-records', {
        method: 'POST',
        token: accessToken,
        body: JSON.stringify({ consultationId, ...record }),
      });
      alert('Заключение сохранено');
    } finally {
      setSaving(false);
    }
  };

  const exportPdf = () => {
    if (!accessToken || !consultation?.medicalRecord?.id) {
      alert('Сначала сохраните заключение');
      return;
    }
    window.open(
      `${process.env.NEXT_PUBLIC_API_URL}/medical-records/${consultation.medicalRecord.id}/pdf`,
      '_blank',
    );
  };

  const endConsultation = async () => {
    if (!accessToken || user?.role !== 'DOCTOR') return;
    await saveRecord();
    await api(`/consultations/${consultationId}/end`, { method: 'POST', token: accessToken });
    router.push('/doctor');
  };

  const isDoctor = user?.role === 'DOCTOR';
  const showVideo = mediaMode === MediaMode.VIDEO;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-card px-6 py-4">
        <SecureConnectionBadge />
        <span className="text-lg font-medium">
          {consultation?.status === 'IN_PROGRESS' ? 'Идёт приём' : 'Консультация'}
        </span>
        {isDoctor && (
          <Button variant="destructive" onClick={endConsultation}>
            Завершить
          </Button>
        )}
      </header>

      <div className="p-4">
        <NetworkQualityBanner />
      </div>

      <div className="grid flex-1 gap-4 p-4 lg:grid-cols-2">
        {/* Left: Video */}
        <div className="space-y-4">
          <div className="relative aspect-video overflow-hidden rounded-xl bg-gray-900">
            {showVideo ? (
              <video ref={remoteVideoRef} autoPlay playsInline className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-white">
                <p className="text-xl">Режим аудио + чат</p>
              </div>
            )}
          </div>

          <div className="relative h-32 overflow-hidden rounded-lg bg-gray-800">
            {showVideo && (
              <video ref={localVideoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={toggleAudio}>
              <Mic className="h-5 w-5" />
            </Button>
            <Button variant="outline" onClick={toggleVideo}>
              {showVideo ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
            </Button>
          </div>

          <div className="rounded-xl border bg-card p-4">
            <h4 className="mb-3 font-semibold">Чат</h4>
            <div className="mb-3 max-h-40 space-y-2 overflow-y-auto">
              {chatMessages.map((m) => (
                <div key={m.id} className="rounded-lg bg-muted p-2 text-sm">
                  <span className="font-medium">{m.sender.email}: </span>
                  {m.content}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Сообщение..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
              />
              <Button onClick={handleSendChat}>
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Right: Medical form (doctor only) */}
        {isDoctor ? (
          <div className="space-y-4 rounded-xl border bg-card p-6">
            <div>
              <label className="mb-2 block font-medium">Жалобы</label>
              <textarea
                className="medical-input min-h-[80px] py-3"
                value={record.complaints}
                onChange={(e) => setRecord({ ...record, complaints: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-2 block font-medium">Анамнез</label>
              <textarea
                className="medical-input min-h-[80px] py-3"
                value={record.anamnesis}
                onChange={(e) => setRecord({ ...record, anamnesis: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-2 block font-medium">Диагноз</label>
              <textarea
                className="medical-input min-h-[80px] py-3"
                value={record.diagnosis}
                onChange={(e) => setRecord({ ...record, diagnosis: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">Быстрые теги</label>
              <div className="flex flex-wrap gap-2">
                {QUICK_TAGS.map((tag) => (
                  <Button
                    key={tag}
                    size="sm"
                    variant={record.quickTags.includes(tag) ? 'default' : 'outline'}
                    onClick={() => toggleTag(tag)}
                  >
                    {tag}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block font-medium">Заключение</label>
              <textarea
                className="medical-input min-h-[100px] py-3"
                value={record.conclusion}
                onChange={(e) => setRecord({ ...record, conclusion: e.target.value })}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={saveRecord} disabled={saving}>
                {saving ? 'Сохранение...' : 'Сохранить'}
              </Button>
              <Button variant="secondary" onClick={exportPdf}>
                Экспорт PDF
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center rounded-xl border bg-card p-6">
            <p className="text-lg text-muted-foreground">
              Ожидайте врача. Консультация идёт в режиме видео/аудио.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
