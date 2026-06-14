'use client';

import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth-store';

export default function DoctorProfilePage() {
  const { user } = useAuthStore();
  const profile = user?.doctorProfile;

  return (
    <DashboardLayout role="doctor" title="Профиль врача">
      <Card className="max-w-md">
        <CardContent className="space-y-2 pt-6">
          <p className="text-xl font-medium">
            {profile?.lastName} {profile?.firstName}
          </p>
          <p className="text-muted-foreground">{profile?.specialty?.name}</p>
          <p>{user?.email}</p>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
