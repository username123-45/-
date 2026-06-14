'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth-store';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';

export default function PatientHistoryPage() {
  const { accessToken } = useAuthStore();
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    if (accessToken) {
      api<{ data: any[] }>('/consultations/history', { token: accessToken })
        .then((res) => setHistory(res.data));
    }
  }, [accessToken]);

  return (
    <DashboardLayout role="patient" title="История консультаций">
      <div className="space-y-4">
        {history.map((c) => (
          <Card key={c.id}>
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-lg font-medium">
                    {c.appointment?.doctor?.lastName} {c.appointment?.doctor?.firstName}
                  </p>
                  <p className="text-muted-foreground">
                    {c.appointment?.doctor?.specialty?.name} • {formatDate(c.endedAt || c.createdAt)}
                  </p>
                </div>
                {c.medicalRecord?.conclusion && (
                  <div className="max-w-xl rounded-lg bg-muted p-4">
                    <p className="mb-1 font-medium">Заключение:</p>
                    <p>{c.medicalRecord.conclusion}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {!history.length && <p className="text-muted-foreground">История пуста</p>}
      </div>
    </DashboardLayout>
  );
}
