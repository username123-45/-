'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Calendar,
  FileText,
  History,
  User,
  Users,
  LogOut,
  Stethoscope,
  BarChart3,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from './ui/button';

const patientLinks = [
  { href: '/patient', label: 'Главная', icon: LayoutDashboard },
  { href: '/patient/appointments', label: 'Запись', icon: Calendar },
  { href: '/patient/documents', label: 'Документы', icon: FileText },
  { href: '/patient/history', label: 'История', icon: History },
  { href: '/patient/profile', label: 'Профиль', icon: User },
];

const doctorLinks = [
  { href: '/doctor', label: 'Очередь', icon: Stethoscope },
  { href: '/doctor/patients', label: 'Пациенты', icon: Users },
  { href: '/doctor/profile', label: 'Профиль', icon: User },
];

const adminLinks = [
  { href: '/admin', label: 'Dashboard', icon: BarChart3 },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: 'patient' | 'doctor' | 'admin';
  title: string;
}

export function DashboardLayout({ children, role, title }: DashboardLayoutProps) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const links =
    role === 'patient' ? patientLinks : role === 'doctor' ? doctorLinks : adminLinks;

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 flex-col border-r bg-card md:flex">
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <Stethoscope className="h-8 w-8 text-primary" />
          <span className="text-lg font-bold text-primary">TeleMed Cloud</span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex h-12 items-center gap-3 rounded-lg px-4 text-base font-medium transition-colors',
                pathname === href
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t p-4">
          <p className="mb-2 truncate text-sm text-muted-foreground">{user?.email}</p>
          <Button variant="outline" className="w-full" onClick={() => logout()}>
            <LogOut className="mr-2 h-4 w-4" />
            Выйти
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <header className="flex h-16 items-center border-b bg-card px-6">
          <h1 className="text-2xl font-semibold">{title}</h1>
        </header>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
