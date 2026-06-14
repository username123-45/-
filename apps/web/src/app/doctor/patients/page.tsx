'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth-store';
import { api } from '@/lib/api';

export default function DoctorPatientsPage() {
  const { accessToken } = useAuthStore();
  const [appointments, setAppointments] = useState<any[]>([]);

  useEffect(() => {
    if (accessToken) {
      api<{ data: any[] }>('/appointments/doctor', { token: accessToken })
        .then((res) => setAppointments(res.data));
    }
  }, [accessToken]);

  const uniquePatients = appointments.reduce((acc: any[], a) => {
    if (!acc.find((p) => p.id === a.patient?.id)) acc.push(a.patient);
    return acc;
  }, []);

  return (
    <DashboardLayout role="doctor" title="Пациенты">
      <div className="grid gap-4 sm:grid-cols-2">
        {uniquePatients.map((p) => (
          <Card key={p.id}>
            <CardContent className="flex items-center justify-between pt-6">
              <p className="text-lg font-medium">
                {p.lastName} {p.firstName}
              </p>
              <Link href={`/doctor/patients/${p.id}`}>
                <Button variant="outline">Открыть</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
}
