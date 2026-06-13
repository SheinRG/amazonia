import { Suspense, lazy, useState } from 'react';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import Preloader from './components/Preloader';
import CustomCursor from './components/CustomCursor';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Manifesto from './components/Manifesto';
import Strata from './components/Strata';
import Showcase from './components/Showcase';
import SpeciesAtlas from './components/SpeciesAtlas';
import RedList from './components/RedList';
import Footer from './components/Footer';

// Below-the-fold and the only consumer of @react-three/drei — split it out of
// the initial bundle so the heavy 3D dependency loads on demand.
const LivingCanopy = lazy(() => import('./components/LivingCanopy'));

export default function App() {
  const [ready, setReady] = useState(false);
  useSmoothScroll(ready);

  return (
    <div className="grain bg-[hsl(var(--background))] text-[hsl(var(--foreground))] min-h-screen">
      <Preloader onDone={() => setReady(true)} />
      <CustomCursor />
      <Navbar />
      <main>
        <Hero />
        <Manifesto />
        <Strata />
        <Showcase />
        <SpeciesAtlas />
        <RedList />
        <Suspense fallback={null}>
          <LivingCanopy />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
