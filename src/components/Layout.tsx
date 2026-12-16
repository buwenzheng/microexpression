import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Zap,
  Grid3X3,
  Puzzle,
  Camera,
  BarChart3,
  StickyNote,
  Menu,
  X,
  CheckCircle2,
  Search,
  AlertTriangle,
} from 'lucide-react';
import { CHAPTER_MODULES } from '../data/chapters';
import { useLearning } from '../store/LearningContext';
import { BOOK_FIGURES } from '../data/figures';
import { QuickNoteDrawer } from './QuickNoteDrawer';

const NAV_ITEMS = [
  { to: '/', label: '学习总览', icon: Compass },
  { to: '/learn/ch0', label: '章节体系', icon: BookOpen },
  { to: '/trainer', label: '快闪与识谎实训', icon: Zap },
  { to: '/matrix', label: '混合矩阵与图库', icon: Grid3X3 },
  { to: '/puzzle', label: '附录4 表情拼图', icon: Puzzle },
  { to: '/self-check', label: '表情自检工作台', icon: Camera },
  { to: '/notes', label: 'Obsidian 笔记', icon: StickyNote },
  { to: '/analytics', label: '混淆诊断与档案', icon: BarChart3 },
];

export const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { state, openNoteDrawer, storageError, clearStorageError, storageBackend } = useLearning();
  const navigate = useNavigate();

  const matchingFigures = searchQuery.trim()
    ? BOOK_FIGURES.filter(
        (f) =>
          f.id.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          f.title.includes(searchQuery.trim()) ||
          f.variantLabel.includes(searchQuery.trim()),
      ).slice(0, 6)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg text-stone-600 hover:bg-stone-100"
              aria-label="切换导航菜单"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <NavLink to="/" className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-amber-500 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                微
              </span>
              <div className="leading-tight">
                <div className="font-bold text-stone-900 text-sm sm:text-base">
                  微表情解析 · Unmasking the Face
                </div>
                <div className="hidden sm:block text-[11px] text-stone-500">
                  保罗·艾克曼 / 华莱士·弗里森 · 系统学习与实训平台
                </div>
              </div>
            </NavLink>
          </div>

          {/* Quick Figure Search */}
          <div className="relative flex-1 max-w-xs hidden md:block">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="检索图号或关键词，如 19F / 轻蔑..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            {matchingFigures.length > 0 && (
              <div className="absolute right-0 left-0 mt-1 bg-white border border-stone-200 rounded-xl shadow-lg py-1 z-50">
                {matchingFigures.map((fig) => (
                  <button
                    key={fig.id}
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      navigate(`/matrix?fig=${fig.id}`);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs hover:bg-amber-50 flex items-center justify-between gap-2"
                  >
                    <span className="font-medium text-stone-800 truncate">{fig.title}</span>
                    <span className="text-[11px] text-stone-400 shrink-0">P.{fig.bookPage}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-xs">
            <button
              type="button"
              onClick={() => openNoteDrawer()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-bold transition-colors"
              title="随时做笔记 (Alt+N)"
            >
              <StickyNote className="w-3.5 h-3.5 text-amber-600" />
              <span>随手笔记</span>
              {state.notes.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px]">
                  {state.notes.length}
                </span>
              )}
            </button>
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                章节进度 {state.completedChapters.length}/{CHAPTER_MODULES.length}
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Primary Tabs */}
        <nav className="hidden lg:block border-t border-stone-100 bg-white">
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                      isActive
                        ? 'border-amber-500 text-amber-700 bg-amber-50/50'
                        : 'border-transparent text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full overflow-y-auto p-4 shadow-xl">
            <div className="font-bold text-stone-800 mb-3 text-sm">功能导航</div>
            <div className="space-y-1 mb-5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${
                        isActive ? 'bg-amber-50 text-amber-700' : 'text-stone-700 hover:bg-stone-100'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
            <div className="font-bold text-stone-800 mb-2 text-xs uppercase tracking-wider">
              全书章节直达
            </div>
            <div className="space-y-1">
              {CHAPTER_MODULES.map((ch) => {
                const done = state.completedChapters.includes(ch.id);
                return (
                  <NavLink
                    key={ch.id}
                    to={`/learn/${ch.id}`}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-1.5 rounded-lg text-xs ${
                        isActive ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'
                      }`
                    }
                  >
                    <span className="truncate">
                      {ch.chapterLabel} · {ch.title}
                    </span>
                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {storageError && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 flex items-start justify-between gap-3 text-xs shadow-sm"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold">本地存储写入异常，请注意备份数据</div>
                <p>{storageError}</p>
                <div className="flex flex-wrap gap-3 pt-0.5">
                  <NavLink to="/notes" className="font-bold text-rose-700 underline">
                    前往 Obsidian 笔记中心导出
                  </NavLink>
                  <NavLink to="/analytics" className="font-bold text-rose-700 underline">
                    前往档案页管理存储与 JSON 备份
                  </NavLink>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={clearStorageError}
              className="p-1 rounded-lg text-rose-500 hover:bg-rose-100 shrink-0"
              aria-label="关闭存储警告"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <Outlet />
      </main>

      <QuickNoteDrawer />

      <footer className="border-t border-stone-200 bg-white py-5 text-center text-xs text-stone-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            内容体系整理自《微表情解析（Unmasking the Face）》· Paul Ekman &amp; Wallace V. Friesen
          </span>
          <span>
            纯前端静态训练平台 · 数据仅保存于本地浏览器（
            {storageBackend === 'indexeddb' ? 'IndexedDB 大容量模式' : 'localStorage 回退模式'}
            ） · 仅供个人学习研究
          </span>
        </div>
      </footer>
    </div>
  );
};
