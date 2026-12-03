import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Zap,
  Puzzle,
  Grid3X3,
  Camera,
  CheckCircle2,
  ArrowRight,
  Target,
  Award,
} from 'lucide-react';
import { CHAPTER_MODULES } from '../data/chapters';
import { BASIC_EMOTIONS, EMOTION_META } from '../data/emotions';
import { useLearning } from '../store/LearningContext';
import { summarizeAttempts } from '../store/learningStore';

export const DashboardPage: React.FC = () => {
  const { state } = useLearning();
  const stats = summarizeAttempts(state.attempts);
  const nextChapter =
    CHAPTER_MODULES.find((c) => !state.completedChapters.includes(c.id)) ?? CHAPTER_MODULES[0];

  const progressPct = Math.round((state.completedChapters.length / CHAPTER_MODULES.length) * 100);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 text-white p-6 sm:p-8 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-medium">
              <Award className="w-3.5 h-3.5" />
              <span>6 种基本情绪 · 33 种混合情绪 · 160 张蓝图实验照 · 54 张识谎练习卡</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              《微表情解析》系统学习与微表情训练平台
            </h1>
            <p className="text-sm text-stone-300 leading-relaxed max-w-2xl">
              完整覆盖保罗·艾克曼与华莱士·弗里森原著第 1–9 章知识体系、三区面部蓝图、章末实战与拼图练习、
              《表情清单 1–3》快闪训练及《附录 2》54 题识谎双阶段测试，将书本知识内化为 0.2 秒级的直觉洞察力。
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to={`/learn/${nextChapter.id}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>
                  {state.completedChapters.length === 0 ? '从导读开始学习' : `继续学习：${nextChapter.chapterLabel}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/trainer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm border border-white/15 transition-colors"
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span>进入 200ms 微表情快闪</span>
              </Link>
            </div>
          </div>

          {/* Live Telemetry Card */}
          <div className="lg:col-span-4 bg-white/10 border border-white/15 rounded-2xl p-5 backdrop-blur-sm space-y-3">
            <div className="flex items-center justify-between text-xs text-stone-300">
              <span>全书体系掌握度</span>
              <span className="font-bold text-amber-300">{progressPct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-amber-400 rounded-full transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 text-center">
              <div className="bg-black/20 rounded-xl p-2.5">
                <div className="text-lg font-bold text-white">
                  {state.completedChapters.length}/{CHAPTER_MODULES.length}
                </div>
                <div className="text-[11px] text-stone-400">已完成章节</div>
              </div>
              <div className="bg-black/20 rounded-xl p-2.5">
                <div className="text-lg font-bold text-emerald-400">
                  {stats.total > 0 ? `${stats.firstRate}%` : '--'}
                </div>
                <div className="text-[11px] text-stone-400">一眨眼正确率</div>
              </div>
              <div className="bg-black/20 rounded-xl p-2.5">
                <div className="text-lg font-bold text-sky-400">{stats.wrongItemIds.length}</div>
                <div className="text-[11px] text-stone-400">待巩固错题</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Basic Emotions Quick Entry */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-stone-900">6 大基本情绪面部蓝图直达</h2>
            <p className="text-xs text-stone-500">点击任意情绪，直接进入对应章节学习诱因、感受与三区肌肉蓝图</p>
          </div>
          <Link to="/matrix" className="text-xs font-medium text-amber-700 hover:underline flex items-center gap-1">
            <span>查看易混淆对比 &amp; 混合矩阵</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BASIC_EMOTIONS.map((emoId, idx) => {
            const meta = EMOTION_META[emoId];
            const chapterId = `ch${idx + 3}`;
            const done = state.completedChapters.includes(chapterId);
            return (
              <Link
                key={emoId}
                to={`/learn/${chapterId}`}
                className={`group rounded-2xl border p-4 bg-white hover:shadow-md transition-all ${meta.borderClass}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.badgeClass}`}>
                      第 {idx + 3} 章 · {meta.name}
                    </span>
                    <span className="text-xs text-stone-400 font-mono">{meta.english}</span>
                  </div>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">{meta.summary}</p>
                <div className="mt-3 text-[11px] font-medium text-stone-400 group-hover:text-amber-700 flex items-center gap-1">
                  <span>学习三区蓝图与章末练习</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4 Core Training Studios */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/trainer" className="rounded-2xl border border-stone-200 bg-white p-5 hover:shadow-md transition-all">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-stone-900 text-sm">METT 毫秒级快闪训练</h3>
          <p className="text-xs text-stone-500 mt-1 leading-relaxed">
            涵盖表情清单 1/2/3 与《附录 2》全 54 题，支持 40–500ms 精控曝光与双阶段判定。
          </p>
        </Link>

        <Link to="/puzzle" className="rounded-2xl border border-stone-200 bg-white p-5 hover:shadow-md transition-all">
          <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center mb-3">
            <Puzzle className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-stone-900 text-sm">《附录 4》表情拼图实验室</h3>
          <p className="text-xs text-stone-500 mt-1 leading-relaxed">
            数字化替代剪刀裁剪，自由拼合上/中/下面部区域并即时校验肌肉协同解剖学合法性。
          </p>
        </Link>

        <Link to="/matrix" className="rounded-2xl border border-stone-200 bg-white p-5 hover:shadow-md transition-all">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
            <Grid3X3 className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-stone-900 text-sm">混合情绪矩阵 &amp; 原图库</h3>
          <p className="text-xs text-stone-500 mt-1 leading-relaxed">
            6×6 混合情绪交互图谱、5 组高频误判双图对比器及全书 160 张图号索引库。
          </p>
        </Link>

        <Link to="/self-check" className="rounded-2xl border border-stone-200 bg-white p-5 hover:shadow-md transition-all">
          <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-3">
            <Camera className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-stone-900 text-sm">表情自检 &amp; 个性诊断</h3>
          <p className="text-xs text-stone-500 mt-1 leading-relaxed">
            依据 8 种个性表情类型与 3 阶段自检法，使用本地相机/照片对照蓝图核查自身反馈。
          </p>
        </Link>
      </section>

      {/* Complete Chapter Roadmap */}
      <section className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-amber-600" />
          <h2 className="text-lg font-bold text-stone-900">全书学习路线图（11 个结构化模块）</h2>
        </div>
        <div className="divide-y divide-stone-100">
          {CHAPTER_MODULES.map((ch) => {
            const done = state.completedChapters.includes(ch.id);
            return (
              <Link
                key={ch.id}
                to={`/learn/${ch.id}`}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-stone-50 px-3 -mx-3 rounded-xl transition-colors"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      done ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {done ? '✓' : ch.order}
                  </span>
                  <div>
                    <div className="font-bold text-sm text-stone-900 flex flex-wrap items-center gap-2">
                      <span>{ch.chapterLabel}</span>
                      <span>·</span>
                      <span>{ch.title}</span>
                      {ch.flashListId && (
                        <span className="text-[11px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">
                          含面部快闪清单
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-stone-500 mt-0.5">{ch.subtitle}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs text-stone-400 shrink-0 pl-9 sm:pl-0">
                  <span>{ch.bookPages}</span>
                  <ArrowRight className="w-4 h-4 text-stone-400" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};
