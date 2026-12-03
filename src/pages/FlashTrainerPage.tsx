import React, { useState, useMemo } from 'react';
import { Zap, ShieldAlert, Layers, RefreshCw } from 'lucide-react';
import {
  ALL_FLASH_ITEMS,
  APPENDIX_2_CARDS,
  FLASH_LIST_1,
  FLASH_LIST_2,
  FLASH_LIST_3,
  FLASH_LIST_META,
} from '../data/exercises';
import { FlashStimulusEngine } from '../components/FlashStimulusEngine';
import { useLearning } from '../store/LearningContext';
import { summarizeAttempts } from '../store/learningStore';

type DeckKey = 'appendix2' | 'list1' | 'list2' | 'list3' | 'mistakes' | 'all';

export const FlashTrainerPage: React.FC = () => {
  const [deck, setDeck] = useState<DeckKey>('appendix2');
  const { state } = useLearning();
  const summary = useMemo(() => summarizeAttempts(state.attempts), [state.attempts]);

  const mistakeItems = useMemo(
    () => ALL_FLASH_ITEMS.filter((it) => summary.wrongItemIds.includes(it.id)),
    [summary.wrongItemIds],
  );

  const activeItems = useMemo(() => {
    switch (deck) {
      case 'list1':
        return FLASH_LIST_1;
      case 'list2':
        return FLASH_LIST_2;
      case 'list3':
        return FLASH_LIST_3;
      case 'appendix2':
        return APPENDIX_2_CARDS;
      case 'mistakes':
        return mistakeItems.length > 0 ? mistakeItems : APPENDIX_2_CARDS.slice(0, 10);
      case 'all':
        return ALL_FLASH_ITEMS;
    }
  }, [deck, mistakeItems]);

  const deckMeta = {
    appendix2: {
      title: FLASH_LIST_META.appendix2.title,
      subtitle: FLASH_LIST_META.appendix2.subtitle,
      defaultMs: 200,
    },
    list1: {
      title: FLASH_LIST_META.list1.title,
      subtitle: FLASH_LIST_META.list1.subtitle,
      defaultMs: 500,
    },
    list2: {
      title: FLASH_LIST_META.list2.title,
      subtitle: FLASH_LIST_META.list2.subtitle,
      defaultMs: 200,
    },
    list3: {
      title: FLASH_LIST_META.list3.title,
      subtitle: FLASH_LIST_META.list3.subtitle,
      defaultMs: 200,
    },
    mistakes: {
      title: `错题专项强化队列 (${mistakeItems.length} 题)`,
      subtitle:
        mistakeItems.length > 0
          ? '依据《识谎入门练习》步骤 10/11 自动聚集当前错题，针对性重刷对比'
          : '暂无待复习错题！已为你加载前 10 张基础练习卡热身',
      defaultMs: 200,
    },
    all: {
      title: `全书混编极限挑战 (${ALL_FLASH_ITEMS.length} 题)`,
      subtitle: '打乱第 4/6/8 章清单与附录 2 全部面孔的综合检验',
      defaultMs: 200,
    },
  }[deck];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              <span>微表情快闪与《识谎入门练习》实训中心</span>
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              采用 METT 毫秒闪现范式与《附录 3》双阶段评判流程（一眨眼判断 → 二次判断 → 逐题对比解析）
            </p>
          </div>
          <div className="text-xs bg-stone-100 rounded-xl px-3.5 py-2 text-stone-700">
            累计作答 <strong>{summary.total}</strong> 次 · 一眨眼准确率{' '}
            <strong className="text-emerald-700">{summary.firstRate}%</strong>
          </div>
        </div>

        {/* Deck Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => setDeck('appendix2')}
            className={`p-3 rounded-xl border text-left transition-all ${
              deck === 'appendix2'
                ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200'
                : 'border-stone-200 hover:bg-stone-50'
            }`}
          >
            <div className="font-bold text-xs text-stone-900 flex items-center justify-between">
              <span>识谎入门练习 · 附录 2</span>
              <span className="text-amber-700">54 题</span>
            </div>
            <div className="text-[11px] text-stone-500 mt-1">全新多人物面部 + 原书逐题解析与比对图</div>
          </button>

          {(['list1', 'list2', 'list3'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setDeck(k)}
              className={`p-3 rounded-xl border text-left transition-all ${
                deck === k
                  ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200'
                  : 'border-stone-200 hover:bg-stone-50'
              }`}
            >
              <div className="font-bold text-xs text-stone-900 flex items-center justify-between">
                <span>{FLASH_LIST_META[k].title}</span>
                <span className="text-stone-600">{FLASH_LIST_META[k].count} 题</span>
              </div>
              <div className="text-[11px] text-stone-500 mt-1">{FLASH_LIST_META[k].bookRef}</div>
            </button>
          ))}

          <button
            type="button"
            onClick={() => setDeck('mistakes')}
            className={`p-3 rounded-xl border text-left transition-all ${
              deck === 'mistakes'
                ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-200'
                : 'border-stone-200 hover:bg-stone-50'
            }`}
          >
            <div className="font-bold text-xs text-stone-900 flex items-center justify-between">
              <span className="inline-flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5 text-rose-600" />
                <span>错题重练队列</span>
              </span>
              <span className="text-rose-700">{mistakeItems.length} 题</span>
            </div>
            <div className="text-[11px] text-stone-500 mt-1">自动追踪一眨眼/二次判断失误题</div>
          </button>

          <button
            type="button"
            onClick={() => setDeck('all')}
            className={`p-3 rounded-xl border text-left transition-all ${
              deck === 'all'
                ? 'border-stone-900 bg-stone-900 text-white'
                : 'border-stone-200 hover:bg-stone-50'
            }`}
          >
            <div className="font-bold text-xs flex items-center justify-between">
              <span className="inline-flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" />
                <span>全书全库混编</span>
              </span>
              <span>{ALL_FLASH_ITEMS.length} 题</span>
            </div>
            <div className={`text-[11px] mt-1 ${deck === 'all' ? 'text-stone-300' : 'text-stone-500'}`}>
              整合全部 113 张快闪卡片
            </div>
          </button>
        </div>

        <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-600 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>艾克曼练习建议（P.201）：</strong>第一次练习答错一半以上完全正常！想真正掌握需要看 3–10 遍，
            但每次不要连续刷超过 2–3 遍，需留出遗忘间隔才能训练“识别蓝图”而非“死记照片”。
          </span>
        </div>
      </div>

      <FlashStimulusEngine
        key={deck}
        items={activeItems}
        title={deckMeta.title}
        subtitle={deckMeta.subtitle}
        defaultExposureMs={deckMeta.defaultMs}
      />
    </div>
  );
};
