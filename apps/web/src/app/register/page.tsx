'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth-store';

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading } = useAuthStore();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }
    setError('');
    try {
      await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        dateOfBirth: form.dateOfBirth,
        password: form.password,
        role: 'PATIENT',
      });
      router.push('/patient');
    } catch {
      setError('Ошибка регистрации. Возможно, email уже занят.');
    }
  };

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  return (
    <div className="flex min-h-screen items-center justify-center bg-medical-light p-6">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Регистрация пациента</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <Input placeholder="Имя" value={form.firstName} onChange={update('firstName')} required />
            <Input placeholder="Фамилия" value={form.lastName} onChange={update('lastName')} required />
            <Input
              className="sm:col-span-2"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={update('email')}
              required
            />
            <Input placeholder="Телефон" value={form.phone} onChange={update('phone')} />
            <Input type="date" value={form.dateOfBirth} onChange={update('dateOfBirth')} required />
            <Input
              type="password"
              placeholder="Пароль (мин. 8 символов)"
              value={form.password}
              onChange={update('password')}
              required
            />
            <Input
              type="password"
              placeholder="Повтор пароля"
              value={form.confirmPassword}
              onChange={update('confirmPassword')}
              required
            />
            {error && <p className="text-destructive sm:col-span-2">{error}</p>}
            <Button type="submit" className="sm:col-span-2" disabled={isLoading}>
              {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
            </Button>
          </form>
          <p className="mt-4 text-center text-muted-foreground">
            Уже есть аккаунт?{' '}
            <Link href="/login" className="text-primary hover:underline">
              Войти
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
