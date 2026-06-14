'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth-store';
import { api } from '@/lib/api';
import { formatDate, queueStatusLabels, queueStatusColors } from '@/lib/utils';

const filters = [
  { value: '', label: 'Все' },
  { value: 'WAITING', label: 'Ожидает' },
  { value: 'SOON', label: 'Скоро' },
  { value: 'IN_PROGRESS', label: 'Онлайн' },
  { value: 'COMPLETED', label: 'Завершён' },
];

export default function DoctorDashboard() {
  const router = useRouter();
  const { accessToken } = useAuthStore();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [filter, setFilter] = useState('');

  const load = () => {
    if (accessToken) {
      const q = filter ? `?queueStatus=${filter}` : '';
      api<{ data: any[] }>(`/appointments/doctor${q}`, { token: accessToken })
        .then((res) => setAppointments(res.data));
    }
  };

  useEffect(load, [accessToken, filter]);

  const startConsultation = async (appointmentId: string, consultationId?: string) => {
    if (!accessToken) return;
    await api(`/consultations/start/${appointmentId}`, { method: 'POST', token: accessToken });
    load();
    if (consultationId) router.push(`/consultation/${consultationId}`);
  };

  return (
    <DashboardLayout role="doctor" title="Очередь пациентов">
      <div className="mb-6 flex flex-wrap gap-2">
        {filters.map((f) => (
          <Button
            key={f.value}
            variant={filter === f.value ? 'default' : 'outline'}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      <div className="space-y-4">
        {appointments.map((a) => (
          <Card key={a.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
              <div>
                <p className="text-lg font-medium">
                  {a.patient?.lastName} {a.patient?.firstName}
                </p>
                <p className="text-muted-foreground">{formatDate(a.scheduledAt)}</p>
                {a.complaint && <p className="mt-1 text-sm">{a.complaint}</p>}
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-4 py-2 text-base ${queueStatusColors[a.queueStatus]}`}>
                  {queueStatusLabels[a.queueStatus]}
                </span>
                <Link href={`/doctor/patients/${a.patient?.id}`}>
                  <Button variant="outline">Карточка</Button>
                </Link>
                {a.queueStatus !== 'COMPLETED' && (
                  <Button onClick={() => startConsultation(a.id, a.consultation?.id)}>
                    {a.queueStatus === 'IN_PROGRESS' ? 'Продолжить' : 'Начать приём'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {!appointments.length && <p className="text-muted-foreground">Нет пациентов в очереди</p>}
      </div>
    </DashboardLayout>
  );
}
