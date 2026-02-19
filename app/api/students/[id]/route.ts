import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  const body = await req.json();

  const student = await prisma.student.findUnique({ where: { id: params.id }, include: { classRoom: true } });
  if (!student) return NextResponse.json({ error: 'Aluno não encontrado' }, { status: 404 });

  const hasAccess = user.role === 'ADMIN' || student.classRoom.ownerTeacherId === user.id;
  if (!hasAccess) return NextResponse.json({ error: 'Sem acesso' }, { status: 403 });

  const updated = await prisma.student.update({
    where: { id: params.id },
    data: {
      fullName: body.fullName ?? student.fullName,
      registrationCode: body.registrationCode ?? student.registrationCode,
      status: body.status ?? student.status,
      inactivatedAt: body.status === 'INACTIVE' ? new Date() : null
    }
  });

  return NextResponse.json(updated);
}
