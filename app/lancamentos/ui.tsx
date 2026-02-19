'use client';

import { useEffect, useMemo, useState } from 'react';

type Status = 'P' | 'F' | 'R' | 'NR';

export default function LancamentosClient() {
  const [classes, setClasses] = useState<any[]>([]);
  const [classRoomId, setClassRoomId] = useState('');
  const [type, setType] = useState<'ATTENDANCE' | 'TASK'>('ATTENDANCE');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [students, setStudents] = useState<any[]>([]);
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch('/api/classrooms').then((r) => r.json()).then((data) => {
      setClasses(data);
      if (data.length) setClassRoomId(data[0].id);
    });
  }, []);

  useEffect(() => {
    if (!classRoomId) return;
    fetch(`/api/classrooms/${classRoomId}`).then((r) => r.json()).then((d) => {
      const active = d.students.filter((s: any) => s.status === 'ACTIVE');
      setStudents(active);
      const initial: Record<string, Status> = {};
      active.forEach((s: any) => { initial[s.id] = type === 'ATTENDANCE' ? 'P' : 'R'; });
      setStatuses(initial);
    });
  }, [classRoomId, type]);

  const options = useMemo(() => type === 'ATTENDANCE' ? ['P', 'F'] : ['R', 'NR', 'F'], [type]);

  function markAll(status: Status) {
    const next: Record<string, Status> = {};
    students.forEach((s) => { next[s.id] = status; });
    setStatuses(next);
  }

  async function save() {
    setMsg('');
    const payload = {
      classRoomId,
      type,
      date,
      note,
      items: students.map((s) => ({ studentId: s.id, status: statuses[s.id] }))
    };
    const res = await fetch('/api/records', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) {
      const err = await res.json();
      setMsg(err.error || 'Erro ao salvar');
      return;
    }
    setMsg('Lançamento salvo com sucesso!');
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Lançamento em lote</h1>
      <div className="card grid md:grid-cols-4 gap-2">
        <select className="input" value={classRoomId} onChange={(e) => setClassRoomId(e.target.value)}>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select className="input" value={type} onChange={(e) => setType(e.target.value as any)}>
          <option value="ATTENDANCE">Frequência</option>
          <option value="TASK">Tarefa</option>
        </select>
        <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        <input className="input" placeholder="Observação opcional" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <div className="card flex flex-wrap gap-2">
        {options.map((o) => <button key={o} className="btn-secondary" onClick={() => markAll(o as Status)}>Marcar todos como {o}</button>)}
      </div>
      <div className="card space-y-2">
        {students.map((s) => (
          <div key={s.id} className="flex flex-col md:flex-row md:items-center justify-between border-b pb-2 gap-2">
            <span>{s.fullName}</span>
            <div className="flex gap-2">
              {options.map((o) => (
                <button key={o} className={`px-4 py-2 rounded-full border ${statuses[s.id] === o ? 'bg-blue-600 text-white border-blue-600' : 'bg-white'}`} onClick={() => setStatuses((p) => ({ ...p, [s.id]: o as Status }))}>{o}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button className="btn-primary" onClick={save}>Salvar Lançamento</button>
      {msg && <p className="text-sm font-medium">{msg}</p>}
    </div>
  );
}
