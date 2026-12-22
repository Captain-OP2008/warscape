import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { archiveNote, archivePhotos } from '../data/archive';
import { useBodyLock } from '../lib/hooks';
import SectionHeader from './SectionHeader';

export default function ArchiveSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);

  const photo = openIndex !== null ? archivePhotos[openIndex] : null;

  useBodyLock(openIndex !== null);

  const openPhoto = (index: number) => {
    lastFocused.current = document.activeElement as HTMLElement | null;
    setOpenIndex(index);
  };

  const closePhoto = useCallback(() => {
    setOpenIndex(null);
    window.setTimeout(() => lastFocused.current?.focus?.(), 20);
  }, []);

  const stepPhoto = useCallback((dir: number) => {
    setOpenIndex((current) => {
      if (current === null) return current;
      return (current + dir + archivePhotos.length) % archivePhotos.length;
    });
  }, []);

  useEffect(() => {
    if (openIndex === null) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePhoto();
      if (e.key === 'ArrowRight') stepPhoto(1);
      if (e.key === 'ArrowLeft') stepPhoto(-1);
      if (e.key === 'Tab' && lightboxRef.current) {
        const focusables = lightboxRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openIndex, closePhoto, stepPhoto]);

  const feature = archivePhotos[0];
  const stack = archivePhotos.slice(1, 3);
  const thirds = archivePhotos.slice(3);

  const renderCard = (p: (typeof archivePhotos)[number], index: number, extraClass: string) => (
    <button
      key={p.id}
      type="button"
      className={`archive-card ${extraClass} is-${p.id} ${p.id === 'blue-marble' ? 'is-earth' : ''}`}
      onClick={() => openPhoto(index)}
      aria-label={`放大查看影像：${p.title}`}
    >
      <img src={p.src} alt={p.alt} loading="lazy" decoding="async" />
      <span className="archive-shade" aria-hidden="true" />
      <span className="archive-top">
        <span className="archive-no">IMG {p.no}</span>
        <span className="archive-tag">{p.tag}</span>
      </span>
      <span className="archive-meta">
        <span className="archive-title">{p.title}</span>
        <span className="archive-caption">{p.short}</span>
        <span className="archive-credit">
          {p.credit} · {p.year}
        </span>
      </span>
      <span className="archive-expand" aria-hidden="true">
        <Maximize2 size={15} strokeWidth={1.8} />
      </span>
    </button>
  );

  return (
    <section className="section section-archive" id="archive">
      <div className="container">
        <SectionHeader
          no="I"
          en="VISUAL ARCHIVE · INTERLUDE"
          title={
            <>
              战争，<br />
              不只在<span className="serif-accent">图表</span>里。
            </>
          }
          lede="参数、箭头与模型描述的是抽象的战斗；镜头记录的，是具体的人、钢铁与代价。六幅影像，从开火的瞬间到 29,000 公里外的地球，换一个角度凝视战争与和平。"
          meta={
            <>
              <span>6 幅影像</span>
              <span className="dot-sep">·</span>
              <span>Pexels / NASA</span>
              <span className="dot-sep">·</span>
              <span>点击放大</span>
            </>
          }
        />

        <div className="archive-mosaic reveal">
          {renderCard(feature, 0, 'is-feature')}
          <div className="archive-stack">
            {stack.map((p, i) => renderCard(p, i + 1, 'is-side'))}
          </div>
          {thirds.map((p, i) => renderCard(p, i + 3, 'is-third'))}
        </div>

        <p className="fine-note reveal">{archiveNote}</p>
      </div>

      {photo && openIndex !== null && (
        <div
          className="lightbox-overlay"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closePhoto();
          }}
        >
          <div className="lightbox" role="dialog" aria-modal="true" aria-labelledby="lightbox-title" ref={lightboxRef}>
            <button type="button" className="lightbox-close" onClick={closePhoto} ref={closeBtnRef} aria-label="关闭影像">
              <X size={19} />
            </button>

            <div className="lightbox-media">
              <img key={photo.id} src={photo.src} alt={photo.alt} />
              <div className="lightbox-nav">
                <button type="button" className="lb-arrow" onClick={() => stepPhoto(-1)} aria-label="上一张影像">
                  <ChevronLeft size={19} />
                </button>
                <span className="lb-count">
                  {String(openIndex + 1).padStart(2, '0')} <i>/</i> {String(archivePhotos.length).padStart(2, '0')}
                </span>
                <button type="button" className="lb-arrow" onClick={() => stepPhoto(1)} aria-label="下一张影像">
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>

            <div className="lightbox-info" key={photo.id}>
              <div className="li-top">
                <span className="li-no">IMG {photo.no} / 06</span>
                <span className="li-tag">{photo.tag}</span>
              </div>
              <h2 id="lightbox-title" className="li-title">
                {photo.title}
              </h2>
              <span className="li-sub">{photo.subtitle}</span>
              <div className="li-body">
                {photo.body.map((p) => (
                  <p key={p.slice(0, 12)}>{p}</p>
                ))}
              </div>
              <blockquote className="li-quote">“{photo.thought}”</blockquote>
              <div className="li-credit">
                <span className="micro-title">摄影 / CREDIT</span>
                <strong>{photo.credit}</strong>
                <span className="li-license">
                  {photo.license} · {photo.year}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
