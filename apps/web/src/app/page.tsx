import Link from 'next/link';
import { Stethoscope, Calendar, FileText, Video, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  { icon: Calendar, title: 'Запись', desc: 'Выберите специальность, врача и удобное время' },
  { icon: FileText, title: 'Анализы', desc: 'Загрузите PDF, JPG или PNG до консультации' },
  { icon: Video, title: 'Видео', desc: 'Онлайн-приём с видео, аудио и чатом' },
  { icon: ClipboardList, title: 'Заключение', desc: 'Получите медицинское заключение и PDF' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold text-primary">TeleMed Cloud</span>
          </div>
          <div className="flex gap-3">
            <Link href="/login">
              <Button variant="outline" size="lg">
                Войти
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg">Регистрация</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-b from-medical-light to-background py-20">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-5xl">
            Дистанционные консультации
            <br />
            <span className="text-primary">с врачами ведущих клиник</span>
          </h1>
          <p className="mb-10 text-xl text-muted-foreground">
            Запишитесь на приём, загрузите анализы и получите заключение — не выходя из дома
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto">
                Записаться на приём
              </Button>
            </Link>
            <Link href="#features">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Узнать больше
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section id="features" className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-12 text-center text-3xl font-bold">Как это работает</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, desc }, i) => (
              <div key={title} className="medical-card text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Icon className="h-8 w-8 text-primary" />
                </div>
                <div className="mb-2 text-sm font-medium text-primary">Шаг {i + 1}</div>
                <h3 className="mb-2 text-xl font-semibold">{title}</h3>
                <p className="text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-muted-foreground">
        © 2026 TeleMed Cloud. Все права защищены.
      </footer>
    </div>
  );
}
