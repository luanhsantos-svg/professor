'use client';

import { useEffect, useMemo, useState } from 'react';

export default function TurmaDetalheClient({ id }: { id: string }) {
  const [data, setData] = useState<any>();
  const [namesText, setNamesText] = useState('');
  const [search, setSearch] = useState('');

  async function load() {
    const d = await fetch(`/api/classrooms/${id}`).then((r) => r.json());
    setData(d);
  }
  useEffect(() => { load(); }, [id]);

  async function importBatch() {
    const names = namesText.split('\n');
    await fetch('/api/students/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ classRoomId: id, names }) });
    setNamesText('');
    load();
  }

  async function inactivate(studentId: string) {
    if (!confirm('Inativar aluno?')) return;
    await fetch(`/api/students/${studentId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'INACTIVE' }) });
    load();
  }

  const students = useMemo(() => data?.students?.filter((s: any) => s.fullName.toLowerCase().includes(search.toLowerCase())) ?? [], [data, search]);

  if (!data) return <p>Carregando...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{data.name} - {data.grade} {data.section}</h1>
      <div className="card">
        <h2 className="font-semibold">Importar alunos em lote</h2>
        <textarea className="input min-h-32 mt-2" placeholder="Um aluno por linha" value={namesText} onChange={(e) => setNamesText(e.target.value)} />
        <button className="btn-primary mt-2" onClick={importBatch}>Importar</button>
      </div>
      <div className="card">
        <h2 className="font-semibold mb-2">Alunos</h2>
        <input className="input mb-2" placeholder="Buscar aluno" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="space-y-2">
          {students.map((s: any) => (
            <div className="flex justify-between border-b pb-1" key={s.id}>
              <span>{s.fullName} <small className="text-slate-400">({s.status})</small></span>
              {s.status === 'ACTIVE' && <button className="btn-secondary" onClick={() => inactivate(s.id)}>Inativar</button>}
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h2 className="font-semibold">Histórico de lançamentos</h2>
        <ul className="text-sm mt-2 space-y-1">
          {data.records.map((r: any) => <li key={r.id}>{new Date(r.date).toLocaleDateString('pt-BR')} - {r.type} ({r.items.length} itens)</li>)}
        </ul>
      </div>
    </div>
  );
}
