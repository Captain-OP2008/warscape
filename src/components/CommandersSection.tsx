import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import {
  commanderEraGroups,
  commanderEraLabels,
  commanders,
  type CommanderEntry,
} from '../data/commanders';
import { useBodyLock } from '../lib/hooks';
import SectionHeader from './SectionHeader';

export default function CommandersSection() {
  const [group, setGroup] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);

  const filtered = useMemo(() => {
    const g = commanderEraGroups.find((x) => x.id === group);
    if (!g || g.id === 'all') return commanders;
    return commanders.filter((c) => g.eras.includes(c.era));
  }, [group]);

  const selected = selectedId ? commanders.find((c) => c.id === selectedId) ?? null : null;
  const selectedIndex = selected ? filtered.findIndex((c) => c.id === selected.id) : -1;

  useBodyLock(Boolean(selected));

  const openCommander = (id: string) => {
    lastFocused.current = document.activeElement as HTMLElement | null;
    setSelectedId(id);
  };

  const closeModal = useCallback(() => {
    setSelectedId(null);
    window.setTimeout(() => lastFocused.current?.focus?.(), 20);
  }, []);

  const step = useCallback(
    (dir: number) => {
      if (!filtered.length) return;
      setSelectedId((currentId) => {
        const idx = filtered.findIndex((c) => c.id === currentId);
        const next = filtered[(Math.max(idx, 0) + dir + filtered.length) % filtered.length];
        return next ? next.id : currentId;
      });
    },
    [filtered],
  );

  useEffect(() => {
    if (!selected) return;
    backdropRef.current?.scrollTo({ top: 0 });
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
        return;
      }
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
  }, [selected, closeModal, step]);

  const renderCard = (c: CommanderEntry) => (
    <button
      key={c.id}
      type="button"
      className="cmd-card"
      onClick={() => openCommander(c.id)}
      aria-label={`查看 ${c.name} 档案`}
    >
      <span className="cmd-card-art">
        <img src={c.image.src} alt={`${c.name}画像或照片（资料图）`} loading="lazy" decoding="async" />
        <span className="cmd-card-shade" aria-hidden="true" />
        <span className="cmd-card-no">{c.no}</span>
        <span className="cmd-card-era">{commanderEraLabels[c.era]}</span>
      </span>
      <span className="cmd-card-body">
        <span className="cmd-card-meta">
          {c.country} · {c.years}
        </span>
        <strong className="cmd-card-name">{c.name}</strong>
        <span className="cmd-card-en">{c.en}</span>
        <span className="cmd-card-tagline">{c.tagline}</span>
        <span className="cmd-card-more">
          阅读档案 <i>→</i>
        </span>
      </span>
    </button>
  );

  return (
    <section className="section section-commanders" id="commanders">
      <div className="container">
        <SectionHeader
          no="06"
          en="COMMANDERS · PROFILES IN LEADERSHIP"
          title={
            <>
              名将，
              <br />
              从来<span className="serif-accent">不是天生的</span>。
            </>
          }
          lede="从亚历山大的骑兵突击到艾森豪威尔的联盟协调，从韩信的背水列阵到朱可夫的大纵深突击——20 位统帅，20 种把兵力、时间与意志组织起来的方式。每份档案既写胜利，也写争议与代价。"
          meta={
            <>
              <span>{commanders.length} 位统帅</span>
              <span className="dot-sep">·</span>
              <span>5 个时代分组</span>
              <span className="dot-sep">·</span>
              <span>用兵 · 战役 · 争议</span>
            </>
          }
        />

        <div className="cmd-filter reveal" role="tablist" aria-label="按时代筛选将帅">
          {commanderEraGroups.map((g) => {
            const count = g.id === 'all' ? commanders.length : commanders.filter((c) => g.eras.includes(c.era)).length;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={group === g.id}
                className={`exp-filter-btn ${group === g.id ? 'is-active' : ''}`}
                onClick={() => setGroup(g.id)}
              >
                {g.label}
                <span>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="cmd-grid" key={group}>
          {filtered.map(renderCard)}
        </div>

        <p className="fine-note reveal">
          注：将帅档案中的生卒年、战役结果与兵力数字综合公开史料整理，古代记载多含夸张或争议；画像与照片来自公开网络资料，部分为后世绘画、雕像或示意图，仅作科普示意，版权归原作者或原机构所有。每份档案的图片署名与原始页面可在弹窗中查看。
        </p>
      </div>

      {selected && (
        <div className="person-modal-backdrop" role="presentation" onMouseDown={closeModal} ref={backdropRef}>
          <div
            className="person-modal cmd-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cmd-modal-title"
            ref={modalRef}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="person-modal-close"
              onClick={closeModal}
              aria-label="关闭将帅档案"
              ref={closeBtnRef}
            >
              <X size={20} />
            </button>

            <div className="cmd-modal-grid">
              <aside className="cmd-modal-side">
                <div className="cmd-modal-photo">
                  <img src={selected.image.src} alt={`${selected.name}画像或照片（资料图）`} />
                  <span className="cmd-modal-photo-shade" aria-hidden="true" />
                  <span className="cmd-modal-badge">{selected.no}</span>
                </div>
                <div className="cmd-modal-credit">
                  <span className="micro-title">画像来源 / IMAGE CREDIT</span>
                  <p>{selected.image.credit} · 仅作科普示意</p>
                  {selected.image.sourceUrl && (
                    <a href={selected.image.sourceUrl} target="_blank" rel="noreferrer noopener">
                      查看原始页面
                      <ExternalLink size={11} />
                    </a>
                  )}
                </div>
                <div className="cmd-modal-tags">
                  {selected.tags.map((t) => (
                    <span className="chip" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
              </aside>

              <div className="cmd-modal-main">
                <span className="cmd-modal-kicker">
                  {commanderEraLabels[selected.era]} · {selected.country} · {selected.years}
                </span>
                <h3 className="cmd-modal-name" id="cmd-modal-title">
                  {selected.name}
                </h3>
                <span className="cmd-modal-en">{selected.en}</span>
                <p className="cmd-modal-rank">{selected.rank}</p>
                <p className="cmd-modal-tagline">{selected.tagline}</p>

                <div className="cmd-modal-bio">
                  {selected.bio.map((p) => (
                    <p key={p.slice(0, 18)}>{p}</p>
                  ))}
                </div>

                <div className="cmd-modal-cols">
                  <section>
                    <h4>用兵之道 / METHOD</h4>
                    <p>{selected.commandStyle}</p>
                  </section>
                  <section>
                    <h4>代表战役 / SIGNATURE BATTLES</h4>
                    <ul className="cmd-battles">
                      {selected.battles.map((b) => (
                        <li key={b.name}>
                          <span>{b.year}</span>
                          <div>
                            <strong>{b.name}</strong>
                            <p>{b.note}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>

                <blockquote className="cmd-quote">
                  “{selected.quote}”
                  <cite>—— {selected.quoteSource}</cite>
                </blockquote>

                <div className="cmd-modal-notes">
                  <div>
                    <h4>历史遗产 / LEGACY</h4>
                    <p>{selected.legacy}</p>
                  </div>
                  <div>
                    <h4>争议与局限 / CONTROVERSY</h4>
                    <p>{selected.controversy}</p>
                  </div>
                </div>

                <div className="person-modal-foot">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => step(-1)}>
                    <ChevronLeft size={14} />
                    上一位
                  </button>
                  <span className="person-modal-count">
                    {String(selectedIndex + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')} · 支持 ← → 翻阅
                  </span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => step(1)}>
                    下一位
                    <ChevronRight size={14} />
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
