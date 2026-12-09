import type { Metadata } from 'next';
import { AdminApp } from '@/components/AdminApp';

export const metadata: Metadata = { title: 'Panel · MF Tour', robots: { index: false, follow: false } };

export default function AdminPage() {
  return <AdminApp />;
}
