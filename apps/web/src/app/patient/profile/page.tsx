'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/auth-store';
import { api } from '@/lib/api';

export default function PatientProfilePage() {
  const { accessToken, user, fetchMe } = useAuthStore();
  const profile = user?.patientProfile;
  const [form, setForm] = useState({
    firstName: profile?.firstName || '',
    lastName: profile?.lastName || '',
    phone: profile?.phone || '',
  });
  const [saved, setSaved] = useState(false);

  const save = async () => {
    if (!accessToken) return;
    await api('/users/profile', {
      method: 'PATCH',
      token: accessToken,
      body: JSON.stringify(form),
    });
    await fetchMe();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <DashboardLayout role="patient" title="Профиль">
      <Card className="max-w-md">
        <CardContent className="space-y-4 pt-6">
          <Input
            placeholder="Имя"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
          />
          <Input
            placeholder="Фамилия"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
          />
          <Input
            placeholder="Телефон"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Button onClick={save}>{saved ? 'Сохранено!' : 'Сохранить'}</Button>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
