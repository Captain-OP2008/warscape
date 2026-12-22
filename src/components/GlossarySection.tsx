import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { glossary, glossaryCategories, type GlossaryCategory } from '../data/content';
import SectionHeader from './SectionHeader';

const categoryLabel: Record<GlossaryCategory, string> = {
  strategy: '战略与概念',
  ops: '作战与战术',
  tech: '技术与装备',
  law: '战争法与国际安全',
  history: '战史与地理',
};

const categoryShort: Record<GlossaryCategory, string> = {
  strategy: '战略',
  ops: '作战',
  tech: '技术',
  law: '国际法',
  history: '战史地理',
};

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? <mark key={i}>{part}</mark> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

const INITIAL_COUNT = 15;

export default function GlossarySection() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | GlossaryCategory>('all');
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Ctrl/⌘ + K 聚焦搜索框
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.getElementById('glossary')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => inputRef.current?.focus(), 450);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const counts = useMemo(() => {
    const base: Record<string, number> = { all: glossary.length };
    glossary.forEach((g) => {
      base[g.category] = (base[g.category] ?? 0) + 1;
    });
    return base;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return glossary.filter((g) => {
      const matchCat = category === 'all' || g.category === category;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        g.term.toLowerCase().includes(q) ||
        g.en.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q) ||
        categoryLabel[g.category].toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  const isFiltering = query.trim() !== '' || category !== 'all';
  const visible = isFiltering || expanded ? filtered : filtered.slice(0, INITIAL_COUNT);

  const setQuickSearch = (term: string) => {
    setCategory('all');
    setQuery(term);
  };

  return (
    <section className="section section-glossary" id="glossary">
      <div className="container">
        <SectionHeader
          no="15"
          en="FIELD MANUAL / GLOSSARY"
          title={
            <>
              读懂术语，<br />
              才能<span className="serif-accent">读懂新闻</span>。
            </>
          }
          lede={`从“杀伤链”到“区分原则”，从“A2/AD”到“兰彻斯特方程”——${glossary.length} 个高频军事概念，按战略、作战、技术、国际法与战史地理五类整理。支持中英文与关键词即时检索。`}
          meta={
            <>
              <span>{glossary.length} 个词条</span>
              <span className="dot-sep">·</span>
              <span>{glossaryCategories.length - 1} 大分类</span>
              <span className="dot-sep">·</span>
              <span>即时检索</span>
            </>
          }
        />

        <div className="glossary-toolbar reveal">
          <label className="glossary-search">
            <Search size={18} strokeWidth={1.8} />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索术语、英文缩写或关键词…"
              aria-label="搜索军事术语"
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="清空搜索">
                <X size={15} />
              </button>
            )}
            <span className="search-key">Ctrl K</span>
          </label>
          <div className="glossary-cats" role="tablist" aria-label="按分类筛选词条">
            {glossaryCategories.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={category === c.id}
                className={`gcat-btn ${category === c.id ? 'is-active' : ''}`}
                onClick={() => setCategory(c.id)}
              >
                {c.label}
                <span>{counts[c.id] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="glossary-result" aria-live="polite">
          <span>
            {isFiltering ? '筛选结果' : '全部词条'} <strong>{filtered.length}</strong> 条
          </span>
          {isFiltering && (
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
            >
              清除筛选
            </button>
          )}
        </div>

        {visible.length > 0 ? (
          <div className="glossary-grid">
            {visible.map((g) => (
              <article className="glossary-card" key={g.term}>
                <div className="gc-top">
                  <span className={`gc-cat is-${g.category}`}>
                    <i />
                    {categoryShort[g.category]}
                  </span>
                  <span className="gc-no">T-{String(glossary.indexOf(g) + 1).padStart(2, '0')}</span>
                </div>
                <div className="gc-title">
                  <h3>
                    <Highlight text={g.term} query={query} />
                  </h3>
                  <span>
                    <Highlight text={g.en} query={query} />
                  </span>
                </div>
                <p>
                  <Highlight text={g.definition} query={query} />
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="glossary-empty">
            <span className="ge-mark">∅</span>
            <h3>没有找到匹配“{query}”的词条</h3>
            <p>试试更短的关键词，或从这些高频概念开始：</p>
            <div>
              {['兰彻斯特方程', '战略要冲', '战争罪', '认知战'].map((t) => (
                <button key={t} type="button" className="chip chip-btn" onClick={() => setQuickSearch(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {!isFiltering && filtered.length > INITIAL_COUNT && (
          <div className="glossary-more">
            <button type="button" className="btn btn-ghost" onClick={() => setExpanded((v) => !v)}>
              {expanded ? '收起词条' : `展开全部 ${filtered.length} 个词条`}
              <span className={`more-arrow ${expanded ? 'is-up' : ''}`}>↓</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
