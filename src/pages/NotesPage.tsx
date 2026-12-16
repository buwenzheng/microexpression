import React, { useState, useMemo, useEffect } from 'react';
import {
  FileText,
  FolderOutput,
  FileArchive,
  Copy,
  Download,
  Plus,
  Trash2,
  Search,
  Eye,
  Edit3,
  Check,
  Save,
} from 'lucide-react';
import { useLearning } from '../store/LearningContext';
import { CHAPTER_MODULES } from '../data/chapters';
import {
  buildObsidianVaultFiles,
  createZipBlob,
  downloadBlobFile,
  downloadTextFile,
  formatIsoDateTime,
  formatStudyNoteMarkdown,
  getNoteFileBaseName,
  normalizeTag,
  writeFilesToDirectoryHandle,
} from '../utils/obsidianExport';
import type { StudyNote } from '../types/microexpression';

export const NotesPage: React.FC = () => {
  const { state, saveNote, deleteNote, openNoteDrawer } = useLearning();
  const [search, setSearch] = useState('');
  const [filterChapter, setFilterChapter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(() => state.notes[0]?.id ?? null);
  const [viewMode, setViewMode] = useState<'edit' | 'obsidian'>('edit');

  const [includeChapterGuides, setIncludeChapterGuides] = useState(true);
  const [includeMistakesSummary, setIncludeMistakesSummary] = useState(true);
  const [exportStatus, setExportStatus] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredNotes = useMemo(() => {
    return state.notes.filter((n) => {
      if (filterChapter !== 'all' && n.chapterId !== filterChapter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [state.notes, filterChapter, search]);

  const activeNote =
    state.notes.find((n) => n.id === selectedId) ?? filteredNotes[0] ?? null;

  const [draftTitle, setDraftTitle] = useState(activeNote?.title ?? '');
  const [draftContent, setDraftContent] = useState(activeNote?.content ?? '');
  const [draftTags, setDraftTags] = useState(activeNote?.tags.join(', ') ?? '');
  const [draftChapterId, setDraftChapterId] = useState(activeNote?.chapterId ?? '');
  const [saveTip, setSaveTip] = useState(false);

  const selectNote = (note: StudyNote) => {
    setSelectedId(note.id);
    setDraftTitle(note.title);
    setDraftContent(note.content);
    setDraftTags(note.tags.join(', '));
    setDraftChapterId(note.chapterId ?? '');
  };

  useEffect(() => {
    if (activeNote) {
      setDraftTitle(activeNote.title);
      setDraftContent(activeNote.content);
      setDraftTags(activeNote.tags.join(', '));
      setDraftChapterId(activeNote.chapterId ?? '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeNote?.id]);

  const createEmptyNote = () => {
    const now = Date.now();
    const newNote: StudyNote = {
      id: `note-${now}-${Math.random().toString(36).slice(2, 6)}`,
      title: `微表情学习笔记 ${state.notes.length + 1}`,
      content: '',
      tags: ['学习随记'],
      createdAt: now,
      updatedAt: now,
    };
    saveNote(newNote);
    selectNote(newNote);
    setViewMode('edit');
  };

  const handleSaveActive = () => {
    if (!activeNote) return;
    const updated: StudyNote = {
      ...activeNote,
      title: draftTitle.trim() || '未命名笔记',
      content: draftContent,
      tags: draftTags
        .split(/[,，\s]+/)
        .map(normalizeTag)
        .filter(Boolean),
      chapterId: draftChapterId || undefined,
      updatedAt: Date.now(),
    };
    saveNote(updated);
    setSaveTip(true);
    window.setTimeout(() => setSaveTip(false), 1600);
  };

  const currentMergedNote: StudyNote | null = activeNote
    ? {
        ...activeNote,
        title: draftTitle.trim() || activeNote.title,
        content: draftContent,
        tags: draftTags
          .split(/[,，\s]+/)
          .map(normalizeTag)
          .filter(Boolean),
        chapterId: draftChapterId || undefined,
      }
    : null;

  const handleExportZip = () => {
    const files = buildObsidianVaultFiles(state, {
      includeChapterGuides,
      includeMistakesSummary,
      rootFolderName: '微表情解析-Obsidian笔记库',
    });
    const zipBlob = createZipBlob(files);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlobFile(`microexpression-obsidian-vault-${stamp}.zip`, zipBlob);
    setExportStatus(`已生成并下载 ZIP 笔记库（共 ${files.length} 个 Markdown 文件，解压放入 Obsidian Vault 即可使用）。`);
  };

  const handleWriteToObsidianFolder = async () => {
    if (!('showDirectoryPicker' in window)) {
      setExportStatus('当前浏览器不支持直接写入本地目录，请使用左侧“导出 Obsidian ZIP 包”。');
      return;
    }
    try {
      const picker = window.showDirectoryPicker as (options?: {
        mode?: 'read' | 'readwrite';
      }) => Promise<FileSystemDirectoryHandle>;
      const dirHandle = await picker({ mode: 'readwrite' });
      const files = buildObsidianVaultFiles(state, {
        includeChapterGuides,
        includeMistakesSummary,
        rootFolderName: '微表情解析笔记',
      });
      const count = await writeFilesToDirectoryHandle(dirHandle, files);
      setExportStatus(`已直接向所选 Obsidian 目录写入 ${count} 个 Markdown 文件（位于「微表情解析笔记/」子目录）。`);
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setExportStatus('写入目录失败或权限未授予，建议改用“导出 Obsidian ZIP 包”。');
      }
    }
  };

  const handleCopySingle = async (note: StudyNote) => {
    const md = formatStudyNoteMarkdown(note);
    try {
      await navigator.clipboard.writeText(md);
      setCopiedId(note.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      downloadTextFile(`${getNoteFileBaseName(note)}.md`, md);
    }
  };

  const previewFilesCount = buildObsidianVaultFiles(state, {
    includeChapterGuides,
    includeMistakesSummary,
  }).length;

  return (
    <div className="space-y-6">
      {/* Top Export Hub */}
      <section className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-600" />
              <span>Obsidian 笔记中心与一键迁移导出</span>
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              所有随手笔记自动生成 YAML Frontmatter、`[[双向链接]]`、Obsidian Callout 与 MOC 总览地图，支持直接写入本地 Vault 或打包 ZIP 迁移
            </p>
          </div>

          <button
            type="button"
            onClick={createEmptyNote}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shrink-0 self-start"
          >
            <Plus className="w-4 h-4" />
            <span>新建一篇笔记</span>
          </button>
        </div>

        {/* Vault Export Bar */}
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-stone-800">
              整库迁移配置（本次共导出 {previewFilesCount} 个 .md 文件，含 [[00-微表情解析学习MOC]]）
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-stone-700">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeChapterGuides}
                  onChange={(e) => setIncludeChapterGuides(e.target.checked)}
                  className="accent-amber-600"
                />
                <span>附带原书 11 章体系知识卡片与三区蓝图</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeMistakesSummary}
                  onChange={(e) => setIncludeMistakesSummary(e.target.checked)}
                  className="accent-amber-600"
                />
                <span>附带快闪错题复盘清单</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleWriteToObsidianFolder}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold"
            >
              <FolderOutput className="w-4 h-4 text-amber-400" />
              <span>直接写入本地 Obsidian 仓库</span>
            </button>
            <button
              type="button"
              onClick={handleExportZip}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 text-xs font-bold"
            >
              <FileArchive className="w-4 h-4 text-amber-600" />
              <span>打包下载 Obsidian Vault (.zip)</span>
            </button>
          </div>
        </div>

        {exportStatus && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
            {exportStatus}
          </div>
        )}
      </section>

      {/* Master-Detail Note Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: List & Filters */}
        <div className="lg:col-span-4 bg-white border border-stone-200 rounded-2xl p-4 shadow-sm space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索笔记标题、正文或标签..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <select
            value={filterChapter}
            onChange={(e) => setFilterChapter(e.target.value)}
            className="w-full px-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50"
          >
            <option value="all">全部章节与随记 ({state.notes.length})</option>
            {CHAPTER_MODULES.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.chapterLabel} · {ch.title}
              </option>
            ))}
          </select>

          {filteredNotes.length === 0 ? (
            <div className="py-10 text-center text-xs text-stone-400 space-y-2">
              <p>还没有匹配的笔记。</p>
              <button
                type="button"
                onClick={() => openNoteDrawer()}
                className="text-amber-700 font-medium hover:underline"
              >
                用随手笔记抽屉记第一笔 →
              </button>
            </div>
          ) : (
            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {filteredNotes.map((n) => {
                const isSelected = activeNote?.id === n.id;
                const ch = n.chapterId ? CHAPTER_MODULES.find((c) => c.id === n.chapterId) : null;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => selectNote(n)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-amber-400 bg-amber-50/70 shadow-sm'
                        : 'border-stone-200 bg-stone-50/40 hover:bg-stone-50'
                    }`}
                  >
                    <div className="font-bold text-xs text-stone-900 truncate">{n.title}</div>
                    <div className="text-[11px] text-stone-500 mt-1 line-clamp-2">
                      {n.content.trim() || '（空白笔记）'}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 mt-2 text-[10px] text-stone-400">
                      <span>{ch ? ch.chapterLabel : '综合随记'}</span>
                      <span>{formatIsoDateTime(n.updatedAt)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Editor / Obsidian Markdown Preview */}
        <div className="lg:col-span-8 bg-white border border-stone-200 rounded-2xl p-5 shadow-sm">
          {!activeNote || !currentMergedNote ? (
            <div className="py-16 text-center text-xs text-stone-400 space-y-3">
              <p>选择左侧笔记进行编辑预览，或随时按 Alt+N 记录新的学习心得。</p>
              <button
                type="button"
                onClick={createEmptyNote}
                className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold"
              >
                新建学习笔记
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
                <div className="inline-flex rounded-xl bg-stone-100 p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setViewMode('edit')}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-medium ${
                      viewMode === 'edit' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>编辑笔记</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('obsidian')}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-medium ${
                      viewMode === 'obsidian' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Obsidian Markdown 预览</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveActive}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-bold"
                  >
                    {saveTip ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
                    <span>{saveTip ? '已保存' : '保存'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopySingle(currentMergedNote)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-50"
                  >
                    {copiedId === activeNote.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>复制 MD</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTextFile(
                        `${getNoteFileBaseName(currentMergedNote)}.md`,
                        formatStudyNoteMarkdown(currentMergedNote),
                      )
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>导出 .md</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`确定删除笔记「${activeNote.title}」吗？`)) {
                        deleteNote(activeNote.id);
                        setSelectedId(null);
                      }
                    }}
                    className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50"
                    title="删除笔记"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {viewMode === 'edit' ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="w-full px-3.5 py-2 text-base font-bold rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={draftTags}
                      onChange={(e) => setDraftTags(e.target.value)}
                      placeholder="标签（逗号分隔）"
                      className="px-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50"
                    />
                    <select
                      value={draftChapterId}
                      onChange={(e) => setDraftChapterId(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50"
                    >
                      <option value="">不限定章节 / 综合随记</option>
                      {CHAPTER_MODULES.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          {ch.chapterLabel} · {ch.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={14}
                    value={draftContent}
                    onChange={(e) => setDraftContent(e.target.value)}
                    placeholder="输入 Markdown 正文..."
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono leading-relaxed rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              ) : (
                <pre className="p-4 rounded-xl bg-stone-900 text-stone-100 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap">
                  {formatStudyNoteMarkdown(currentMergedNote)}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
