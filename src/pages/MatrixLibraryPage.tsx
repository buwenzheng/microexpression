import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Grid3X3, GitCompare, Images, Search } from 'lucide-react';
import { BASIC_EMOTIONS, EMOTION_META, ZONE_LABELS } from '../data/emotions';
import { BLENDED_EMOTIONS, CONFUSION_PAIRS } from '../data/blendedMatrix';
import { BOOK_FIGURES, FIGURE_BY_ID } from '../data/figures';
import type { BasicEmotionId, BlendedEmotionEntry, EmotionId, FacialZone } from '../types/microexpression';

export const MatrixLibraryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFig = searchParams.get('fig');
  const [tab, setTab] = useState<'matrix' | 'confusion' | 'gallery'>(initialFig ? 'gallery' : 'matrix');
  const [selectedBlend, setSelectedBlend] = useState<BlendedEmotionEntry>(BLENDED_EMOTIONS[0]);
  const [activePairId, setActivePairId] = useState(CONFUSION_PAIRS[0].id);
  const [filterEmotion, setFilterEmotion] = useState<EmotionId | 'all'>('all');
  const [query, setQuery] = useState(initialFig ?? '');

  const findBlend = (a: BasicEmotionId, b: BasicEmotionId) =>
    BLENDED_EMOTIONS.find(
      (item) =>
        (item.primary === a && item.secondary === b) ||
        (item.primary === b && item.secondary === a),
    );

  const activePair = CONFUSION_PAIRS.find((p) => p.id === activePairId) ?? CONFUSION_PAIRS[0];
  const pairFigA = FIGURE_BY_ID[activePair.exampleFigureA];
  const pairFigB = FIGURE_BY_ID[activePair.exampleFigureB];

  const filteredFigures = useMemo(() => {
    return BOOK_FIGURES.filter((f) => {
      if (filterEmotion !== 'all' && f.emotionPrimary !== filterEmotion && f.emotionSecondary !== filterEmotion) {
        return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          f.id.toLowerCase().includes(q) ||
          f.title.toLowerCase().includes(q) ||
          f.variantLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [filterEmotion, query]);

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900">混合情绪图谱、易混淆对照与全书图库</h1>
          <p className="text-xs text-stone-500 mt-1">
            打通全书 6 种基本情绪的交叉组合、高频误判双人对照与 160 张实景蓝图索引
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-stone-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setTab('matrix')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
              tab === 'matrix' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span>6×6 混合矩阵</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('confusion')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
              tab === 'confusion' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>易混淆双图对比</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('gallery')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
              tab === 'gallery' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Images className="w-3.5 h-3.5" />
            <span>全书图号索引 ({BOOK_FIGURES.length})</span>
          </button>
        </div>
      </div>

      {/* Tab 1: 6x6 Blended Matrix */}
      {tab === 'matrix' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-5 shadow-sm overflow-x-auto">
            <h2 className="text-sm font-bold text-stone-900 mb-1">点击交叉单元格查看原书混合情绪解析</h2>
            <p className="text-xs text-stone-500 mb-4">对角线为单一全区情绪，非对角线为第 4–8 章展示的复合组合</p>
            <table className="w-full text-xs border-collapse min-w-[460px]">
              <thead>
                <tr>
                  <th className="p-2 border border-stone-200 bg-stone-50 text-stone-500">情绪A \ B</th>
                  {BASIC_EMOTIONS.map((col) => (
                    <th key={col} className="p-2 border border-stone-200 bg-stone-50 font-bold text-stone-800">
                      {EMOTION_META[col].name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BASIC_EMOTIONS.map((row) => (
                  <tr key={row}>
                    <th className="p-2 border border-stone-200 bg-stone-50 font-bold text-stone-800 text-left">
                      {EMOTION_META[row].name}
                    </th>
                    {BASIC_EMOTIONS.map((col) => {
                      if (row === col) {
                        return (
                          <td
                            key={col}
                            className="p-2 border border-stone-200 bg-stone-100 text-center text-stone-400"
                          >
                            单一全区
                          </td>
                        );
                      }
                      const blend = findBlend(row, col);
                      const isSelected = blend && selectedBlend.id === blend.id;
                      return (
                        <td key={col} className="p-1 border border-stone-200 text-center">
                          {blend ? (
                            <button
                              type="button"
                              onClick={() => setSelectedBlend(blend)}
                              className={`w-full py-2 px-1 rounded-lg text-[11px] font-medium transition-colors ${
                                isSelected
                                  ? 'bg-amber-500 text-white font-bold shadow-sm'
                                  : 'bg-amber-50/70 hover:bg-amber-100 text-stone-800'
                              }`}
                            >
                              {blend.figureIds.length} 图
                            </button>
                          ) : (
                            <span className="text-stone-300">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <span className="text-[11px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                混合情绪详解
              </span>
              <h3 className="text-lg font-bold text-stone-900 mt-1.5">{selectedBlend.title}</h3>
            </div>

            <div className="space-y-2 text-xs text-stone-700 leading-relaxed">
              <div>
                <strong>区域分配：</strong>
                {selectedBlend.zoneAssignment}
              </div>
              <div>
                <strong>典型触发情境：</strong>
                {selectedBlend.triggerContext}
              </div>
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                <strong>辨析关键：</strong>
                {selectedBlend.distinguishingTip}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {selectedBlend.figureIds.map((fid) => {
                const fig = FIGURE_BY_ID[fid];
                if (!fig) return null;
                return (
                  <div key={fid} className="border border-stone-200 rounded-xl p-2 bg-stone-50">
                    <img
                      src={fig.imagePath}
                      alt={fig.title}
                      className="w-full h-28 object-contain bg-stone-900 rounded-lg"
                    />
                    <div className="text-[11px] font-bold text-stone-800 mt-1">图{fig.id}</div>
                    <div className="text-[10px] text-stone-500 truncate">{fig.variantLabel}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Confusion Pair Comparator */}
      {tab === 'confusion' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {CONFUSION_PAIRS.map((pair) => (
              <button
                key={pair.id}
                type="button"
                onClick={() => setActivePairId(pair.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                  pair.id === activePairId
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                {pair.title}
              </button>
            ))}
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div>
              <h2 className="text-lg font-bold text-stone-900">{activePair.title}</h2>
              <p className="text-xs text-stone-600 mt-1">
                <strong>为何容易混淆：</strong>
                {activePair.whyConfused}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { emo: activePair.emotionA, fig: pairFigA },
                { emo: activePair.emotionB, fig: pairFigB },
              ].map((side, i) => (
                <div key={i} className="rounded-2xl border border-stone-200 p-4 bg-stone-50 flex flex-col items-center">
                  <span className={`px-3 py-1 rounded-full border text-xs font-bold mb-3 ${EMOTION_META[side.emo].badgeClass}`}>
                    {EMOTION_META[side.emo].name} ({EMOTION_META[side.emo].english})
                  </span>
                  {side.fig && (
                    <>
                      <img
                        src={side.fig.imagePath}
                        alt={side.fig.title}
                        className="w-52 h-auto rounded-xl border border-stone-300 shadow"
                      />
                      <div className="text-xs font-medium text-stone-700 mt-2">{side.fig.title}</div>
                    </>
                  )}
                </div>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-stone-50">
                    <th className="p-3 border border-stone-200 text-left w-44">面部区域</th>
                    <th className="p-3 border border-stone-200 text-left">{EMOTION_META[activePair.emotionA].name}</th>
                    <th className="p-3 border border-stone-200 text-left">{EMOTION_META[activePair.emotionB].name}</th>
                  </tr>
                </thead>
                <tbody>
                  {(['forehead_brows', 'eyes_lids', 'lower_face'] as FacialZone[]).map((zone) => (
                    <tr key={zone}>
                      <td className="p-3 border border-stone-200 font-bold text-stone-800 bg-stone-50/50">
                        {ZONE_LABELS[zone]}
                      </td>
                      <td className="p-3 border border-stone-200 text-stone-700 leading-relaxed">
                        {activePair.zoneDifferences[zone].a}
                      </td>
                      <td className="p-3 border border-stone-200 text-stone-700 leading-relaxed">
                        {activePair.zoneDifferences[zone].b}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Full Figure Gallery */}
      {tab === 'gallery' && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (searchParams.has('fig')) setSearchParams({});
                }}
                placeholder="搜索图号或标签，如 19F / 轻蔑 / 担忧..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['all', ...BASIC_EMOTIONS, 'neutral'] as const).map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setFilterEmotion(e)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                    filterEmotion === e
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {e === 'all' ? '全部' : EMOTION_META[e].name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {filteredFigures.map((fig) => (
              <div key={fig.id} className="border border-stone-200 rounded-xl p-2 bg-stone-50 space-y-1">
                <div className="aspect-[3/4] rounded-lg overflow-hidden bg-stone-900 flex items-center justify-center">
                  <img src={fig.imagePath} alt={fig.title} loading="lazy" className="w-full h-full object-contain" />
                </div>
                <div className="flex items-center justify-between text-[11px] font-bold text-stone-900">
                  <span>图{fig.id}</span>
                  <span className="text-[10px] text-stone-400">P.{fig.bookPage}</span>
                </div>
                <div className="text-[10px] text-stone-600 line-clamp-2">{fig.variantLabel}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
