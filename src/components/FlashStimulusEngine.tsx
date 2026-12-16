import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  RotateCcw,
  Eye,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Timer,
  Shuffle,
  StickyNote,
} from 'lucide-react';
import type { EmotionId, FlashAttemptRecord, FlashExerciseItem } from '../types/microexpression';
import { ALL_EMOTIONS_FOR_QUIZ, EMOTION_META } from '../data/emotions';
import { FIGURE_BY_ID } from '../data/figures';
import { evaluateAnswer } from '../store/learningStore';
import { useLearning } from '../store/LearningContext';

export type FlashPhase =
  | 'idle'       // Waiting for user to trigger flash
  | 'baseline'   // Optional neutral pre-flash baseline (400ms)
  | 'stimulus'   // Microexpression exposure (e.g. 40ms/100ms/200ms/500ms)
  | 'masked'     // Post-flash mask: user enters "一眨眼判断"
  | 'secondView' // Full steady view: user enters "二次判断" (Appendix 3 stage 2)
  | 'reviewed';  // Answer & comparative explanation revealed

export interface FlashStimulusEngineProps {
  items: FlashExerciseItem[];
  title: string;
  subtitle?: string;
  allowNeutralOption?: boolean;
  defaultExposureMs?: number;
}

const EXPOSURE_OPTIONS = [
  { label: '40ms (极限 1/25s)', ms: 40 },
  { label: '100ms (极速)', ms: 100 },
  { label: '200ms (标准 1/5s)', ms: 200 },
  { label: '500ms (入门)', ms: 500 },
  { label: '常驻对照', ms: 0 },
];

