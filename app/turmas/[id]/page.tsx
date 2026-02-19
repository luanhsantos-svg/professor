import AppShell from '@/app/components/app-shell';
import TurmaDetalheClient from './ui';

export default function TurmaDetalhePage({ params }: { params: { id: string } }) {
  return <AppShell><TurmaDetalheClient id={params.id} /></AppShell>;
}
