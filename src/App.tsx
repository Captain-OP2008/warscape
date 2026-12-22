import { useEffect, useState } from 'react';
import Preloader from './components/Preloader';
import SiteHeader from './components/SiteHeader';
import Hero from './components/Hero';
import EraSection from './components/EraSection';
import DomainsSection from './components/DomainsSection';
import ArsenalSection from './components/ArsenalSection';
import EquipmentSection from './components/EquipmentSection';
import BattleSection from './components/BattleSection';
import CommandersSection from './components/CommandersSection';
import ThinkersSection from './components/ThinkersSection';
import KillChainSection from './components/KillChainSection';
import DataSection from './components/DataSection';
import WargameSection from './components/WargameSection';
import GeographySection from './components/GeographySection';
import IndustrySection from './components/IndustrySection';
import FutureSection from './components/FutureSection';
import ArchiveSection from './components/ArchiveSection';
import LawSection from './components/LawSection';
import GlossarySection from './components/GlossarySection';
import QuizSection from './components/QuizSection';
import Footer from './components/Footer';
import { prefersReducedMotion, useBodyLock, useRevealObserver } from './lib/hooks';

type LoaderPhase = 'show' | 'leaving' | 'done';

export default function App() {
  const [loader, setLoader] = useState<LoaderPhase>('show');

  useBodyLock(loader !== 'done');
  useRevealObserver();

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const leaveAt = reduced ? 250 : 850;
    const doneAt = reduced ? 500 : 1600;
    const t1 = window.setTimeout(() => setLoader('leaving'), leaveAt);
    const t2 = window.setTimeout(() => setLoader('done'), doneAt);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  // 支持带 hash 的直接访问：载入完成后滚动到对应章节
  useEffect(() => {
    if (loader !== 'done') return;
    const hash = window.location.hash;
    if (!hash || hash === '#top') return;
    const el = document.querySelector(hash);
    if (el) {
      window.setTimeout(() => el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' }), 60);
    }
  }, [loader]);

  const ready = loader !== 'show';

  return (
    <>
      {loader !== 'done' && <Preloader leaving={loader === 'leaving'} />}
      <div className={`app ${ready ? 'is-ready' : ''}`}>
        <div className="grain" aria-hidden="true" />
        <a className="skip-link" href="#evolution">
          跳至正文
        </a>
        <SiteHeader />
        <main>
          <Hero />
          <EraSection />
          <DomainsSection />
          <ArsenalSection />
          <EquipmentSection />
          <BattleSection />
          <CommandersSection />
          <ThinkersSection />
          <KillChainSection />
          <DataSection />
          <WargameSection />
          <GeographySection />
          <IndustrySection />
          <FutureSection />
          <ArchiveSection />
          <LawSection />
          <GlossarySection />
          <QuizSection />
        </main>
        <Footer />
      </div>
    </>
  );
}
