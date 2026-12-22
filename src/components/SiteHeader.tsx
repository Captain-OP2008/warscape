import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, LayoutGrid, Menu, X } from 'lucide-react';
import { chapterGroups, chapters, primaryNav } from '../data/chapters';
import { useBodyLock, useScrollState } from '../lib/hooks';

export const navLinks = chapters;

const primaryIds = new Set(primaryNav.map((l) => l.id));

export function BrandMark({ compact = false, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  return (
    <a className="brand" href="#top" aria-label="WARSCAPE 战域 — 返回开头" onClick={onNavigate}>
      <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M8 14 L25 50 L37 25 L56 50" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinejoin="miter" />
        <circle cx="55" cy="14" r="4" fill="#ff5b2e" />
      </svg>
      <span className="brand-word">WARSCAPE</span>
      {!compact && (
        <>
          <span className="brand-slash">/</span>
          <span className="brand-cn">战域</span>
        </>
      )}
    </a>
  );
}

export default function SiteHeader() {
  const { progress, scrolled } = useScrollState();
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const overlayCloseRef = useRef<HTMLButtonElement>(null);
  useBodyLock(open);

  useEffect(() => {
    const ids = chapters.map((l) => l.id);
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.38;
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= line && rect.bottom > line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    overlayCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key === 'Tab') {
        const menu = document.getElementById('chapter-menu');
        if (!menu) return;
        const focusables = Array.from(
          menu.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
        ).filter((el) => el.offsetParent !== null);
        const headerFocusables = Array.from(
          document.querySelectorAll<HTMLElement>('.site-header a[href], .site-header button:not([disabled])'),
        ).filter((el) => el.offsetParent !== null);
        const all = [...headerFocusables, ...focusables];
        if (!all.length) return;
        const first = all[0];
        const last = all[all.length - 1];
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
  }, [open]);

  const close = () => setOpen(false);
  const activeInMenuOnly = Boolean(active) && !primaryIds.has(active);

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${open ? 'menu-open' : ''}`}>
        <div className="site-header-inner">
          <BrandMark onNavigate={close} />
          <nav className="desktop-nav" aria-label="主要章节导航">
            {primaryNav.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`nav-link ${active === link.id ? 'is-active' : ''}`}
                aria-current={active === link.id ? 'true' : undefined}
              >
                <span className="nav-idx">{link.no}</span>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button
              type="button"
              ref={triggerRef}
              className={`chapter-trigger ${open ? 'is-open' : ''} ${activeInMenuOnly ? 'has-active' : ''}`}
              aria-expanded={open}
              aria-controls="chapter-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={15} /> : <LayoutGrid size={14} />}
              <span>{open ? '关闭目录' : '全部章节'}</span>
              {!open && activeInMenuOnly && <i className="chapter-trigger-dot" aria-hidden="true" />}
            </button>
            <a className="header-cta" href="#quiz" onClick={close}>
              素养自测
              <ArrowUpRight size={14} strokeWidth={2.2} />
            </a>
            <button
              className="menu-toggle"
              type="button"
              aria-label={open ? '关闭菜单' : '打开菜单'}
              aria-expanded={open}
              aria-controls="chapter-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        <div className="scroll-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
      </header>

      <div id="chapter-menu" className={`chapter-menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="chapter-menu-inner">
          <div className="chapter-menu-top">
            <div>
              <p className="eyebrow">INDEX / 全部章节</p>
              <h2>
                16 个章节<span> + </span>1 个影像特辑
              </h2>
              <p className="chapter-menu-sub">从战争演进到军事词库，四个部分，一条理解战争的完整路径。</p>
            </div>
            <button
              type="button"
              className="chapter-menu-close"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="关闭章节目录"
              ref={overlayCloseRef}
            >
              <X size={22} />
            </button>
          </div>

          <div className="chapter-groups">
            {chapterGroups.map((g, gi) => (
              <section className="chapter-group" key={g.id}>
                <div className="chapter-group-head">
                  <span>{g.label}</span>
                  <em>{g.en}</em>
                </div>
                <div className="chapter-group-list">
                  {g.chapters.map((c, i) => (
                    <a
                      key={c.id}
                      href={`#${c.id}`}
                      className={`chapter-link ${active === c.id ? 'is-active' : ''}`}
                      onClick={close}
                      style={{ transitionDelay: open ? `${0.1 + (gi * 4 + i) * 0.03}s` : '0s' }}
                    >
                      <span className="chapter-link-no">{c.no}</span>
                      <span className="chapter-link-body">
                        <strong>{c.label}</strong>
                        <em>{c.en}</em>
                        <span>{c.desc}</span>
                      </span>
                      <span className="chapter-link-arrow" aria-hidden="true">
                        →
                      </span>
                    </a>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="chapter-menu-foot">
            <span>WARSCAPE · 战域 / 军事科普数字特辑 2026</span>
            <span>点击章节跳转 · 按 Esc 关闭</span>
          </div>
        </div>
      </div>
    </>
  );
}
