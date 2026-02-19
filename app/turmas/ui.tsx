'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function TurmasClient() {
  const [turmas, setTurmas] = useState<any[]>([]);
  const [form, setForm] = useState({ name: '', grade: '', section: '', shift: 'Manhã', schoolYear: new Date().getFullYear() });

  async function load() {
    const data = await fetch('/api/classrooms').then((r) => r.json());
    setTurmas(data);
  }
  useEffect(() => { load(); }, []);

  async function createClass(e: React.FormEvent) {
    e.preventDefault();
    await fetch('/api/classrooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setForm({ ...form, name: '', grade: '', section: '' });
    load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Turmas</h1>
      <form onSubmit={createClass} className="card grid md:grid-cols-5 gap-2">
        <input className="input" placeholder="Nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="input" placeholder="Série" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} />
        <input className="input" placeholder="Turma" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} />
        <input className="input" placeholder="Turno" value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })} />
        <button className="btn-primary">Criar turma</button>
      </form>
      <div className="grid md:grid-cols-2 gap-3">
        {turmas.map((t) => (
          <Link key={t.id} href={`/turmas/${t.id}`} className="card block hover:border-blue-500">
            <h3 className="font-semibold">{t.name}</h3>
            <p>{t.grade} - {t.section} - {t.shift}</p>
            <p className="text-sm text-slate-500">Alunos ativos: {t._count.students}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
