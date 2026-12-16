import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  X,
  StickyNote,
  Plus,
  Save,
  Copy,
  Download,
  Check,
  ArrowUpRight,
  Tag,
} from 'lucide-react';
import { useLearning } from '../store/LearningContext';
import { CHAPTER_MODULES } from '../data/chapters';
import { EMOTION_META } from '../data/emotions';
import {
  downloadTextFile,
  formatStudyNoteMarkdown,
  getNoteFileBaseName,
  normalizeTag,
} from '../utils/obsidianExport';
import type { StudyNote } from '../types/microexpression';

export const QuickNoteDrawer: React.FC = () => {
  const {
    state,
    saveNote,
    noteDrawerOpen,
    notePrefill,
    openNoteDrawer,
    closeNoteDrawer,
  } = useLearning();
  const location = useLocation();
  const navigate = useNavigate();

  // Derive current route context
  const routeContext = useMemo(() => {
    const match = location.pathname.match(/^\/learn\/(ch\d+)/);
    if (match) {
      const ch = CHAPTER_MODULES.find((c) => c.id === match[1]);
      if (ch) {
        const emo = ch.emotionId ? EMOTION_META[ch.emotionId].name : undefined;
        return {
          chapterId: ch.id,
          contextLabel: `${ch.chapterLabel} · ${ch.title}`,
          defaultTitle: `${ch.chapterLabel}学习随记`,
          defaultTags: emo ? [emo, ch.chapterLabel] : [ch.chapterLabel],
        };
      }
    }
    if (location.pathname.startsWith('/trainer')) {
      return {
        chapterId: undefined,
        contextLabel: '微表情快闪与识谎实训',
        defaultTitle: '快闪与识谎复盘笔记',
        defaultTags: ['快闪实训', '错题反思'],
      };
    }
    if (location.pathname.startsWith('/puzzle')) {
      return {
        chapterId: undefined,
        contextLabel: '附录4 表情拼图实验',
        defaultTitle: '表情拼图实验笔记',
        defaultTags: ['表情拼图', '肌肉协同'],
      };
    }
    if (location.pathname.startsWith('/matrix')) {
      return {
        chapterId: undefined,
        contextLabel: '混合情绪图谱与对照',
        defaultTitle: '混合与易混淆情绪笔记',
        defaultTags: ['混合情绪', '易混淆对比'],
      };
    }
    if (location.pathname.startsWith('/self-check')) {
      return {
        chapterId: undefined,
        contextLabel: '表情自检工作台',
        defaultTitle: '表情自检观察笔记',
        defaultTags: ['表情自检'],
      };
    }
    return {
      chapterId: undefined,
      contextLabel: '全书学习随记',
      defaultTitle: '微表情学习随记',
      defaultTags: ['学习随记'],
    };
  }, [location.pathname]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [chapterId, setChapterId] = useState<string | undefined>(undefined);
  const [figureIds, setFigureIds] = useState<string[]>([]);
  const [contextLabel, setContextLabel] = useState<string | undefined>(undefined);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  // Global Alt+N shortcut to toggle QuickNoteDrawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'n' || e.key === 'N')) {
        e.preventDefault();
        if (noteDrawerOpen) closeNoteDrawer();
        else openNoteDrawer();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [noteDrawerOpen, openNoteDrawer, closeNoteDrawer]);

  const initFreshDraft = () => {
    setEditingId(null);
    setTitle(routeContext.defaultTitle);
    setContent('');
    setTagsInput(routeContext.defaultTags.join(', '));
    setChapterId(routeContext.chapterId);
    setFigureIds([]);
    setContextLabel(routeContext.contextLabel);
  };

  useEffect(() => {
    if (!noteDrawerOpen) return;

    if (notePrefill?.noteId) {
      const existing = state.notes.find((n) => n.id === notePrefill.noteId);
      if (existing) {
        setEditingId(existing.id);
        setTitle(existing.title);
        setContent(existing.content);
        setTagsInput(existing.tags.join(', '));
        setChapterId(existing.chapterId);
        setFigureIds(existing.figureIds ?? []);
        setContextLabel(existing.contextLabel);
        return;
      }
    }

    if (notePrefill?.appendMode && notePrefill.content) {
      const targetChapterId = notePrefill.chapterId ?? routeContext.chapterId;
      const existingForContext = targetChapterId
        ? state.notes.find((n) => n.chapterId === targetChapterId)
        : undefined;

      if (existingForContext) {
        setEditingId(existingForContext.id);
        setTitle(existingForContext.title);
        setContent(
          existingForContext.content.trim()
            ? `${existingForContext.content.trim()}\n\n${notePrefill.content}`
            : notePrefill.content,
        );
        const mergedTags = Array.from(
          new Set([...existingForContext.tags, ...(notePrefill.tags ?? [])]),
        );
        setTagsInput(mergedTags.join(', '));
        setChapterId(existingForContext.chapterId);
        setFigureIds(
          Array.from(
            new Set([...(existingForContext.figureIds ?? []), ...(notePrefill.figureIds ?? [])]),
          ),
        );
        setContextLabel(existingForContext.contextLabel ?? notePrefill.contextLabel);
      } else {
        setEditingId(null);
        setTitle(notePrefill.title ?? routeContext.defaultTitle);
        setContent(notePrefill.content);
        setTagsInput((notePrefill.tags ?? routeContext.defaultTags).join(', '));
        setChapterId(targetChapterId);
        setFigureIds(notePrefill.figureIds ?? []);
        setContextLabel(notePrefill.contextLabel ?? routeContext.contextLabel);
      }
      return;
    }

    if (notePrefill) {
      setEditingId(null);
      setTitle(notePrefill.title ?? routeContext.defaultTitle);
      setContent(notePrefill.content ?? '');
      setTagsInput((notePrefill.tags ?? routeContext.defaultTags).join(', '));
      setChapterId(notePrefill.chapterId ?? routeContext.chapterId);
      setFigureIds(notePrefill.figureIds ?? []);
      setContextLabel(notePrefill.contextLabel ?? routeContext.contextLabel);
      return;
    }

    // Default open: load most recent note for current chapter if available, else new draft
    if (routeContext.chapterId) {
      const latest = state.notes.find((n) => n.chapterId === routeContext.chapterId);
      if (latest) {
        setEditingId(latest.id);
        setTitle(latest.title);
        setContent(latest.content);
        setTagsInput(latest.tags.join(', '));
        setChapterId(latest.chapterId);
        setFigureIds(latest.figureIds ?? []);
        setContextLabel(latest.contextLabel);
        return;
      }
    }
    initFreshDraft();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteDrawerOpen, notePrefill]);

  if (!noteDrawerOpen) return null;

  const parsedTags = tagsInput
    .split(/[,，\s]+/)
    .map(normalizeTag)
    .filter(Boolean);

  const buildCurrentNoteObject = (): StudyNote => {
    const now = Date.now();
    const existing = editingId ? state.notes.find((n) => n.id === editingId) : undefined;
    return {
      id: existing?.id ?? `note-${now}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim() || routeContext.defaultTitle,
      content,
      tags: parsedTags,
      chapterId,
      figureIds: figureIds.length > 0 ? figureIds : undefined,
      contextLabel: contextLabel ?? routeContext.contextLabel,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
  };

  const handleSave = () => {
    const noteObj = buildCurrentNoteObject();
    saveNote(noteObj);
    setEditingId(noteObj.id);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleCopyObsidianMd = async () => {
    const noteObj = buildCurrentNoteObject();
    saveNote(noteObj);
    setEditingId(noteObj.id);
    const md = formatStudyNoteMarkdown(noteObj);
    try {
      await navigator.clipboard.writeText(md);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 1800);
    } catch {
      downloadTextFile(`${getNoteFileBaseName(noteObj)}.md`, md);
    }
  };

  const handleDownloadMd = () => {
    const noteObj = buildCurrentNoteObject();
    saveNote(noteObj);
    setEditingId(noteObj.id);
    const md = formatStudyNoteMarkdown(noteObj);
    downloadTextFile(`${getNoteFileBaseName(noteObj)}.md`, md);
  };

  const insertSnippet = (snippet: string) => {
    setContent((prev) => (prev.trim() ? `${prev.trimEnd()}\n\n${snippet}` : snippet));
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/35 backdrop-blur-[1px]" onClick={closeNoteDrawer} />
      <aside
        aria-label="Obsidian 随手笔记抽屉"
        className="relative w-full max-w-lg bg-white h-full shadow-2xl border-l border-stone-200 flex flex-col z-10"
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between gap-3 bg-stone-50">
          <div className="flex items-center gap-2 min-w-0">
            <StickyNote className="w-4 h-4 text-amber-600 shrink-0" />
            <div className="min-w-0">
              <div className="font-bold text-sm text-stone-900 truncate">随手笔记 · Obsidian 就绪</div>
              <div className="text-[11px] text-stone-500 truncate">
                当前位置：{contextLabel ?? routeContext.contextLabel} · Alt+N 随时唤起
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={initFreshDraft}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 text-xs font-medium text-stone-700"
              title="新建一篇笔记"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新建</span>
            </button>
            <button
              type="button"
              onClick={closeNoteDrawer}
              className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-200"
              aria-label="关闭笔记抽屉"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Existing Notes Switcher (if any) */}
        {state.notes.length > 0 && (
          <div className="px-5 py-2 border-b border-stone-100 flex items-center gap-1.5 overflow-x-auto bg-white">
            <span className="text-[11px] text-stone-400 shrink-0">最近笔记：</span>
            {state.notes.slice(0, 6).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  setEditingId(n.id);
                  setTitle(n.title);
                  setContent(n.content);
                  setTagsInput(n.tags.join(', '));
                  setChapterId(n.chapterId);
                  setFigureIds(n.figureIds ?? []);
                  setContextLabel(n.contextLabel);
                }}
                className={`px-2 py-0.5 rounded-md text-[11px] whitespace-nowrap border transition-colors ${
                  editingId === n.id
                    ? 'bg-amber-100 border-amber-300 text-amber-900 font-bold'
                    : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                }`}
              >
                {n.title}
              </button>
            ))}
          </div>
        )}

        {/* Editor Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          <div>
            <label className="block text-[11px] font-bold text-stone-500 mb-1">笔记标题（将作为 Obsidian 文件名与 H1）</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="输入笔记标题..."
              className="w-full px-3 py-2 text-sm font-bold rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-stone-500 mb-1 flex items-center gap-1">
                <Tag className="w-3 h-3" />
                <span>Obsidian 标签（逗号/空格分隔）</span>
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="例如：恐惧, 易混淆, 重点"
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-500 mb-1">关联原书章节</label>
              <select
                value={chapterId ?? ''}
                onChange={(e) => setChapterId(e.target.value || undefined)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50"
              >
                <option value="">不限定章节 / 综合随记</option>
                {CHAPTER_MODULES.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.chapterLabel} · {ch.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Obsidian Snippet Toolbar */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => insertSnippet('> [!tip] 观察重点\n> ')}
              className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-medium text-stone-700"
            >
              + [!tip] 重点
            </button>
            <button
              type="button"
              onClick={() => insertSnippet('> [!warning] 易混淆对比\n> ')}
              className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-medium text-stone-700"
            >
              + [!warning] 易混淆
            </button>
            <button
              type="button"
              onClick={() =>
                insertSnippet(
                  '### 三区面部观察笔记\n- **① 前额与眉毛**：\n- **② 眼睛与眼睑**：\n- **③ 下面部**：',
                )
              }
              className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-medium text-stone-700"
            >
              + 三区模板
            </button>
            <button
              type="button"
              onClick={() => insertSnippet('[[00-微表情解析学习MOC]]')}
              className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-medium text-stone-700"
            >
              + [[双链]]
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-stone-500 mb-1">
              Markdown 正文（支持 Obsidian Callout 与 [[双向链接]]）
            </label>
            <textarea
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="随时记录观察心得、三区细节、错题反思或个人案例..."
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono leading-relaxed rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-stone-200 bg-stone-50 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold"
            >
              {savedNotice ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
              <span>{savedNotice ? '已保存' : '保存笔记'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyObsidianMd}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-xs font-medium text-stone-700"
            >
              {copiedNotice ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedNotice ? '已复制 MD' : '复制 Obsidian MD'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadMd}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-xs font-medium text-stone-700"
            >
              <Download className="w-3.5 h-3.5" />
              <span>下载 .md</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              closeNoteDrawer();
              navigate('/notes');
            }}
            className="w-full text-center py-1.5 text-xs font-medium text-amber-700 hover:underline inline-flex items-center justify-center gap-1"
          >
            <span>打开 Obsidian 笔记中心（批量打包导出 / 直写本地 Vault）</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>
    </div>
  );
};
