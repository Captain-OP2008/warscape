import type { ReactNode } from 'react';

interface Props {
  no: string;
  en: string;
  title: ReactNode;
  lede?: ReactNode;
  meta?: ReactNode;
  align?: 'left' | 'center';
}

export default function SectionHeader({ no, en, title, lede, meta, align = 'left' }: Props) {
  return (
    <header className={`section-head reveal ${align === 'center' ? 'is-center' : ''}`}>
      <div className="section-marker">
        <span className="section-no">{no}</span>
        <span className="section-rule" />
        <span className="section-en">{en}</span>
      </div>
      <div className="section-head-grid">
        <h2 className="section-title">{title}</h2>
        <div className="section-aside">
          {lede && <p className="section-lede">{lede}</p>}
          {meta && <div className="section-meta">{meta}</div>}
        </div>
      </div>
    </header>
  );
}
