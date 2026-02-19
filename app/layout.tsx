import './globals.css';
import { ReactNode } from 'react';
import { SessionProviderWrapper } from './components/session-provider';

export const metadata = {
  title: 'Controle Escolar',
  description: 'Controle de frequência e tarefas por turma'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <SessionProviderWrapper>{children}</SessionProviderWrapper>
      </body>
    </html>
  );
}
