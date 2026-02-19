'use client';

import { signOut } from 'next-auth/react';

export default function SignOutButton() {
  return <button onClick={() => signOut({ callbackUrl: '/auth/login' })} className="btn-secondary">Sair</button>;
}
