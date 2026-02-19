import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const { classRoomId, names } = await req.json();
  const classroom = await prisma.classRoom.findFirst({ where: { id: classRoomId, OR: [{ ownerTeacherId: user.id }, { teachers: { some: { teacherId: user.id } } }] } });
  if (!classroom && user.role !== 'ADMIN') return NextResponse.json({ error: 'Sem acesso' }, { status: 403 });

  const cleanNames = names.map((n: string) => n.trim()).filter(Boolean);
  await prisma.student.createMany({
    data: cleanNames.map((fullName: string) => ({ classRoomId, fullName })),
    skipDuplicates: true
  });

  return NextResponse.json({ ok: true, total: cleanNames.length });
}
