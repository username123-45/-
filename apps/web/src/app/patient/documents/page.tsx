'use client';

import { useEffect, useState, useRef } from 'react';
import { FileText, Upload } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth-store';
import { api, apiUpload } from '@/lib/api';
import { formatDate } from '@/lib/utils';

export default function PatientDocumentsPage() {
  const { accessToken } = useAuthStore();
  const [documents, setDocuments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => {
    if (accessToken) {
      api<{ data: any[] }>('/documents/my', { token: accessToken }).then((res) => setDocuments(res.data));
    }
  };

  useEffect(load, [accessToken]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !accessToken) return;
    setUploading(true);
    try {
      await apiUpload('/documents/upload', file, accessToken);
      load();
    } catch {
      alert('Ошибка загрузки');
    } finally {
      setUploading(false);
    }
  };

  return (
    <DashboardLayout role="patient" title="Мои документы">
      <div className="mb-6">
        <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handleUpload} />
        <Button size="lg" onClick={() => fileRef.current?.click()} disabled={uploading}>
          <Upload className="mr-2 h-5 w-5" />
          {uploading ? 'Загрузка...' : 'Загрузить PDF / JPG / PNG'}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {documents.map((doc) => (
          <Card key={doc.id}>
            <CardContent className="flex items-center gap-4 pt-6">
              <FileText className="h-10 w-10 text-primary" />
              <div>
                <p className="font-medium">{doc.fileName}</p>
                <p className="text-sm text-muted-foreground">{formatDate(doc.uploadedAt)}</p>
              </div>
            </CardContent>
          </Card>
        ))}
        {!documents.length && (
          <p className="text-muted-foreground">Документы не загружены</p>
        )}
      </div>
    </DashboardLayout>
  );
}