export const FlashStimulusEngine: React.FC<FlashStimulusEngineProps> = ({
  items,
  title,
  subtitle,
  allowNeutralOption = true,
  defaultExposureMs = 200,
}) => {
  const { recordAttempt, openNoteDrawer } = useLearning();
  const [queue, setQueue] = useState<FlashExerciseItem[]>(() => [...items]);
  const [index, setIndex] = useState(0);
  const [exposureMs, setExposureMs] = useState(defaultExposureMs);
  const [useNeutralMask, setUseNeutralMask] = useState(true);
  const [twoStageMode, setTwoStageMode] = useState(true);

  const [phase, setPhase] = useState<FlashPhase>('idle');
  const [firstGuess, setFirstGuess] = useState<EmotionId | null>(null);
  const [secondGuess, setSecondGuess] = useState<EmotionId | null>(null);
  const [sessionStats, setSessionStats] = useState({ total: 0, firstOk: 0, secondOk: 0 });

  const timerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    setQueue([...items]);
    setIndex(0);
    setPhase('idle');
    setFirstGuess(null);
    setSecondGuess(null);
    setSessionStats({ total: 0, firstOk: 0, secondOk: 0 });
    return () => clearTimers();
  }, [items]);

  const currentItem = queue[index];
  const quizChoices = allowNeutralOption
    ? ALL_EMOTIONS_FOR_QUIZ
    : ALL_EMOTIONS_FOR_QUIZ.filter((e) => e !== 'neutral');

  const triggerFlash = useCallback(() => {
    clearTimers();
    if (!currentItem) return;

    if (exposureMs === 0) {
      setPhase('secondView');
      return;
    }

    const startStimulus = () => {
      setPhase('stimulus');
      timerRef.current = window.setTimeout(() => {
        setPhase('masked');
      }, exposureMs);
    };

    if (useNeutralMask) {
      setPhase('baseline');
      timerRef.current = window.setTimeout(startStimulus, 420);
    } else {
      startStimulus();
    }
  }, [currentItem, exposureMs, useNeutralMask]);

  const handleShuffle = () => {
    clearTimers();
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setQueue(copy);
    setIndex(0);
    setPhase('idle');
    setFirstGuess(null);
    setSecondGuess(null);
    setSessionStats({ total: 0, firstOk: 0, secondOk: 0 });
  };

  const finalizeAttempt = useCallback(
    (g1: EmotionId, g2?: EmotionId) => {
      if (!currentItem) return;
      const ok1 = evaluateAnswer(g1, currentItem.answerEmotion, currentItem.acceptedEmotions);
      const ok2 =
        g2 !== undefined
          ? evaluateAnswer(g2, currentItem.answerEmotion, currentItem.acceptedEmotions)
          : undefined;

      const record: FlashAttemptRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        itemId: currentItem.id,
        sourceList: currentItem.sourceList,
        exposureMs,
        firstGuess: g1,
        secondGuess: g2,
        expected: currentItem.answerEmotion,
        accepted: currentItem.acceptedEmotions,
        isFirstCorrect: ok1,
        isSecondCorrect: ok2,
      };
      recordAttempt(record);
      setSessionStats((prev) => ({
        total: prev.total + 1,
        firstOk: prev.firstOk + (ok1 ? 1 : 0),
        secondOk: prev.secondOk + (ok2 ? 1 : 0),
      }));
      setPhase('reviewed');
    },
    [currentItem, exposureMs, recordAttempt],
  );

  const handleGuess = useCallback(
    (emotion: EmotionId) => {
      if (phase === 'masked') {
        setFirstGuess(emotion);
        if (twoStageMode) {
          setPhase('secondView');
        } else {
          finalizeAttempt(emotion, undefined);
        }
      } else if (phase === 'secondView') {
        const g1 = firstGuess ?? emotion;
        if (!firstGuess) setFirstGuess(emotion);
        setSecondGuess(emotion);
        finalizeAttempt(g1, emotion);
      }
    },
    [phase, twoStageMode, firstGuess, finalizeAttempt],
  );

  const goNext = useCallback(() => {
    clearTimers();
    if (index + 1 < queue.length) {
      setIndex((i) => i + 1);
      setPhase('idle');
      setFirstGuess(null);
      setSecondGuess(null);
    } else {
      handleShuffle();
    }
  }, [index, queue.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (phase === 'idle' || phase === 'masked') {
          triggerFlash();
        } else if (phase === 'reviewed') {
          goNext();
        }
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= quizChoices.length) {
        if (phase === 'masked' || phase === 'secondView') {
          handleGuess(quizChoices[num - 1]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, quizChoices, triggerFlash, goNext, handleGuess]);

  if (!currentItem) {
    return <div className="p-6 text-center text-stone-500">暂无练习题库</div>;
  }

  const baseUrl = import.meta.env.BASE_URL;
  const maskImg = `${baseUrl}figures/fig/4A.webp`;

  const isFirstOk =
    firstGuess !== null &&
    evaluateAnswer(firstGuess, currentItem.answerEmotion, currentItem.acceptedEmotions);
  const isSecondOk =
    secondGuess !== null &&
    evaluateAnswer(secondGuess, currentItem.answerEmotion, currentItem.acceptedEmotions);

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-stone-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-stone-900">{title}</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
              {index + 1} / {queue.length}
            </span>
          </div>
          {subtitle && <p className="text-xs text-stone-500 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1">
            <Timer className="w-3.5 h-3.5 text-stone-500" />
            <select
              value={exposureMs}
              onChange={(e) => setExposureMs(Number(e.target.value))}
              className="text-xs bg-transparent font-medium text-stone-700 focus:outline-none"
            >
              {EXPOSURE_OPTIONS.map((opt) => (
                <option key={opt.ms} value={opt.ms}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1 cursor-pointer">
            <input
              type="checkbox"
              checked={useNeutralMask}
              onChange={(e) => setUseNeutralMask(e.target.checked)}
              className="accent-amber-600"
            />
            <span>常态遮罩</span>
          </label>

          <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1 cursor-pointer">
            <input
              type="checkbox"
              checked={twoStageMode}
              onChange={(e) => setTwoStageMode(e.target.checked)}
              className="accent-amber-600"
            />
            <span>双阶段判断</span>
          </label>

          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-100"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>洗牌重来</span>
          </button>
        </div>
      </div>

      {/* Session Progress Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs text-stone-500 border-b border-stone-100 mb-5">
        <div>
          本轮已完成 <strong className="text-stone-800">{sessionStats.total}</strong> 题 · 一眨眼正确{' '}
          <strong className="text-emerald-700">{sessionStats.firstOk}</strong>
          {twoStageMode && (
            <>
              {' '}
              · 二次判断正确 <strong className="text-sky-700">{sessionStats.secondOk}</strong>
            </>
          )}
        </div>
        <div className="hidden sm:block text-[11px] text-stone-400">
          快捷键：Space 触发快闪/下一题 · 数字键 1–{quizChoices.length} 快速作答
        </div>
      </div>

      {/* Main Arena */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Stimulus Viewport */}
        <div className="md:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-[290px] aspect-[3/4] rounded-2xl overflow-hidden border-2 border-stone-200 portrait-frame relative flex items-center justify-center shadow-inner">
            {phase === 'idle' && (
              <div className="text-center p-6 text-stone-200">
                <div className="text-xs uppercase tracking-widest text-amber-400 mb-2">
                  {currentItem.cardNumber ? `识谎卡片 #${currentItem.cardNumber}` : `图 ${currentItem.figureId}`}
                </div>
                <p className="text-sm font-medium mb-4 text-stone-100">
                  视线注视中央十字，准备好后点击开始闪现
                </p>
                <button
                  type="button"
                  onClick={triggerFlash}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm shadow transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{exposureMs === 0 ? '展示照片' : `开始快闪 (${exposureMs}ms)`}</span>
                </button>
              </div>
            )}

            {(phase === 'baseline' || (phase === 'masked' && useNeutralMask)) && (
              <div className="relative w-full h-full flex items-center justify-center">
                <img
                  src={maskImg}
                  alt="常态基准遮罩"
                  className="w-full h-full object-contain opacity-90 blur-[1px]"
                />
                <div className="absolute inset-0 bg-stone-950/35 flex items-center justify-center">
                  <span className="px-3 py-1 rounded-full bg-black/70 text-amber-300 text-xs font-medium">
                    {phase === 'baseline' ? '注视基准脸...' : '请凭第一眼印象选择情绪'}
                  </span>
                </div>
              </div>
            )}

            {phase === 'masked' && !useNeutralMask && (
              <div className="text-center p-6 text-stone-300">
                <div className="text-2xl font-bold text-amber-400 mb-2">+</div>
                <p className="text-xs">刺激已结束，请做出“一眨眼判断”</p>
              </div>
            )}

            {(phase === 'stimulus' || phase === 'secondView' || phase === 'reviewed') && (
              <img
                src={currentItem.imagePath}
                alt="微表情测试人像"
                className="w-full h-full object-contain bg-stone-900"
              />
            )}
          </div>

          {/* Preload next & current image invisibly so flash timing has 0 network delay */}
          <img src={currentItem.imagePath} alt="" className="hidden" />
          {queue[index + 1] && <img src={queue[index + 1].imagePath} alt="" className="hidden" />}

          {phase === 'masked' && (
            <button
              type="button"
              onClick={triggerFlash}
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-stone-600 hover:text-stone-900 px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>没看清？再闪现一次</span>
            </button>
          )}
        </div>

        {/* Decision & Review Panel */}
        <div className="md:col-span-7 space-y-4">
          {/* Stage Banner */}
          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200">
            {phase === 'idle' && (
              <div className="text-xs text-stone-600">
                <strong>练习流程：</strong>点击“开始快闪”后，照片仅闪现{' '}
                <strong className="text-amber-700">{exposureMs || '常驻'}ms</strong>，请依靠直觉完成
                {twoStageMode ? '「一眨眼判断」与「二次判断」' : '快速判断'}。
              </div>
            )}
            {phase === 'baseline' && <div className="text-xs text-amber-700 font-medium">正在呈现常态基准参照...</div>}
            {phase === 'stimulus' && <div className="text-xs text-rose-600 font-bold">捕捉微表情瞬间！</div>}
            {phase === 'masked' && (
              <div className="text-xs text-stone-800 font-medium">
                阶段 1 · <strong>一眨眼判断</strong>：请立即选出你刚才一瞬间捕捉到的情绪！
              </div>
            )}
            {phase === 'secondView' && (
              <div className="text-xs text-sky-800 font-medium flex items-center gap-2">
                <Eye className="w-4 h-4 shrink-0" />
                <span>
                  阶段 2 · <strong>二次判断</strong>：现在可仔细观察几秒钟三区细节，确认或修正你的判断
                  {firstGuess ? `（第一眼选了：${EMOTION_META[firstGuess].name}）` : ''}。
                </span>
              </div>
            )}
            {phase === 'reviewed' && (
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-stone-800">原书标准答案：</span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full border font-bold ${
                      EMOTION_META[currentItem.answerEmotion].badgeClass
                    }`}
                  >
                    {currentItem.answerText}
                  </span>
                  {currentItem.cardNumber && (
                    <span className="text-xs text-stone-500">· 照片 {currentItem.cardNumber}</span>
                  )}
                  {!currentItem.cardNumber && (
                    <span className="text-xs text-stone-500">· 图 {currentItem.figureId}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-3 text-xs pt-1">
                  <span className={`inline-flex items-center gap-1 ${isFirstOk ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {isFirstOk ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    一眨眼判断：{firstGuess ? EMOTION_META[firstGuess].name : '-'}
                  </span>
                  {secondGuess && (
                    <span className={`inline-flex items-center gap-1 ${isSecondOk ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {isSecondOk ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      二次判断：{EMOTION_META[secondGuess].name}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Emotion Selection Grid */}
          {(phase === 'masked' || phase === 'secondView') && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {quizChoices.map((emoId, idx) => {
                const meta = EMOTION_META[emoId];
                const wasFirst = phase === 'secondView' && firstGuess === emoId;
                return (
                  <button
                    key={emoId}
                    type="button"
                    onClick={() => handleGuess(emoId)}
                    className={`p-3 rounded-xl border text-left transition-all hover:shadow-sm ${
                      wasFirst
                        ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200'
                        : 'border-stone-200 bg-white hover:border-stone-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-stone-900">{meta.name}</span>
                      <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-stone-100 text-stone-500">
                        {idx + 1}
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5">{meta.english}</div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Review Details & Comparative Book Figures */}
          {phase === 'reviewed' && (
            <div className="space-y-4">
              {currentItem.explanation && (
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-stone-800 leading-relaxed">
                  <strong>原书答案解析：</strong>
                  {currentItem.explanation}
                </div>
              )}

              {(currentItem.compareFigureIds?.length || currentItem.compareCardNumbers?.length) && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-stone-700">
                    原书建议对照（按步骤 10/11 核对细节差异）：
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {currentItem.compareFigureIds?.map((fid) => {
                      const f = FIGURE_BY_ID[fid];
                      if (!f) return null;
                      return (
                        <div key={fid} className="border border-stone-200 rounded-lg p-2 bg-stone-50">
                          <img src={f.imagePath} alt={f.title} className="w-full h-28 object-contain bg-stone-900 rounded" />
                          <div className="text-[11px] font-medium text-stone-800 mt-1 truncate">{f.title}</div>
                        </div>
                      );
                    })}
                    {currentItem.compareCardNumbers?.map((cn) => {
                      const pad = String(cn).padStart(2, '0');
                      return (
                        <div key={cn} className="border border-stone-200 rounded-lg p-2 bg-stone-50">
                          <img
                            src={`${baseUrl}figures/app2/${pad}.webp`}
                            alt={`照片 ${cn}`}
                            className="w-full h-28 object-contain bg-stone-900 rounded"
                          />
                          <div className="text-[11px] font-medium text-stone-800 mt-1">
                            对比卡片：照片 {cn}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const ansName = EMOTION_META[currentItem.answerEmotion]?.name ?? currentItem.answerEmotion;
                    const g1Name = firstGuess ? (EMOTION_META[firstGuess]?.name ?? firstGuess) : '未作答';
                    const g2Name = secondGuess ? (EMOTION_META[secondGuess]?.name ?? secondGuess) : '未开启';
                    const figTag = currentItem.figureId ? `图 ${currentItem.figureId}` : currentItem.id;
                    openNoteDrawer({
                      title: `${title} · 复盘笔记`,
                      tags: ['快闪训练', isFirstOk ? '识别复盘' : '易混淆错题', currentItem.answerEmotion],
                      figureIds: currentItem.figureId ? [currentItem.figureId] : undefined,
                      contextLabel: `${title} / ${figTag}`,
                      appendMode: true,
                      content: [
                        `### 练习复盘 · ${figTag} (${exposureMs === 0 ? '常驻' : `${exposureMs}ms`})`,
                        `- **标准答案**：${ansName} (${currentItem.answerEmotion})`,
                        `- **一眨眼判断**：${g1Name} ${isFirstOk ? '✅' : '❌'}`,
                        ...(twoStageMode ? [`- **二次判断**：${g2Name} ${isSecondOk ? '✅' : '❌'}`] : []),
                        ...(currentItem.explanation ? [`- **原书解析**：${currentItem.explanation}`] : []),
                        '- **我的复盘**：',
                      ].join('\n'),
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-medium transition-colors"
                >
                  <StickyNote className="w-3.5 h-3.5" />
                  <span>记入错题/复盘笔记</span>
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-medium transition-colors"
                >
                  <span>{index + 1 < queue.length ? '下一题 (Space)' : '本组完成 · 洗牌重练'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
