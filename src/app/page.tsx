import { Preloader } from '@/components/Preloader';
import { SmoothScroll } from '@/components/SmoothScroll';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Showroom } from '@/components/Showroom';
import { RidersGallery } from '@/components/RidersGallery';
import { OffersBand } from '@/components/OffersBand';
import { TypesDoors } from '@/components/TypesDoors';
import { Engineering } from '@/components/Engineering';
import { RiderBlogs } from '@/components/RiderBlogs';
import { Trade } from '@/components/Trade';
import { Footer } from '@/components/Footer';
import { CartPanel } from '@/components/CartPanel';

export default function HomePage() {
  return (
    <main>
      <Preloader />
      <SmoothScroll />
      <Header />
      <Hero />
      <Showroom />
      <RidersGallery />
      <OffersBand />
      <TypesDoors />
      <Engineering />
      <RiderBlogs />
      <Trade />
      <Footer />
      <CartPanel />
    </main>
  );
}
