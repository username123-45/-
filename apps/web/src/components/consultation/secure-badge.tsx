import { Shield } from 'lucide-react';

export function SecureConnectionBadge() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-green-700">
      <Shield className="h-5 w-5" />
      <span className="text-base font-medium">Защищённое соединение</span>
    </div>
  );
}
