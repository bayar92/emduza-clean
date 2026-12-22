import type { Metadata } from 'next';
import AdminLoadingProvider from '@/components/AdminLoadingProvider';
import AdminNavBar from '@/components/AdminNavbar';

export const metadata: Metadata = {
  title: 'Удирдлага | ЭМДҮЗ',
  robots: { index: false, follow: false },
};

export default function DuzAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:pl-64">
      <AdminNavBar />
      <AdminLoadingProvider>{children}</AdminLoadingProvider>
    </div>
  );
}
