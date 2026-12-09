import { CatalogProvider } from '@/components/CatalogProvider';
import { FloatingActions } from '@/components/FloatingActions';
import { Footer } from '@/components/Footer';
import { GlobalEvents } from '@/components/GlobalEvents';
import { Header, Topbar } from '@/components/Header';
import { getCatalog } from '@/lib/catalog';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const catalog = await getCatalog();
  return (
    <CatalogProvider catalog={catalog}>
      <a className="sr-only" href="#contenido">
        Saltar al contenido
      </a>
      <Topbar />
      <Header />
      <main id="contenido">{children}</main>
      <Footer catalog={catalog} />
      <FloatingActions />
      <GlobalEvents />
    </CatalogProvider>
  );
}
