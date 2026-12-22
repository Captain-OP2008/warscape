import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useBodyLock } from '../lib/hooks';
import { weaponCategories, weaponNote, weapons, type WeaponCategory } from '../data/content';
import SectionHeader from './SectionHeader';

const categoryLabel: Record<WeaponCategory, string> = {
  land: '陆战',
  sea: '海战',
  air: '空战',
  unmanned: '无人系统',
  missile: '导弹与反导',
  strategic: '天基与电磁',
};

export default function ArsenalSection() {
  const [filter, setFilter] = useState<'all' | WeaponCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(
    () => (filter === 'all' ? weapons : weapons.filter((w) => w.category === filter)),
    [filter],
  );

  const selected = selectedId ? weapons.find((w) => w.id === selectedId) ?? null : null;
  const selectedIndex = selected ? weapons.findIndex((w) => w.id === selected.id) : -1;

  useBodyLock(Boolean(selected));

  const openWeapon = (id: string) => {
    lastFocused.current = document.activeElement as HTMLElement | null;
    setSelectedId(id);
  };

  const closeWeapon = useCallback(() => {
    setSelectedId(null);
    window.setTimeout(() => lastFocused.current?.focus?.(), 20);
  }, []);

  const stepWeapon = useCallback((dir: number) => {
    setSelectedId((current) => {
      if (!current) return current;
      const idx = weapons.findIndex((w) => w.id === current);
      return weapons[(idx + dir + weapons.length) % weapons.length].id;
    });
    const scrollBox = modalRef.current?.querySelector('.modal-scroll');
    scrollBox?.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (!selected) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWeapon();
      if (e.key === 'ArrowRight') stepWeapon(1);
      if (e.key === 'ArrowLeft') stepWeapon(-1);
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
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
  }, [selected, closeWeapon, stepWeapon]);

  return (
    <section className="section section-arsenal" id="arsenal">
      <div className="container">
        <SectionHeader
          no="03"
          en="ARSENAL · FIELD PHOTOS"
          title={
            <>
              钢铁、火药与硅
              <br className="br-mobile" />
              的<span className="serif-accent">谱系</span>。
            </>
          }
          lede="武器不是孤立的“神器”，而是技术、战术与工业能力的结晶。12 份档案配以公开授权的实景照片——从主战坦克到电子战飞机，拆开看它们如何工作、如何被使用，又为何并非无敌。"
          meta={
            <>
              <span>12 份档案</span>
              <span className="dot-sep">·</span>
              <span>6 大类别</span>
              <span className="dot-sep">·</span>
              <span>实景影像</span>
            </>
          }
        />

        <div className="arsenal-toolbar reveal">
          <div className="arsenal-filters" role="tablist" aria-label="按类别筛选武器档案">
            {weaponCategories.map((c) => {
              const count = c.id === 'all' ? weapons.length : weapons.filter((w) => w.category === c.id).length;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === c.id}
                  className={`filter-btn ${filter === c.id ? 'is-active' : ''}`}
                  onClick={() => setFilter(c.id)}
                >
                  <span className="filter-cn">{c.label}</span>
                  <span className="filter-en">{c.en}</span>
                  <span className="filter-count">{String(count).padStart(2, '0')}</span>
                </button>
              );
            })}
          </div>
          <span className="arsenal-count">
            显示 <strong>{filtered.length}</strong> / {weapons.length} 份档案
          </span>
        </div>

        <div className="weapon-grid" key={filter}>
          {filtered.map((w, i) => (
            <article
              key={w.id}
              className="weapon-card"
              style={{ animationDelay: `${i * 0.055}s` }}
              role="button"
              tabIndex={0}
              aria-label={`打开${w.name}详细档案`}
              onClick={() => openWeapon(w.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openWeapon(w.id);
                }
              }}
            >
              <div className="weapon-card-art">
                <img
                  className="weapon-card-photo"
                  src={w.photo.src}
                  alt={w.photo.alt}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: w.photo.position ?? 'center' }}
                />
                <span className="weapon-card-shade" aria-hidden="true" />
                <div className="weapon-card-top">
                  <span className="mono-tag">W-{w.no} · 实景影像</span>
                  <span className="weapon-cat-tag">{categoryLabel[w.category]}</span>
                </div>
                <span className="weapon-card-open">
                  查看档案
                  <ArrowUpRight size={14} />
                </span>
              </div>
              <div className="weapon-card-body">
                <div className="weapon-card-role">{w.role}</div>
                <div className="weapon-card-title">
                  <h3>{w.name}</h3>
                  <span>{w.en}</span>
                </div>
                <p className="weapon-card-summary">{w.summary}</p>
                <div className="weapon-quick">
                  {w.quickSpecs.map((s) => (
                    <div key={s.label}>
                      <span>{s.label}</span>
                      <strong>{s.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="fine-note reveal">{weaponNote}</p>
      </div>

      {selected && (
        <div
          className="modal-overlay"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeWeapon();
          }}
        >
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="weapon-modal-title" ref={modalRef}>
            <div className="modal-scroll">
              <div className="modal-top">
                <span className="modal-crumb">
                  ARSENAL <i>/</i> {categoryLabel[selected.category]} <i>/</i> W-{selected.no}
                </span>
                <div className="modal-top-actions">
                  <button type="button" className="icon-btn" onClick={() => stepWeapon(-1)} aria-label="上一份档案">
                    <ChevronLeft size={18} />
                  </button>
                  <span className="modal-pos">
                    {String(selectedIndex + 1).padStart(2, '0')} / {String(weapons.length).padStart(2, '0')}
                  </span>
                  <button type="button" className="icon-btn" onClick={() => stepWeapon(1)} aria-label="下一份档案">
                    <ChevronRight size={18} />
                  </button>
                  <button type="button" className="modal-close" onClick={closeWeapon} ref={closeBtnRef} aria-label="关闭档案">
                    <X size={18} />
                    <span>关闭</span>
                  </button>
                </div>
              </div>

              <div className="modal-head">
                <div className="modal-title-block">
                  <span className="modal-role">{selected.role}</span>
                  <h2 id="weapon-modal-title" className="modal-title">
                    {selected.name}
                  </h2>
                  <span className="modal-en">{selected.en}</span>
                </div>
                <div className="modal-hero-stat">
                  <strong>{selected.heroStat.value}</strong>
                  <span>{selected.heroStat.label}</span>
                </div>
              </div>

              <div className="modal-banner">
                <div className="modal-banner-art">
                  <img
                    className="modal-banner-photo"
                    src={selected.photo.src}
                    alt={selected.photo.alt}
                    style={{ objectPosition: selected.photo.position ?? 'center' }}
                  />
                  <span className="modal-photo-tag">FIELD PHOTO / 实景影像</span>
                  <div className="modal-photo-meta">
                    <p>{selected.photo.caption}</p>
                    <span>
                      {selected.photo.credit} · {selected.photo.license}
                    </span>
                  </div>
                </div>
                <div className="modal-banner-side">
                  <p className="modal-summary">{selected.summary}</p>
                  <div className="modal-quick">
                    {selected.quickSpecs.map((s) => (
                      <div key={s.label}>
                        <span>{s.label}</span>
                        <strong>{s.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="modal-grid">
                <div className="modal-main">
                  <section className="modal-block">
                    <h3 className="modal-h3">
                      <span>01</span>它是什么 <em>OVERVIEW</em>
                    </h3>
                    <p className="modal-text">{selected.what}</p>
                  </section>

                  <section className="modal-block">
                    <h3 className="modal-h3">
                      <span>02</span>工作原理 <em>HOW IT WORKS</em>
                    </h3>
                    <ol className="principle-list">
                      {selected.principle.map((p, i) => (
                        <li key={p.slice(0, 10)}>
                          <span>{String(i + 1).padStart(2, '0')}</span>
                          <p>{p}</p>
                        </li>
                      ))}
                    </ol>
                  </section>

                  <section className="modal-block">
                    <h3 className="modal-h3">
                      <span>03</span>战术运用 <em>HOW IT'S USED</em>
                    </h3>
                    <ul className="bullet-list">
                      {selected.tactics.map((t) => (
                        <li key={t.slice(0, 10)}>{t}</li>
                      ))}
                    </ul>
                  </section>

                  <section className="modal-block">
                    <h3 className="modal-h3">
                      <span>04</span>代表型号 <em>REPRESENTATIVE TYPES</em>
                    </h3>
                    <div className="model-chips">
                      {selected.models.map((m) => (
                        <span key={m}>{m}</span>
                      ))}
                    </div>
                  </section>
                </div>

                <aside className="modal-side">
                  <section className="modal-block">
                    <h3 className="modal-h3">
                      <span>A</span>技术参数 <em>SPECIFICATIONS</em>
                    </h3>
                    <dl className="spec-table">
                      {selected.specs.map((s) => (
                        <div key={s.label}>
                          <dt>{s.label}</dt>
                          <dd>{s.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>

                  <section className="modal-block">
                    <h3 className="modal-h3">
                      <span>B</span>优势与局限 <em>TRADE-OFFS</em>
                    </h3>
                    <div className="pros-cons">
                      <div className="pros">
                        <span className="pc-label">优势 / STRENGTHS</span>
                        <ul>
                          {selected.strengths.map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="cons">
                        <span className="pc-label">局限 / LIMITS</span>
                        <ul>
                          {selected.limits.map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </section>
                </aside>
              </div>

              <div className="modal-foot">
                <p>{weaponNote}</p>
                <div className="modal-foot-nav">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => stepWeapon(-1)}>
                    <ChevronLeft size={15} />
                    上一份
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => stepWeapon(1)}>
                    下一份
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
