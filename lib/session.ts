import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  return session?.user as ({ id: string; role: 'ADMIN' | 'PROFESSOR'; name?: string; email?: string }) | undefined;
}
