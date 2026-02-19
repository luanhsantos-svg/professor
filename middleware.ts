export { default } from 'next-auth/middleware';

export const config = {
  matcher: ['/dashboard/:path*', '/turmas/:path*', '/lancamentos/:path*', '/admin/:path*', '/nova-turma']
};
