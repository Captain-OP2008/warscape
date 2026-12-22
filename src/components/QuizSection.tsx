import { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { quiz, quizRanks } from '../data/content';
import SectionHeader from './SectionHeader';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizSection() {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(quiz.length).fill(null));
  const [finished, setFinished] = useState(false);

  const q = quiz[current];
  const picked = answers[current];
  const answered = picked !== null;
  const answeredCount = answers.filter((a) => a !== null).length;
  const correctCount = useMemo(
    () => answers.reduce<number>((acc, a, i) => acc + (a !== null && a === quiz[i].answer ? 1 : 0), 0),
    [answers],
  );

  const choose = (idx: number) => {
    if (answered) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[current] = idx;
      return next;
    });
  };

  const goNext = () => {
    if (!answered) return;
    if (current < quiz.length - 1) {
      setCurrent(current + 1);
    } else if (answers.every((a) => a !== null)) {
      setFinished(true);
    } else {
      const nextUnanswered = answers.findIndex((a) => a === null);
      if (nextUnanswered >= 0) setCurrent(nextUnanswered);
      else setFinished(true);
    }
  };

  const goPrev = () => {
    if (current > 0) setCurrent(current - 1);
  };

  const jumpTo = (idx: number) => {
    if (idx <= current || answers[idx] !== null) {
      setFinished(false);
      setCurrent(idx);
    }
  };

  const restart = () => {
    setAnswers(Array(quiz.length).fill(null));
    setCurrent(0);
    setFinished(false);
  };

  const rank = useMemo(() => {
    const sorted = [...quizRanks].sort((a, b) => b.min - a.min);
    return sorted.find((r) => correctCount >= r.min) ?? quizRanks[0];
  }, [correctCount]);

  const scorePct = correctCount / quiz.length;
  const ringR = 62;
  const ringC = 2 * Math.PI * ringR;

  return (
    <section className="section section-quiz" id="quiz">
      <div className="container">
        <SectionHeader
          no="16"
          en="KNOWLEDGE CHECK · FINAL ASSESSMENT"
          title={
            <>
              你能看穿几条<span className="serif-accent">新闻</span>？
            </>
          }
          lede={`${quiz.length} 道单选题，覆盖全部 15 个前序章节的核心概念、战例、模型、地理与法律。每题作答后立即给出解析——不考死记硬背，只考你是否能用结构化的方式理解军事新闻。`}
          meta={
            <>
              <span>{quiz.length} 道题</span>
              <span className="dot-sep">·</span>
              <span>即时解析</span>
              <span className="dot-sep">·</span>
              <span>约 6 分钟</span>
            </>
          }
        />

        <div className="quiz-layout reveal">
          <aside className="quiz-aside">
            <div className="qa-watermark" aria-hidden="true">
              ?
            </div>
            <span className="mono-tag">SELF ASSESSMENT / 16</span>
            <h3>
              军事素养
              <br />
              自测
            </h3>
            <p>真正的军事素养，不是知道多少型号，而是能否分清事实、估计与叙事，能否在情绪之外看见体系与代价。</p>

            <div className="qa-points">
              <div>
                <span>01</span>全部单选，作答后不可修改
              </div>
              <div>
                <span>02</span>每题附详细解析与数据来源
              </div>
              <div>
                <span>03</span>答完自动生成能力评级
              </div>
            </div>

            <div className="qa-progress">
              <div className="qa-progress-head">
                <span>答题进度</span>
                <strong>
                  {answeredCount} / {quiz.length}
                </strong>
              </div>
              <div className="qa-grid">
                {quiz.map((item, i) => {
                  const a = answers[i];
                  const state = a === null ? 'idle' : a === item.answer ? 'right' : 'wrong';
                  return (
                    <button
                      key={i}
                      type="button"
                      className={`qa-cell is-${state} ${i === current && !finished ? 'is-current' : ''}`}
                      onClick={() => jumpTo(i)}
                      disabled={!(i <= current || a !== null)}
                      aria-label={`第 ${i + 1} 题${a === null ? '，未作答' : state === 'right' ? '，回答正确' : '，回答错误'}`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </button>
                  );
                })}
              </div>
              {answeredCount > 0 && (
                <button type="button" className="text-btn qa-reset" onClick={restart}>
                  <RotateCcw size={13} />
                  重新开始
                </button>
              )}
            </div>
          </aside>

          <div className="quiz-main">
            {!finished ? (
              <div className="quiz-card" key={current}>
                <div className="quiz-card-top">
                  <div className="quiz-meta">
                    <span className="quiz-no">
                      Q{String(current + 1).padStart(2, '0')}
                      <em>/ {String(quiz.length).padStart(2, '0')}</em>
                    </span>
                    <span className="quiz-topic">{q.topic}</span>
                  </div>
                  <div className="quiz-progressbar">
                    <span style={{ width: `${((current + (answered ? 1 : 0)) / quiz.length) * 100}%` }} />
                  </div>
                </div>

                <h3 className="quiz-question">{q.q}</h3>

                <div className="quiz-options" role="group" aria-label="选项">
                  {q.options.map((opt, i) => {
                    const isCorrect = i === q.answer;
                    const isPicked = picked === i;
                    let cls = '';
                    if (answered) {
                      if (isCorrect) cls = 'is-correct';
                      else if (isPicked) cls = 'is-wrong';
                      else cls = 'is-dim';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={`quiz-option ${cls}`}
                        onClick={() => choose(i)}
                        disabled={answered}
                        aria-pressed={isPicked}
                      >
                        <span className="qo-letter">{LETTERS[i]}</span>
                        <span className="qo-text">{opt}</span>
                        <span className="qo-icon" aria-hidden="true">
                          {answered && isCorrect && <Check size={16} strokeWidth={2.6} />}
                          {answered && isPicked && !isCorrect && <X size={16} strokeWidth={2.6} />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div className={`quiz-explain ${picked === q.answer ? 'is-right' : 'is-wrong'}`}>
                    <div className="qe-head">
                      <span className="qe-badge">
                        {picked === q.answer ? (
                          <>
                            <Check size={13} strokeWidth={2.8} /> 回答正确
                          </>
                        ) : (
                          <>
                            <X size={13} strokeWidth={2.8} /> 回答错误
                          </>
                        )}
                      </span>
                      {picked !== q.answer && <span className="qe-answer">正确答案：{LETTERS[q.answer]}</span>}
                      <span className="qe-label">解析 / EXPLANATION</span>
                    </div>
                    <p>{q.explain}</p>
                  </div>
                )}

                <div className="quiz-foot">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={goPrev} disabled={current === 0}>
                    <ArrowDown size={14} style={{ transform: 'rotate(90deg)' }} />
                    上一题
                  </button>
                  <span className="quiz-foot-hint">
                    {answered ? (current === quiz.length - 1 ? '已是最后一题' : '继续下一题') : '请选择一个答案'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={goNext}
                    disabled={!answered}
                  >
                    {current === quiz.length - 1 ? '查看成绩' : '下一题'}
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="quiz-result">
                <div className="qr-top">
                  <span className="mono-tag">ASSESSMENT COMPLETE / 评估完成</span>
                  <span className="qr-score-label">你的得分</span>
                </div>
                <div className="qr-main">
                  <div className="qr-ring">
                    <svg viewBox="0 0 160 160" aria-hidden="true">
                      <circle cx="80" cy="80" r={ringR} fill="none" stroke="rgba(237,233,220,0.12)" strokeWidth="8" />
                      <circle
                        cx="80"
                        cy="80"
                        r={ringR}
                        fill="none"
                        stroke={scorePct >= 0.7 ? '#c2e26b' : '#ff5b2e'}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={ringC}
                        strokeDashoffset={ringC * (1 - scorePct)}
                        transform="rotate(-90 80 80)"
                      />
                    </svg>
                    <div className="qr-ring-text">
                      <strong>{correctCount}</strong>
                      <span>/ {quiz.length}</span>
                    </div>
                  </div>
                  <div className="qr-rank">
                    <span className="qr-rank-en">{rank.en}</span>
                    <h3>{rank.title}</h3>
                    <p>{rank.text}</p>
                    <div className="qr-accuracy">
                      正确率 <strong>{Math.round(scorePct * 100)}%</strong>
                    </div>
                  </div>
                </div>

                <div className="qr-review">
                  {quiz.map((item, i) => {
                    const a = answers[i];
                    const ok = a === item.answer;
                    return (
                      <button key={i} type="button" className={`qr-item ${ok ? 'is-right' : 'is-wrong'}`} onClick={() => jumpTo(i)}>
                        <span className="qr-item-no">{String(i + 1).padStart(2, '0')}</span>
                        <span className="qr-item-q">{item.q}</span>
                        <span className="qr-item-icon">{ok ? <Check size={14} /> : <X size={14} />}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="qr-actions">
                  <button type="button" className="btn btn-primary" onClick={restart}>
                    <RotateCcw size={16} />
                    再测一次
                  </button>
                  <a className="btn btn-ghost" href="#glossary">
                    回到词库复习
                    <ArrowRight size={15} />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
