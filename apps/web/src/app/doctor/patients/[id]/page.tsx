'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth-store';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';

export default function DoctorPatientCardPage() {
  const params = useParams();
  const { accessToken } = useAuthStore();
  const [patient, setPatient] = useState<any>(null);

  useEffect(() => {
    if (accessToken && params.id) {
      api<{ data: any }>(`/users/patients/${params.id}`, { token: accessToken })
        .then((res) => setPatient(res.data));
    }
  }, [accessToken, params.id]);

  if (!patient) return <DashboardLayout role="doctor" title="Карточка пациента">Загрузка...</DashboardLayout>;

  return (
    <DashboardLayout role="doctor" title={`${patient.lastName} ${patient.firstName}`}>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="space-y-2 pt-6">
            <h3 className="text-xl font-semibold">Личные данные</h3>
            <p>Email: {patient.user?.email}</p>
            <p>Телефон: {patient.phone || '—'}</p>
            <p>Дата рождения: {new Date(patient.dateOfBirth).toLocaleDateString('ru-RU')}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <h3 className="mb-4 text-xl font-semibold">Документы</h3>
            {patient.documents?.map((d: any) => (
              <p key={d.id} className="mb-2">
                {d.fileName} — {formatDate(d.uploadedAt)}
              </p>
            ))}
            {!patient.documents?.length && <p className="text-muted-foreground">Нет документов</p>}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent className="pt-6">
            <h3 className="mb-4 text-xl font-semibold">История консультаций</h3>
            {patient.appointments?.map((a: any) => (
              <div key={a.id} className="mb-3 border-b pb-3">
                <p>{formatDate(a.scheduledAt)} — {a.doctor?.specialty?.name}</p>
                {a.consultation?.medicalRecord?.diagnosis && (
                  <p className="text-muted-foreground">Диагноз: {a.consultation.medicalRecord.diagnosis}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
