import { redirect } from 'next/navigation';
import AppShell from '@/app/components/app-shell';
import { getCurrentUser } from '@/lib/session';

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (user?.role !== 'ADMIN') redirect('/dashboard');

  return (
    <AppShell>
      <div className="card">
        <h1 className="text-2xl font-bold">Administração</h1>
        <p className="text-slate-600">MVP com perfil ADMIN habilitado. Próxima etapa: CRUD completo de professores e atribuições.</p>
      </div>
    </AppShell>
  );
}
