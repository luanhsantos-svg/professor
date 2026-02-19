import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

async function canAccess(userId: string, classRoomId: string, role: 'ADMIN' | 'PROFESSOR') {
  if (role === 'ADMIN') return true;
  const count = await prisma.classRoom.count({
    where: { id: classRoomId, OR: [{ ownerTeacherId: userId }, { teachers: { some: { teacherId: userId } } }] }
  });
  return count > 0;
}

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  if (!(await canAccess(user.id, params.id, user.role))) return NextResponse.json({ error: 'Sem acesso' }, { status: 403 });

  const classroom = await prisma.classRoom.findUnique({
    where: { id: params.id },
    include: {
      students: { orderBy: { fullName: 'asc' } },
      records: { orderBy: { date: 'desc' }, include: { items: true } }
    }
  });

  return NextResponse.json(classroom);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  const isOwner = await prisma.classRoom.count({ where: { id: params.id, ownerTeacherId: user.id } });
  if (user.role !== 'ADMIN' && !isOwner) return NextResponse.json({ error: 'Sem acesso' }, { status: 403 });
  const body = await req.json();
  const classroom = await prisma.classRoom.update({ where: { id: params.id }, data: body });
  return NextResponse.json(classroom);
}
