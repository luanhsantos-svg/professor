'use client';

import { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function DashboardClient() {
  const [data, setData] = useState<any>();

  useEffect(() => {
    fetch('/api/dashboard').then((r) => r.json()).then(setData);
  }, []);

  if (!data) return <p>Carregando...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="card"><p>Turmas</p><strong>{data.cards.classes}</strong></div>
        <div className="card"><p>Alunos ativos</p><strong>{data.cards.students}</strong></div>
        <div className="card"><p>Freq. semanal</p><strong>{data.cards.weeklyAvg.toFixed(1)}%</strong></div>
        <div className="card"><p>Freq. mensal</p><strong>{data.cards.monthlyAvg.toFixed(1)}%</strong></div>
        <div className="card"><p>Freq. bimestral</p><strong>{data.cards.bimesterAvg.toFixed(1)}%</strong></div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold mb-2">Ranking de turmas (semanal)</h2>
          <Bar data={{ labels: data.ranking.map((r: any) => r.name), datasets: [{ label: '% presença', data: data.ranking.map((r: any) => r.value), backgroundColor: '#2563eb' }] }} />
        </div>
        <div className="card">
          <h2 className="font-semibold mb-2">Alunos destaque</h2>
          <ul className="space-y-1 text-sm">
            {data.highlights.map((h: any) => <li key={h.name}>{h.name} - Presença {h.attendance.toFixed(0)}% | Tarefas {h.task.toFixed(0)}%</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
