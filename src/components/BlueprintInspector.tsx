import React, { useState } from 'react';
import { Eye, Sparkles } from 'lucide-react';
import type { BlueprintCue, FacialZone } from '../types/microexpression';
import { FIGURE_BY_ID } from '../data/figures';

interface BlueprintInspectorProps {
  blueprint: BlueprintCue[];
  referenceFigureIds: string[];
  emotionName: string;
}

const ZONE_BANDS: Record<FacialZone, { top: string; height: string; label: string }> = {
  forehead_brows: { top: '12%', height: '27%', label: '① 前额与眉毛区' },
  eyes_lids: { top: '36%', height: '22%', label: '② 眼睛与眼睑区' },
  lower_face: { top: '55%', height: '38%', label: '③ 下面部（鼻/颊/唇/下巴）' },
};

export const BlueprintInspector: React.FC<BlueprintInspectorProps> = ({
  blueprint,
  referenceFigureIds,
  emotionName,
}) => {
  const [activeZone, setActiveZone] = useState<FacialZone | 'all'>('all');
  const [showFacs, setShowFacs] = useState(false);
  const [figIdx, setFigIdx] = useState(0);

  const validFigs = referenceFigureIds.map((id) => FIGURE_BY_ID[id]).filter(Boolean);
  const currentFig = validFigs[figIdx] ?? validFigs[0];

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
            <Eye className="w-4 h-4 text-amber-600" />
            <span>{emotionName} · 三区面部表情蓝图解构</span>
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            点击三大独立运动区域，在参考实验照片上高亮定位对应肌肉变化
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowFacs(!showFacs)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            showFacs
              ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
              : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{showFacs ? '隐藏 FACS AU 科学延伸' : '显示 FACS AU 科学延伸'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Photo with Zone Overlay */}
        <div className="md:col-span-5 flex flex-col items-center">
          {currentFig && (
            <div className="w-full max-w-[280px]">
              <div className="relative rounded-xl overflow-hidden border border-stone-300 portrait-frame shadow-md">
                <img
                  src={currentFig.imagePath}
                  alt={currentFig.title}
                  className="w-full h-auto block select-none"
                />
                {activeZone !== 'all' && (
                  <>
                    <div className="absolute inset-0 bg-stone-950/55 pointer-events-none transition-opacity" />
                    <div
                      className="absolute left-0 right-0 border-y-2 border-amber-400 bg-amber-300/15 pointer-events-none transition-all"
                      style={{
                        top: ZONE_BANDS[activeZone].top,
                        height: ZONE_BANDS[activeZone].height,
                      }}
                    >
                      <span className="inline-block bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-br">
                        {ZONE_BANDS[activeZone].label}
                      </span>
                    </div>
                  </>
                )}
              </div>
              <div className="mt-2.5 flex items-center justify-between text-xs text-stone-600">
                <span className="font-medium truncate">{currentFig.title}</span>
                {validFigs.length > 1 && (
                  <div className="flex gap-1 shrink-0">
                    {validFigs.map((vf, i) => (
                      <button
                        key={vf.id}
                        type="button"
                        onClick={() => setFigIdx(i)}
                        className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                          i === figIdx
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        图{vf.id}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: 3-Zone Selector & Feature Breakdown */}
        <div className="md:col-span-7 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveZone('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                activeZone === 'all'
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              全区域总览
            </button>
            {blueprint.map((cue) => (
              <button
                key={cue.zone}
                type="button"
                onClick={() => setActiveZone(cue.zone)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  activeZone === cue.zone
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-amber-50'
                }`}
              >
                {cue.zoneLabel}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {blueprint.map((cue) => {
              const highlighted = activeZone === 'all' || activeZone === cue.zone;
              return (
                <div
                  key={cue.zone}
                  onClick={() => setActiveZone(cue.zone)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    activeZone === cue.zone
                      ? 'border-amber-400 bg-amber-50/70 shadow-sm'
                      : highlighted
                        ? 'border-stone-200 bg-stone-50/50 hover:border-stone-300'
                        : 'border-stone-100 bg-stone-50/20 opacity-55'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-stone-800">{cue.zoneLabel}</span>
                    {showFacs && cue.facsAuRef && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-mono">
                        科学延伸: {cue.facsAuRef}
                      </span>
                    )}
                  </div>
                  <ul className="space-y-1 text-xs text-stone-700 leading-relaxed">
                    {cue.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-amber-600 mt-0.5">•</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
