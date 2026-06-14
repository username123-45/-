'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/auth-store';
import { api } from '@/lib/api';

export default function PatientAppointmentsPage() {
  const router = useRouter();
  const { accessToken } = useAuthStore();
  const [step, setStep] = useState(1);
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [complaint, setComplaint] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<{ data: any[] }>('/specialties').then((res) => setSpecialties(res.data));
  }, []);

  useEffect(() => {
    if (selectedSpecialty && accessToken) {
      api<{ data: any[] }>(`/users/doctors?specialtyId=${selectedSpecialty}`, { token: accessToken })
        .then((res) => setDoctors(res.data));
    }
  }, [selectedSpecialty, accessToken]);

  const submit = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      await api('/appointments', {
        method: 'POST',
        token: accessToken,
        body: JSON.stringify({ doctorId: selectedDoctor, scheduledAt, complaint }),
      });
      router.push('/patient');
    } catch (e) {
      alert('Ошибка записи');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="patient" title="Запись к врачу">
      <div className="mb-6 flex gap-2">
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`flex h-10 w-10 items-center justify-center rounded-full text-base font-medium ${
              step >= s ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
            }`}
          >
            {s}
          </div>
        ))}
      </div>

      <Card className="max-w-xl">
        <CardContent className="space-y-4 pt-6">
          {step === 1 && (
            <>
              <h3 className="text-xl font-semibold">Выберите специальность</h3>
              <div className="grid gap-2">
                {specialties.map((s) => (
                  <Button
                    key={s.id}
                    variant={selectedSpecialty === s.id ? 'default' : 'outline'}
                    className="justify-start"
                    onClick={() => {
                      setSelectedSpecialty(s.id);
                      setStep(2);
                    }}
                  >
                    {s.name}
                  </Button>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h3 className="text-xl font-semibold">Выберите врача</h3>
              {doctors.map((d) => (
                <Button
                  key={d.id}
                  variant={selectedDoctor === d.id ? 'default' : 'outline'}
                  className="w-full justify-start"
                  onClick={() => {
                    setSelectedDoctor(d.id);
                    setStep(3);
                  }}
                >
                  {d.lastName} {d.firstName} — {d.specialty?.name}
                </Button>
              ))}
              <Button variant="ghost" onClick={() => setStep(1)}>
                Назад
              </Button>
            </>
          )}

          {step === 3 && (
            <>
              <h3 className="text-xl font-semibold">Дата и время</h3>
              <Input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
              <Input placeholder="Жалобы (необязательно)" value={complaint} onChange={(e) => setComplaint(e.target.value)} />
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setStep(2)}>
                  Назад
                </Button>
                <Button onClick={() => setStep(4)} disabled={!scheduledAt}>
                  Далее
                </Button>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h3 className="text-xl font-semibold">Подтверждение</h3>
              <p>Дата: {new Date(scheduledAt).toLocaleString('ru-RU')}</p>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setStep(3)}>
                  Назад
                </Button>
                <Button onClick={submit} disabled={loading}>
                  {loading ? 'Запись...' : 'Подтвердить запись'}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
