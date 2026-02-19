import Link from 'next/link';
import { ReactNode } from 'react';
import { getCurrentUser } from '@/lib/session';
import { redirect } from 'next/navigation';
import SignOutButton from './sign-out-button';

export default async function AppShell({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/auth/login');

  return (
    <main className="min-h-screen">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="font-semibold">Controle Escolar</Link>
            <nav className="flex gap-3 text-sm">
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/turmas">Turmas</Link>
              <Link href="/lancamentos">Lançamentos</Link>
              {user.role === 'ADMIN' && <Link href="/admin">Admin</Link>}
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span>{user.name}</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <section className="max-w-6xl mx-auto p-4">{children}</section>
    </main>
  );
}
