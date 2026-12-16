import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Sparkles,
  FlaskConical,
  HelpCircle,
  StickyNote,
} from 'lucide-react';
import { CHAPTER_MODULES } from '../data/chapters';
import { FIGURE_BY_ID } from '../data/figures';
import { EMOTION_META } from '../data/emotions';
import { FLASH_LIST_1, FLASH_LIST_2, FLASH_LIST_3, FLASH_LIST_META } from '../data/exercises';
import { BlueprintInspector } from '../components/BlueprintInspector';
import { FlashStimulusEngine } from '../components/FlashStimulusEngine';
import { useLearning } from '../store/LearningContext';
import type { PracticalExerciseItem } from '../types/microexpression';

const ExerciseBlock: React.FC<{
  exercise: PracticalExerciseItem;
  isDone: boolean;
  onComplete: () => void;
}> = ({ exercise, isDone, onComplete }) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [revealedSteps, setRevealedSteps] = useState<Record<number, boolean>>({});

  return (
    <div className="border border-stone-200 rounded-2xl p-5 bg-white shadow-sm space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            {exercise.type === 'concept_quiz' && <HelpCircle className="w-4 h-4 text-sky-600" />}
            {exercise.type === 'blueprint_deconstruct' && <BookOpen className="w-4 h-4 text-amber-600" />}
            {exercise.type === 'expression_making' && <FlaskConical className="w-4 h-4 text-violet-600" />}
            <h4 className="font-bold text-stone-900 text-sm">{exercise.title}</h4>
          </div>
          <p className="text-xs text-stone-500 mt-1">{exercise.description}</p>
        </div>
        {isDone && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>已完成</span>
          </span>
        )}
      </div>

      {/* Type 1: Blueprint Deconstruct (实战练习) */}
      {exercise.type === 'blueprint_deconstruct' && (
        <div className="space-y-4">
          {exercise.figureIds && exercise.figureIds.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {exercise.figureIds.map((fid) => {
                const fig = FIGURE_BY_ID[fid];
                if (!fig) return null;
                return (
                  <div key={fid} className="rounded-xl border border-stone-200 p-3 bg-stone-50 flex flex-col items-center">
                    <img
                      src={fig.imagePath}
                      alt={fig.title}
                      className="w-48 h-auto rounded-lg border border-stone-300 shadow-sm"
                    />
                    <span className="text-xs font-medium text-stone-700 mt-2">{fig.title}</span>
                  </div>
                );
              })}
            </div>
          )}
          {exercise.prompts && (
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
              <div className="text-xs font-bold text-amber-900">请逐项在上方照片中核对以下面部特征：</div>
              <ul className="space-y-1.5 text-xs text-stone-800">
                {exercise.prompts.map((p, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-bold text-amber-700">{i + 1}.</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            type="button"
            onClick={onComplete}
            className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium"
          >
            {isDone ? '已核对完成 ✓' : '我已完成全区域特征核对'}
          </button>
        </div>
      )}

      {/* Type 2: Expression Making (表情制作) */}
      {exercise.type === 'expression_making' && exercise.steps && (
        <div className="space-y-3">
          {exercise.steps.map((step, idx) => {
            const open = !!revealedSteps[idx];
            const refFig = step.referenceFigureId ? FIGURE_BY_ID[step.referenceFigureId] : undefined;
            return (
              <div key={idx} className="rounded-xl border border-stone-200 p-3.5 bg-stone-50/60 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-medium text-stone-800">{step.instruction}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setRevealedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
                      onComplete();
                    }}
                    className="text-xs px-3 py-1 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 font-medium text-stone-700 shrink-0 self-start"
                  >
                    {open ? '收起解析' : '查看实验结果'}
                  </button>
                </div>
                {open && (
                  <div
                    className={`p-3 rounded-lg border text-xs flex flex-col sm:flex-row gap-3 items-start ${
                      step.isAnatomicallyValid === false
                        ? 'bg-rose-50 border-rose-200 text-rose-900'
                        : 'bg-emerald-50/70 border-emerald-200 text-stone-800'
                    }`}
                  >
                    {refFig && (
                      <img
                        src={refFig.imagePath}
                        alt={refFig.title}
                        className="w-24 h-auto rounded border border-stone-300 shrink-0"
                      />
                    )}
                    <div className="space-y-1">
                      <div className="font-bold">
                        {step.isAnatomicallyValid === false ? '⚠️ 解剖学冲突实验结论：' : '✓ 拼合结果解析：'}
                      </div>
                      <p className="leading-relaxed">{step.result}</p>
                      {refFig && (
                        <div className="text-[11px] text-stone-500">对照原书图号：{refFig.title}</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <div className="pt-1">
            <Link
              to="/puzzle"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-700 hover:underline"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>前往《附录 4》交互式表情拼图实验室亲自拼合 →</span>
            </Link>
          </div>
        </div>
      )}

      {/* Type 3: Concept Quiz */}
      {exercise.type === 'concept_quiz' && exercise.quizQuestion && (
        <div className="space-y-3">
          <div className="text-sm font-medium text-stone-900">{exercise.quizQuestion.question}</div>
          <div className="space-y-2">
            {exercise.quizQuestion.options.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const isCorrect = idx === exercise.quizQuestion!.correctIndex;
              let cls = 'border-stone-200 bg-white hover:bg-stone-50 text-stone-800';
              if (selectedIdx !== null) {
                if (isCorrect) cls = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-medium';
                else if (isSelected) cls = 'border-rose-400 bg-rose-50 text-rose-900';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(idx);
                    if (idx === exercise.quizQuestion!.correctIndex) {
                      onComplete();
                    }
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${cls}`}
                >
                  <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          {selectedIdx !== null && (
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 leading-relaxed">
              <strong>解析：</strong>
              {exercise.quizQuestion.explanation}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const ChapterLearnPage: React.FC = () => {
  const { chapterId } = useParams<{ chapterId: string }>();
  const navigate = useNavigate();
  const { state, toggleChapterDone, markExerciseDone, openNoteDrawer } = useLearning();
  const [selectedFigId, setSelectedFigId] = useState<string | null>(null);

  const chapterIndex = CHAPTER_MODULES.findIndex((c) => c.id === chapterId);
  const chapter = CHAPTER_MODULES[chapterIndex >= 0 ? chapterIndex : 0];
  const prevChapter = chapterIndex > 0 ? CHAPTER_MODULES[chapterIndex - 1] : null;
  const nextChapter = chapterIndex < CHAPTER_MODULES.length - 1 ? CHAPTER_MODULES[chapterIndex + 1] : null;

  useEffect(() => {
    setSelectedFigId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [chapter.id]);

  const isChapterDone = state.completedChapters.includes(chapter.id);
  const emoMeta = chapter.emotionId ? EMOTION_META[chapter.emotionId] : null;

  const chapterFlashItems =
    chapter.flashListId === 'list1'
      ? FLASH_LIST_1
      : chapter.flashListId === 'list2'
        ? FLASH_LIST_2
        : chapter.flashListId === 'list3'
          ? FLASH_LIST_3
          : null;

  const blueprintRefIds = chapter.figureIds.slice(-4);
  const activeFigure = selectedFigId ? FIGURE_BY_ID[selectedFigId] : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Chapter Index Sidebar */}
      <aside className="hidden lg:block lg:col-span-3 sticky top-28 bg-white border border-stone-200 rounded-2xl p-3.5 shadow-sm">
        <div className="text-xs font-bold text-stone-500 uppercase tracking-wider px-2 mb-2">
          课程目录（{state.completedChapters.length}/{CHAPTER_MODULES.length}）
        </div>
        <div className="space-y-1">
          {CHAPTER_MODULES.map((ch) => {
            const active = ch.id === chapter.id;
            const done = state.completedChapters.includes(ch.id);
            return (
              <Link
                key={ch.id}
                to={`/learn/${ch.id}`}
                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs transition-colors ${
                  active
                    ? 'bg-stone-900 text-white font-semibold'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                <span className="truncate">
                  {ch.chapterLabel} · {ch.title}
                </span>
                {done ? (
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-emerald-400' : 'text-emerald-600'}`} />
                ) : (
                  <Circle className="w-3 h-3 shrink-0 opacity-30" />
                )}
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Main Chapter Workspace */}
      <div className="lg:col-span-9 space-y-6">
        {/* Chapter Header Card */}
        <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-stone-900 text-white text-xs font-bold">
                {chapter.chapterLabel}
              </span>
              {emoMeta && (
                <span className={`px-2.5 py-1 rounded-lg border text-xs font-bold ${emoMeta.badgeClass}`}>
                  {emoMeta.name} ({emoMeta.english})
                </span>
              )}
              <span className="text-xs text-stone-400 font-mono">{chapter.bookPages}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  openNoteDrawer({
                    title: `${chapter.chapterLabel} · ${chapter.title}`,
                    chapterId: chapter.id,
                    tags: ['微表情解析', chapter.chapterLabel],
                    contextLabel: `${chapter.chapterLabel} ${chapter.title}`,
                    appendMode: true,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors"
              >
                <StickyNote className="w-3.5 h-3.5" />
                <span>记一笔</span>
              </button>

              <button
                type="button"
                onClick={() => toggleChapterDone(chapter.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  isChapterDone
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                    : 'bg-stone-50 border-stone-300 text-stone-700 hover:bg-amber-50 hover:border-amber-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isChapterDone ? '本章已学完' : '标记本章已学完'}</span>
              </button>
            </div>
          </div>

          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-stone-900">{chapter.title}</h1>
            <p className="text-sm text-stone-500 mt-1">{chapter.subtitle}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-stone-800 leading-relaxed">
            <strong className="text-amber-900">导读与核心要义：</strong>
            {chapter.guideNote}
          </div>
        </div>

        {/* Structured Knowledge Sections */}
        <div className="space-y-4">
          {chapter.sections.map((sec) => (
            <section
              key={sec.id}
              className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-stone-900">{sec.title}</h2>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono text-stone-400">{sec.bookPageRange}</span>
                  <button
                    type="button"
                    onClick={() =>
                      openNoteDrawer({
                        title: `${chapter.chapterLabel} · ${chapter.title}`,
                        chapterId: chapter.id,
                        tags: ['微表情解析', chapter.chapterLabel],
                        contextLabel: `${chapter.chapterLabel} / ${sec.title}`,
                        appendMode: true,
                        content: `### ${sec.title} (${sec.bookPageRange})\n> ${sec.summary}\n\n- `,
                      })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors"
                    title="将本节要点摘录到随手笔记"
                  >
                    <StickyNote className="w-3 h-3" />
                    <span>摘录到笔记</span>
                  </button>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{sec.summary}</p>
              <ul className="space-y-2 pt-1">
                {sec.keyPoints.map((kp, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-800 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-700 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{kp}</span>
                  </li>
                ))}
              </ul>
              {sec.callout && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{sec.callout}</span>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* 3-Zone Facial Blueprint Explorer */}
        {chapter.blueprint && (
          <BlueprintInspector
            blueprint={chapter.blueprint}
            referenceFigureIds={blueprintRefIds}
            emotionName={emoMeta?.name ?? chapter.title}
          />
        )}

        {/* Chapter Figure Gallery */}
        {chapter.figureIds.length > 0 && (
          <section className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-stone-900">
                  本章实验图谱（共 {chapter.figureIds.length} 张原书对照图）
                </h3>
                <p className="text-xs text-stone-500">点击任意图片放大查看局部细节与原书说明</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {chapter.figureIds.map((fid) => {
                const fig = FIGURE_BY_ID[fid];
                if (!fig) return null;
                return (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => setSelectedFigId(fid)}
                    className="group text-left rounded-xl border border-stone-200 bg-stone-50 p-2 hover:border-amber-400 hover:shadow transition-all"
                  >
                    <div className="aspect-[3/4] rounded-lg overflow-hidden bg-stone-900 flex items-center justify-center">
                      <img
                        src={fig.imagePath}
                        alt={fig.title}
                        loading="lazy"
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="mt-1.5 text-[11px] font-bold text-stone-800 truncate">图{fig.id}</div>
                    <div className="text-[10px] text-stone-500 truncate">{fig.variantLabel}</div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Figure Lightbox Modal */}
        {activeFigure && (
          <div
            className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
            onClick={() => setSelectedFigId(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-3 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-stone-900 text-sm">{activeFigure.title}</h4>
                <button
                  type="button"
                  onClick={() => setSelectedFigId(null)}
                  className="text-xs px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200"
                >
                  关闭
                </button>
              </div>
              <div className="rounded-xl overflow-hidden bg-stone-900 flex items-center justify-center max-h-[60vh]">
                <img
                  src={activeFigure.imagePath}
                  alt={activeFigure.title}
                  className="max-h-[60vh] w-auto object-contain"
                />
              </div>
              <div className="text-xs text-stone-700 space-y-1">
                <div>
                  <strong>情绪归类：</strong>
                  {EMOTION_META[activeFigure.emotionPrimary].name}
                  {activeFigure.emotionSecondary
                    ? ` × ${EMOTION_META[activeFigure.emotionSecondary].name}`
                    : ''}
                  {' · '}
                  {activeFigure.variantLabel}
                </div>
                <div className="text-stone-500">原书页码：P.{activeFigure.bookPage}</div>
              </div>
            </div>
          </div>
        )}

        {/* Extended Reading (减幅减态微表情) */}
        {chapter.extendedReading && (
          <section className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 space-y-2">
            <h3 className="text-sm font-bold text-indigo-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>章末延伸阅读 · 社交克制与微表情捕捉要点</span>
            </h3>
            <p className="text-xs sm:text-sm text-indigo-950 leading-relaxed">{chapter.extendedReading}</p>
          </section>
        )}

        {/* End-of-Chapter Microexpression Exercises */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-900">章末微表情实战练习</h2>
            <span className="text-xs text-stone-500">覆盖原书章末每项实操与自测</span>
          </div>

          {chapter.exercises.map((ex) => (
            <ExerciseBlock
              key={ex.id}
              exercise={ex}
              isDone={state.completedExercises.includes(ex.id)}
              onComplete={() => markExerciseDone(ex.id)}
            />
          ))}

          {chapter.flashListId && chapterFlashItems && (
            <FlashStimulusEngine
              items={chapterFlashItems}
              title={FLASH_LIST_META[chapter.flashListId].title}
              subtitle={FLASH_LIST_META[chapter.flashListId].subtitle}
              defaultExposureMs={500}
            />
          )}
        </section>

        {/* Bottom Prev/Next Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-stone-200">
          {prevChapter ? (
            <button
              type="button"
              onClick={() => navigate(`/learn/${prevChapter.id}`)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>上一章：{prevChapter.chapterLabel}</span>
            </button>
          ) : (
            <div />
          )}
          {nextChapter && (
            <button
              type="button"
              onClick={() => navigate(`/learn/${nextChapter.id}`)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium"
            >
              <span>下一章：{nextChapter.chapterLabel}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
