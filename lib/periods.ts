export function getPeriodRange(period: 'weekly' | 'monthly' | 'bimester') {
  const now = new Date();
  const end = new Date(now);
  const start = new Date(now);

  if (period === 'weekly') {
    start.setDate(now.getDate() - 6);
  } else if (period === 'monthly') {
    start.setDate(1);
  } else {
    start.setDate(now.getDate() - 59);
  }

  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}
