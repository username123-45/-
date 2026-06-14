'use client';

import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth-store';
import { api } from '@/lib/api';

export default function AdminDashboard() {
  const { accessToken } = useAuthStore();
  const [kpi, setKpi] = useState<any>(null);
  const [byDay, setByDay] = useState<any[]>([]);
  const [doctorLoad, setDoctorLoad] = useState<any[]>([]);
  const [avgDuration, setAvgDuration] = useState<any>(null);

  useEffect(() => {
    if (!accessToken) return;
    api<{ data: any }>('/admin/kpi', { token: accessToken }).then((r) => setKpi(r.data));
    api<{ data: any[] }>('/admin/charts/consultations-by-day', { token: accessToken }).then((r) => setByDay(r.data));
    api<{ data: any[] }>('/admin/charts/doctor-load', { token: accessToken }).then((r) => setDoctorLoad(r.data));
    api<{ data: any }>('/admin/charts/avg-duration', { token: accessToken }).then((r) => setAvgDuration(r.data));
  }, [accessToken]);

  const kpiCards = [
    { label: 'Консультаций', value: kpi?.totalConsultations ?? '—' },
    { label: 'Среднее ожидание', value: kpi ? `${kpi.avgWaitMinutes} мин` : '—' },
    { label: 'Активные врачи', value: kpi?.activeDoctors ?? '—' },
    { label: 'Активные пациенты', value: kpi?.activePatients ?? '—' },
  ];

  return (
    <DashboardLayout role="admin" title="Admin Dashboard">
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((c) => (
          <Card key={c.label}>
            <CardContent className="pt-6">
              <p className="text-3xl font-bold text-primary">{c.value}</p>
              <p className="text-muted-foreground">{c.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Консультации по дням</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={byDay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#0EA5E9" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Загрузка врачей</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={doctorLoad}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="appointments" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Средняя длительность приёма</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-secondary">
              {avgDuration?.avgDurationMinutes ?? 0} мин
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
