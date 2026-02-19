import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  const { classRoomId, type, date, note, items } = await req.json();

  const classRoom = await prisma.classRoom.findFirst({ where: { id: classRoomId, OR: [{ ownerTeacherId: user.id }, { teachers: { some: { teacherId: user.id } } }] } });
  if (!classRoom && user.role !== 'ADMIN') return NextResponse.json({ error: 'Sem acesso' }, { status: 403 });

  const recordDate = new Date(date);
  recordDate.setHours(0, 0, 0, 0);

  const existing = await prisma.record.findUnique({
    where: {
      classRoomId_type_date: { classRoomId, type, date: recordDate }
    }
  });

  if (existing) return NextResponse.json({ error: 'Registro duplicado para esta data/tipo/turma' }, { status: 409 });

  const record = await prisma.record.create({
    data: {
      classRoomId,
      type,
      date: recordDate,
      note,
      teacherId: user.id,
      items: {
        create: items.map((i: { studentId: string; status: string }) => ({ studentId: i.studentId, status: i.status }))
      }
    },
    include: { items: true }
  });

  return NextResponse.json(record, { status: 201 });
}
