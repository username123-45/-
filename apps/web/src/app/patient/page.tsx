'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, Upload } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth-store';
import { api } from '@/lib/api';
import { formatDate, queueStatusLabels, queueStatusColors } from '@/lib/utils';

export default function PatientDashboard() {
  const { accessToken, user } = useAuthStore();
  const [appointments, setAppointments] = useState<any[]>([]);

  useEffect(() => {
    if (accessToken) {
      api<{ data: any[] }>('/appointments/my', { token: accessToken })
        .then((res) => setAppointments(res.data))
        .catch(console.error);
    }
  }, [accessToken]);

  const next = appointments.find((a) => a.queueStatus !== 'COMPLETED' && a.status !== 'CANCELLED');
  const name = user?.patientProfile
    ? `${user.patientProfile.firstName} ${user.patientProfile.lastName}`
    : user?.email;

  return (
    <DashboardLayout role="patient" title="Личный кабинет">
      <p className="mb-6 text-xl">Добро пожаловать, {name}</p>

      {next && (
        <Card className="mb-8 border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-xl">Следующий приём</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-2 text-lg">{formatDate(next.scheduledAt)}</p>
            <p className="mb-4">
              Врач: {next.doctor?.lastName} {next.doctor?.firstName},{' '}
              {next.doctor?.specialty?.name}
            </p>
            <span
              className={`inline-block rounded-full px-4 py-2 text-base font-medium ${queueStatusColors[next.queueStatus]}`}
            >
              {queueStatusLabels[next.queueStatus]}
            </span>
            {next.consultation && next.queueStatus === 'IN_PROGRESS' && (
              <Link href={`/consultation/${next.consultation.id}`} className="ml-4">
                <Button>Присоединиться</Button>
              </Link>
            )}
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap gap-4">
        <Link href="/patient/appointments">
          <Button size="lg">
            <Calendar className="mr-2 h-5 w-5" />
            Записаться
          </Button>
        </Link>
        <Link href="/patient/documents">
          <Button variant="secondary" size="lg">
            <Upload className="mr-2 h-5 w-5" />
            Загрузить анализы
          </Button>
        </Link>
      </div>
    </DashboardLayout>
  );
}
