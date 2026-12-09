import type { Metadata } from 'next';
import { CotizarView } from '@/components/CotizarView';
import { getCatalog } from '@/lib/catalog';

export const revalidate = 60;
export const metadata: Metadata = {
  title: 'Cotizar · MF Tour',
  description: 'Cotiza tu traslado o tour en un minuto y confirma por WhatsApp.',
};

export default async function CotizarServicioPage({ params }: { params: Promise<{ servicio: string }> }) {
  const { servicio } = await params;
  const { settings } = await getCatalog();
  return <CotizarView preset={servicio} settings={settings} />;
}
