import React, { useRef, useState } from 'react';
import { BarChart3, Download, Upload, Trash2 } from 'lucide-react';
import { useLearning } from '../store/LearningContext';
import { buildConfusionMatrix, summarizeAttempts } from '../store/learningStore';
import { ALL_EMOTIONS_FOR_QUIZ, EMOTION_META } from '../data/emotions';
import { ALL_FLASH_ITEMS } from '../data/exercises';
import { Link } from 'react-router-dom';

export const AnalyticsPage: React.FC = () => {
  const { state, resetAll, importStateJson } = useLearning();
  const [importMsg, setImportMsg] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const stats = summarizeAttempts(state.attempts);
  const matrix = buildConfusionMatrix(state.attempts);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `microexpression-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const ok = importStateJson(reader.result);
        setImportMsg(ok ? '学习档案导入成功！' : '文件格式有误，导入失败。');
      }
    };
    reader.readAsText(file);
  };

  const wrongItems = ALL_FLASH_ITEMS.filter((it) => stats.wrongItemIds.includes(it.id));

  return (
    <div className="space-y-6">
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-600" />
            <span>混淆矩阵诊断与本地学习档案</span>
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            诊断你在“一眨眼判断”中最容易将哪种情绪混淆，并支持学习记录本地导出备份
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出 JSON 备份</span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>导入恢复</span>
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
          <button
            type="button"
            onClick={() => {
              if (window.confirm('确定清空本地所有学习进度与练习记录吗？')) {
                resetAll();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>重置数据</span>
          </button>
        </div>
      </div>

      {importMsg && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">{importMsg}</div>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs text-stone-500">累计快闪作答</div>
          <div className="text-2xl font-bold text-stone-900 mt-1">{stats.total}</div>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs text-stone-500">一眨眼（第一直觉）准确率</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">
            {stats.total ? `${stats.firstRate}%` : '--'}
          </div>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs text-stone-500">二次判断（常驻复查）准确率</div>
          <div className="text-2xl font-bold text-sky-700 mt-1">
            {stats.secondTotal ? `${stats.secondRate}%` : '--'}
          </div>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs text-stone-500">当前待巩固错题</div>
          <div className="text-2xl font-bold text-rose-600 mt-1">{wrongItems.length}</div>
        </div>
      </div>

      {/* Confusion Matrix */}
      <section className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm overflow-x-auto">
        <h2 className="text-sm font-bold text-stone-900 mb-1">一眨眼判断混淆矩阵（行：标准答案 · 列：你的作答）</h2>
        <p className="text-xs text-stone-500 mb-4">对角线绿色代表命中，非对角线红色高亮表示高频混淆方向（例如把恐惧看成惊讶）</p>
        <table className="w-full text-xs border-collapse min-w-[560px]">
          <thead>
            <tr>
              <th className="p-2 border border-stone-200 bg-stone-50 text-left">标准 \ 你的判断</th>
              {ALL_EMOTIONS_FOR_QUIZ.map((col) => (
                <th key={col} className="p-2 border border-stone-200 bg-stone-50 font-bold text-stone-700">
                  {EMOTION_META[col].name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ALL_EMOTIONS_FOR_QUIZ.map((row) => (
              <tr key={row}>
                <th className="p-2 border border-stone-200 bg-stone-50 text-left font-bold text-stone-800">
                  {EMOTION_META[row].name}
                </th>
                {ALL_EMOTIONS_FOR_QUIZ.map((col) => {
                  const val = matrix[row][col];
                  const isDiag = row === col;
                  let cellCls = 'text-stone-300';
                  if (val > 0) {
                    cellCls = isDiag
                      ? 'bg-emerald-100 text-emerald-900 font-bold'
                      : 'bg-rose-100 text-rose-900 font-bold';
                  }
                  return (
                    <td key={col} className={`p-2 border border-stone-200 text-center ${cellCls}`}>
                      {val}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Wrong Queue */}
      <section className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-stone-900">错题快速回溯（{wrongItems.length} 题）</h2>
          <Link to="/trainer" className="text-xs font-medium text-amber-700 hover:underline">
            前往快闪中心重练 →
          </Link>
        </div>
        {wrongItems.length === 0 ? (
          <div className="py-8 text-center text-xs text-stone-400">
            目前没有错题记录。完成微表情快闪练习后，失误题目会自动聚集于此。
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {wrongItems.map((it) => (
              <div key={it.id} className="border border-stone-200 rounded-xl p-3 flex gap-3 bg-stone-50">
                <img
                  src={it.imagePath}
                  alt={it.answerText}
                  className="w-16 h-20 object-contain bg-stone-900 rounded shrink-0"
                />
                <div className="text-xs space-y-1">
                  <div className="font-bold text-stone-900">
                    {it.cardNumber ? `照片 ${it.cardNumber}` : `图 ${it.figureId}`} · {it.answerText}
                  </div>
                  <p className="text-[11px] text-stone-600 line-clamp-3">
                    {it.explanation ?? '请回到对应基础情绪章节复习三区蓝图。'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
