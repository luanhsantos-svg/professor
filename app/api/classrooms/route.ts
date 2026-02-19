import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const where = user.role === 'ADMIN' ? {} : {
    OR: [{ ownerTeacherId: user.id }, { teachers: { some: { teacherId: user.id } } }]
  };

  const classrooms = await prisma.classRoom.findMany({
    where,
    include: { _count: { select: { students: true } } },
    orderBy: { createdAt: 'desc' }
  });
  return NextResponse.json(classrooms);
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  const body = await req.json();
  const classroom = await prisma.classRoom.create({
    data: {
      name: body.name,
      grade: body.grade,
      section: body.section,
      shift: body.shift,
      schoolYear: Number(body.schoolYear),
      ownerTeacherId: user.id
    }
  });
  return NextResponse.json(classroom, { status: 201 });
}
