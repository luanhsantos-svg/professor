import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import { getPeriodRange } from '@/lib/periods';

async function avgAttendance(classRoomIds: string[], start: Date, end: Date) {
  const records = await prisma.record.findMany({
    where: { classRoomId: { in: classRoomIds }, type: 'ATTENDANCE', date: { gte: start, lte: end } },
    include: { items: true }
  });
  const total = records.reduce((acc, r) => acc + r.items.length, 0);
  const pres = records.reduce((acc, r) => acc + r.items.filter((i) => i.status === 'P').length, 0);
  return total ? (pres / total) * 100 : 0;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const classRooms = await prisma.classRoom.findMany({
    where: user.role === 'ADMIN' ? {} : { OR: [{ ownerTeacherId: user.id }, { teachers: { some: { teacherId: user.id } } }] },
    include: { students: { where: { status: 'ACTIVE' } } }
  });
  const ids = classRooms.map((c) => c.id);
  const weekly = getPeriodRange('weekly');
  const monthly = getPeriodRange('monthly');
  const bimester = getPeriodRange('bimester');

  const [weeklyAvg, monthlyAvg, bimesterAvg] = await Promise.all([
    avgAttendance(ids, weekly.start, weekly.end),
    avgAttendance(ids, monthly.start, monthly.end),
    avgAttendance(ids, bimester.start, bimester.end)
  ]);

  const rankingData = await Promise.all(
    classRooms.map(async (c) => ({
      id: c.id,
      name: c.name,
      value: await avgAttendance([c.id], weekly.start, weekly.end)
    }))
  );

  rankingData.sort((a, b) => b.value - a.value);

  const taskRecords = await prisma.record.findMany({
    where: { classRoomId: { in: ids }, type: 'TASK', date: { gte: bimester.start, lte: bimester.end } },
    include: { items: { include: { student: true } } }
  });
  const attendanceRecords = await prisma.record.findMany({
    where: { classRoomId: { in: ids }, type: 'ATTENDANCE', date: { gte: bimester.start, lte: bimester.end } },
    include: { items: { include: { student: true } } }
  });

  const byStudent: Record<string, { name: string; p: number; pa: number; r: number; ta: number }> = {};
  attendanceRecords.forEach((r) => r.items.forEach((i) => {
    byStudent[i.studentId] ??= { name: i.student.fullName, p: 0, pa: 0, r: 0, ta: 0 };
    byStudent[i.studentId].pa += 1;
    if (i.status === 'P') byStudent[i.studentId].p += 1;
  }));
  taskRecords.forEach((r) => r.items.forEach((i) => {
    byStudent[i.studentId] ??= { name: i.student.fullName, p: 0, pa: 0, r: 0, ta: 0 };
    byStudent[i.studentId].ta += 1;
    if (i.status === 'R') byStudent[i.studentId].r += 1;
  }));

  const highlights = Object.values(byStudent)
    .map((s) => ({
      name: s.name,
      attendance: s.pa ? (s.p / s.pa) * 100 : 0,
      task: s.ta ? (s.r / s.ta) * 100 : 0
    }))
    .filter((s) => s.attendance >= 75 || s.task >= 75)
    .sort((a, b) => b.attendance + b.task - (a.attendance + a.task))
    .slice(0, 10);

  return NextResponse.json({
    cards: {
      classes: classRooms.length,
      students: classRooms.reduce((acc, c) => acc + c.students.length, 0),
      weeklyAvg,
      monthlyAvg,
      bimesterAvg
    },
    ranking: rankingData,
    highlights
  });
}
