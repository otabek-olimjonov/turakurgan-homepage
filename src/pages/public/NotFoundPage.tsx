import { Link } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';

export default function NotFoundPage() {
  return (
    <>
      <SEOHead title="404 — Sahifa topilmadi" description="" path="/404" noindex />
      <Header />
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <p className="text-8xl font-black text-primary/20">404</p>
        <h1 className="mt-4 text-2xl font-bold text-gray-800">Sahifa topilmadi</h1>
        <p className="mt-2 text-gray-500">Siz qidirgan sahifa mavjud emas yoki ko'chirilgan.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">Bosh sahifaga qaytish</Link>
          <Link to="/yangiliklar" className="btn-secondary">Yangiliklar</Link>
          <Link to="/turizm" className="btn-secondary">Turizm</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
