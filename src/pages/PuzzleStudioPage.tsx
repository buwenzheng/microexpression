import React, { useState } from 'react';
import { Puzzle, AlertOctagon, CheckCircle2, RotateCcw, BookOpen, StickyNote } from 'lucide-react';
import { ALL_EMOTIONS_FOR_QUIZ, EMOTION_META } from '../data/emotions';
import { FIGURE_BY_ID } from '../data/figures';
import { evaluatePuzzleCombination, PUZZLE_PRESET_TASKS } from '../data/puzzleRules';
import { useLearning } from '../store/LearningContext';
import type { EmotionId } from '../types/microexpression';

const SUBJECT_PORTRAITS: Record<'patricia' | 'john', Record<EmotionId, string>> = {
  patricia: {
    neutral: '4A',
    surprise: '10A',
    fear: '21B',
    disgust: '29B',
    anger: '41B',
    happiness: '49B',
    sadness: '59B',
  },
  john: {
    neutral: '12A',
    surprise: '10B',
    fear: '21A',
    disgust: '29A',
    anger: '41A',
    happiness: '43B',
    sadness: '59A',
  },
};

export const PuzzleStudioPage: React.FC = () => {
  const { openNoteDrawer } = useLearning();
  const [subject, setSubject] = useState<'patricia' | 'john'>('patricia');
  const [upper, setUpper] = useState<EmotionId>('surprise');
  const [middle, setMiddle] = useState<EmotionId>('neutral');
  const [lower, setLower] = useState<EmotionId>('neutral');
  const [showApp4Sheet, setShowApp4Sheet] = useState(false);

  const baseUrl = import.meta.env.BASE_URL;
  const evaluation = evaluatePuzzleCombination(upper, middle, lower);
  const refFigure = evaluation.referenceFigureId ? FIGURE_BY_ID[evaluation.referenceFigureId] : undefined;

  const getPortraitSrc = (emo: EmotionId) => {
    const figId = SUBJECT_PORTRAITS[subject][emo];
    return `${baseUrl}figures/fig/${figId}.webp`;
  };

  const applyPreset = (u: EmotionId, m: EmotionId, l: EmotionId) => {
    setUpper(u);
    setMiddle(m);
    setLower(l);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900 flex items-center gap-2">
            <Puzzle className="w-5 h-5 text-violet-600" />
            <span>数字化《附录 4》表情拼图实验室</span>
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            无需剪刀裁剪：自由组合上（额眉）、中（眼睑）、下（鼻/颊/嘴）三区肌肉，复现第 3–8 章“表情制作”实验
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-stone-100 p-1 text-xs">
            <button
              type="button"
              onClick={() => setSubject('patricia')}
              className={`px-3 py-1.5 rounded-lg font-medium ${
                subject === 'patricia' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              帕特丽夏
            </button>
            <button
              type="button"
              onClick={() => setSubject('john')}
              className={`px-3 py-1.5 rounded-lg font-medium ${
                subject === 'john' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              约翰
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowApp4Sheet(!showApp4Sheet)}
            className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            {showApp4Sheet ? '隐藏附录4原版切片' : '查看附录4原版A/B/C/D切片'}
          </button>
        </div>
      </div>

      {showApp4Sheet && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="text-xs font-bold text-stone-800">
            原书《附录 4：表情拼图》常态裁剪切片（{subject === 'patricia' ? '帕特丽夏' : '约翰'}）
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(['A', 'B', 'C', 'D'] as const).map((part) => (
              <div key={part} className="border border-stone-200 rounded-xl p-2 bg-stone-50 text-center">
                <img
                  src={`${baseUrl}figures/app4/${subject}_${part}.webp`}
                  alt={`${subject} ${part}`}
                  className="max-h-36 mx-auto rounded"
                />
                <div className="text-[11px] font-bold text-stone-700 mt-1.5">
                  区域 {part}{' '}
                  {part === 'A'
                    ? '（常态眉额）'
                    : part === 'B'
                      ? '（常态眼）'
                      : part === 'C'
                        ? '（常态眼+下脸）'
                        : '（常态下面部）'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Composer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Stacked 3-Zone Composite Canvas */}
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 shadow-sm flex flex-col items-center space-y-4">
          <div className="text-xs font-bold text-stone-600">实时三区拼合效果画布</div>
          <div className="w-64 sm:w-72 rounded-2xl overflow-hidden border-2 border-stone-800 shadow-lg bg-stone-900 select-none">
            {/* Zone 1: Forehead & Brows (top 38%) */}
            <div className="relative w-full h-[126px] overflow-hidden border-b border-amber-400/50">
              <img
                src={getPortraitSrc(upper)}
                alt="上区"
                className="w-full h-[330px] object-cover object-top"
              />
              <span className="absolute top-1.5 left-1.5 bg-black/70 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded">
                上区：{EMOTION_META[upper].name}
              </span>
            </div>

            {/* Zone 2: Eyes & Eyelids (middle 20%) */}
            <div className="relative w-full h-[68px] overflow-hidden border-b border-amber-400/50">
              <img
                src={getPortraitSrc(middle)}
                alt="中区"
                className="w-full h-[330px] object-cover -translate-y-[126px]"
              />
              <span className="absolute top-1.5 left-1.5 bg-black/70 text-sky-300 text-[10px] font-bold px-2 py-0.5 rounded">
                中区：{EMOTION_META[middle].name}
              </span>
            </div>

            {/* Zone 3: Lower Face (bottom 42%) */}
            <div className="relative w-full h-[136px] overflow-hidden">
              <img
                src={getPortraitSrc(lower)}
                alt="下区"
                className="w-full h-[330px] object-cover -translate-y-[194px]"
              />
              <span className="absolute bottom-1.5 left-1.5 bg-black/70 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded">
                下区：{EMOTION_META[lower].name}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => applyPreset('neutral', 'neutral', 'neutral')}
            className="inline-flex items-center gap-1.5 text-xs text-stone-600 hover:text-stone-900 px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>全部重置为常态脸</span>
          </button>
        </div>

        {/* Zone Selectors & Evaluation Output */}
        <div className="lg:col-span-7 space-y-5">
          {/* Controls */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4">
            {[
              { title: '① 前额与眉毛区', value: upper, setter: setUpper },
              { title: '② 眼睛与眼睑区', value: middle, setter: setMiddle },
              { title: '③ 下面部（鼻/颊/唇/下巴）', value: lower, setter: setLower },
            ].map((row) => (
              <div key={row.title} className="space-y-1.5">
                <div className="text-xs font-bold text-stone-800">{row.title}</div>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_EMOTIONS_FOR_QUIZ.map((emo) => (
                    <button
                      key={emo}
                      type="button"
                      onClick={() => row.setter(emo)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        row.value === emo
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-amber-50'
                      }`}
                    >
                      {EMOTION_META[emo].name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Real-time Anatomical & Semantic Verdict */}
          <div
            className={`rounded-2xl border p-5 shadow-sm space-y-3 ${
              evaluation.valid ? 'bg-emerald-50/70 border-emerald-200' : 'bg-rose-50 border-rose-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {evaluation.valid ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  拼合结果判定
                </div>
                <h3 className="text-base font-bold text-stone-900 mt-0.5">{evaluation.label}</h3>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">{evaluation.explanation}</p>

            {refFigure && (
              <div className="pt-2 flex items-center gap-3 border-t border-black/10">
                <img
                  src={refFigure.imagePath}
                  alt={refFigure.title}
                  className="w-16 h-auto rounded border border-stone-300"
                />
                <div className="text-xs text-stone-700">
                  <div className="font-bold flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>原书对应实验图：{refFigure.title}</span>
                  </div>
                  <div className="text-stone-500 mt-0.5">{refFigure.variantLabel} · P.{refFigure.bookPage}</div>
                </div>
              </div>
            )}

            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() =>
                  openNoteDrawer({
                    title: '三区拼合实验室笔记',
                    chapterId: 'ch9',
                    tags: ['混合表情', '三区拼合', evaluation.valid ? '有效混合' : '解剖冲突'],
                    figureIds: refFigure ? [refFigure.id] : undefined,
                    contextLabel: `${EMOTION_META[upper].name} + ${EMOTION_META[middle].name} + ${EMOTION_META[lower].name}`,
                    appendMode: true,
                    content: [
                      `### 拼合实验：额眉[${EMOTION_META[upper].name}] + 眼睑[${EMOTION_META[middle].name}] + 下脸[${EMOTION_META[lower].name}]`,
                      `- **判定结果**：${evaluation.label} (${evaluation.valid ? '有效/可出现' : '违背解剖学'})`,
                      `- **解析**：${evaluation.explanation}`,
                      ...(refFigure ? [`- **原书对照图**：图 ${refFigure.id} (${refFigure.title}, P.${refFigure.bookPage})`] : []),
                      '- **实验体会**：',
                    ].join('\n'),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 bg-white/80 hover:bg-amber-50 text-amber-800 text-xs font-medium transition-colors"
              >
                <StickyNote className="w-3.5 h-3.5" />
                <span>记录实验结论</span>
              </button>
            </div>
          </div>

          {/* Chapter Preset Experiments */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-stone-900">原书章节预设实验一键加载</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PUZZLE_PRESET_TASKS.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => applyPreset(task.upper, task.middle, task.lower)}
                  className="text-left p-3 rounded-xl border border-stone-200 hover:border-amber-400 hover:bg-amber-50/40 transition-colors"
                >
                  <div className="text-[11px] font-bold text-amber-700">{task.chapterLabel}</div>
                  <div className="text-xs font-bold text-stone-900 mt-0.5">{task.title}</div>
                  <div className="text-[11px] text-stone-500 mt-1 line-clamp-2">{task.description}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
