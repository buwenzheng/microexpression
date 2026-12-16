import type {
  ChapterModule,
  LearningProgressState,
  StudyNote,
} from '../types/microexpression';
import { CHAPTER_MODULES } from '../data/chapters';
import { EMOTION_META } from '../data/emotions';
import { ALL_FLASH_ITEMS } from '../data/exercises';
import { summarizeAttempts } from '../store/learningStore';

export interface VirtualVaultFile {
  path: string;
  content: string;
}

export interface VaultExportOptions {
  includeChapterGuides: boolean;
  includeMistakesSummary: boolean;
  rootFolderName?: string;
}

export function formatIsoDateTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function sanitizeFileName(name: string): string {
  return name
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80) || 'untitled-note';
}

function escapeYaml(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

export function normalizeTag(tag: string): string {
  return tag.trim().replace(/^#+/, '').replace(/\s+/g, '-');
}

export function formatStudyNoteMarkdown(note: StudyNote): string {
  const chapter = note.chapterId
    ? CHAPTER_MODULES.find((c) => c.id === note.chapterId)
    : undefined;
  const cleanTags = Array.from(
    new Set(['微表情解析', ...note.tags.map(normalizeTag).filter(Boolean)]),
  );

  const lines: string[] = [
    '---',
    `title: ${escapeYaml(note.title)}`,
    `source: ${escapeYaml('《微表情解析（Unmasking the Face）》')}`,
    `created: ${escapeYaml(formatIsoDateTime(note.createdAt))}`,
    `updated: ${escapeYaml(formatIsoDateTime(note.updatedAt))}`,
  ];

  if (chapter) {
    lines.push(`chapter: ${escapeYaml(`${chapter.chapterLabel} ${chapter.title}`)}`);
  }
  if (note.contextLabel) {
    lines.push(`context: ${escapeYaml(note.contextLabel)}`);
  }
  if (note.figureIds && note.figureIds.length > 0) {
    lines.push(`figures: [${note.figureIds.map((id) => escapeYaml(`图${id}`)).join(', ')}]`);
  }
  lines.push('tags:');
  for (const t of cleanTags) {
    lines.push(`  - ${t}`);
  }
  lines.push('---', '');

  lines.push(`# ${note.title}`, '');

  const metaLinks: string[] = ['[[00-微表情解析学习MOC]]'];
  if (chapter) {
    metaLinks.push(`[[${getChapterFileBaseName(chapter)}]]`);
  }
  if (note.figureIds && note.figureIds.length > 0) {
    metaLinks.push(...note.figureIds.map((id) => `图${id}`));
  }
  lines.push(`> [!info] 关联索引`, `> ${metaLinks.join(' · ')}`, '');

  lines.push(note.content.trim() || '_（暂无正文内容）_', '');

  return lines.join('\n');
}

export function getChapterFileBaseName(chapter: ChapterModule): string {
  const idx = String(chapter.order).padStart(2, '0');
  return sanitizeFileName(`${idx}-${chapter.chapterLabel}-${chapter.title}`);
}

export function buildChapterReferenceMarkdown(
  chapter: ChapterModule,
  chapterNotes: StudyNote[],
): string {
  const emo = chapter.emotionId ? EMOTION_META[chapter.emotionId] : null;
  const tags = ['微表情解析', '读书笔记', chapter.chapterLabel];
  if (emo) tags.push(emo.name);

  const lines: string[] = [
    '---',
    `title: ${escapeYaml(`${chapter.chapterLabel}：${chapter.title}`)}`,
    `source: ${escapeYaml('《微表情解析（Unmasking the Face）》')}`,
    `pages: ${escapeYaml(chapter.bookPages)}`,
    'tags:',
    ...tags.map((t) => `  - ${normalizeTag(t)}`),
    '---',
    '',
    `# ${chapter.chapterLabel} · ${chapter.title}`,
    '',
    `> [!abstract] 导读与核心要义（${chapter.bookPages}）`,
    `> ${chapter.guideNote}`,
    '',
    `返回总览：[[00-微表情解析学习MOC]]`,
    '',
    '## 一、核心知识点体系',
    '',
  ];

  for (const sec of chapter.sections) {
    lines.push(`### ${sec.title}（${sec.bookPageRange}）`, '');
    lines.push(sec.summary, '');
    for (const kp of sec.keyPoints) {
      lines.push(`- ${kp}`);
    }
    if (sec.callout) {
      lines.push('', `> [!important] 关键提醒`, `> ${sec.callout}`);
    }
    lines.push('');
  }

  if (chapter.blueprint && chapter.blueprint.length > 0) {
    lines.push('## 二、三区面部表情蓝图', '');
    for (const cue of chapter.blueprint) {
      lines.push(`> [!tip] ${cue.zoneLabel}${cue.facsAuRef ? `（${cue.facsAuRef}）` : ''}`);
      for (const feat of cue.features) {
        lines.push(`> - ${feat}`);
      }
      lines.push('');
    }
  }

  if (chapter.extendedReading) {
    lines.push('## 三、社交克制与微表情捕捉', '');
    lines.push(`> [!note] 延伸阅读`, `> ${chapter.extendedReading}`, '');
  }

  if (chapter.figureIds.length > 0) {
    lines.push(`**关联原书图号**：${chapter.figureIds.map((id) => `图${id}`).join('、')}`, '');
  }

  if (chapterNotes.length > 0) {
    lines.push('## 我的本章随手笔记', '');
    for (const n of chapterNotes) {
      lines.push(`### ${n.title}（${formatIsoDateTime(n.updatedAt)}）`, '');
      lines.push(`详情卡片：[[${getNoteFileBaseName(n)}]]`, '');
      lines.push(n.content.trim(), '');
    }
  }

  return lines.join('\n');
}

export function getNoteFileBaseName(note: StudyNote): string {
  const d = new Date(note.createdAt);
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  return sanitizeFileName(`${stamp}-${note.title}`);
}

export function buildMocMarkdown(
  state: LearningProgressState,
  includeChapterGuides: boolean,
): string {
  const stats = summarizeAttempts(state.attempts);
  const lines: string[] = [
    '---',
    `title: ${escapeYaml('微表情解析学习 MOC')}`,
    `source: ${escapeYaml('《微表情解析（Unmasking the Face）》')}`,
    `updated: ${escapeYaml(formatIsoDateTime(Date.now()))}`,
    'tags:',
    '  - 微表情解析',
    '  - MOC',
    '---',
    '',
    '# 微表情解析 · 学习地图 (MOC)',
    '',
    `> [!summary] 当前学习进度快照`,
    `> - 已完成章节：${state.completedChapters.length} / ${CHAPTER_MODULES.length}`,
    `> - 快闪练习累计：${stats.total} 次（一眨眼准确率 ${stats.total ? `${stats.firstRate}%` : '--'}，二次判断准确率 ${stats.secondTotal ? `${stats.secondRate}%` : '--'}）`,
    `> - 个人笔记数量：${state.notes.length} 篇`,
    '',
    '## 我的个人笔记索引',
    '',
  ];

  if (state.notes.length === 0) {
    lines.push('_尚未添加个人笔记。_', '');
  } else {
    for (const n of state.notes) {
      const tagStr = n.tags.map((t) => `#${normalizeTag(t)}`).join(' ');
      lines.push(`- [[${getNoteFileBaseName(n)}|${n.title}]] · ${formatIsoDateTime(n.updatedAt)} ${tagStr}`);
    }
    lines.push('');
  }

  if (includeChapterGuides) {
    lines.push('## 原书知识体系卡片目录', '');
    for (const ch of CHAPTER_MODULES) {
      const doneMark = state.completedChapters.includes(ch.id) ? '[x]' : '[ ]';
      lines.push(`- ${doneMark} [[${getChapterFileBaseName(ch)}|${ch.chapterLabel} · ${ch.title}]]（${ch.bookPages}）`);
    }
    lines.push('');
  }

  if (stats.wrongItemIds.length > 0) {
    lines.push('## 待巩固错题清单', '');
    const wrongItems = ALL_FLASH_ITEMS.filter((it) => stats.wrongItemIds.includes(it.id));
    for (const item of wrongItems) {
      const label = item.cardNumber ? `照片 ${item.cardNumber}` : `图 ${item.figureId}`;
      lines.push(`- **${label}** · 标准答案：\`${item.answerText}\`${item.explanation ? ` — ${item.explanation}` : ''}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function buildObsidianVaultFiles(
  state: LearningProgressState,
  options: VaultExportOptions,
): VirtualVaultFile[] {
  const prefix = options.rootFolderName ? `${sanitizeFileName(options.rootFolderName)}/` : '';
  const files: VirtualVaultFile[] = [];

  files.push({
    path: `${prefix}00-微表情解析学习MOC.md`,
    content: buildMocMarkdown(state, options.includeChapterGuides),
  });

  // Deduplicate note filenames cleanly
  const usedNames = new Set<string>();
  for (const note of state.notes) {
    let base = getNoteFileBaseName(note);
    let suffix = 2;
    while (usedNames.has(base)) {
      base = `${getNoteFileBaseName(note)}-${suffix++}`;
    }
    usedNames.add(base);
    files.push({
      path: `${prefix}随手笔记/${base}.md`,
      content: formatStudyNoteMarkdown(note),
    });
  }

  if (options.includeChapterGuides) {
    for (const ch of CHAPTER_MODULES) {
      const chNotes = state.notes.filter((n) => n.chapterId === ch.id);
      files.push({
        path: `${prefix}原书章节体系/${getChapterFileBaseName(ch)}.md`,
        content: buildChapterReferenceMarkdown(ch, chNotes),
      });
    }
  }

  if (options.includeMistakesSummary) {
    const stats = summarizeAttempts(state.attempts);
    const wrongItems = ALL_FLASH_ITEMS.filter((it) => stats.wrongItemIds.includes(it.id));
    const lines = [
      '---',
      `title: ${escapeYaml('微表情快闪错题复盘清单')}`,
      `updated: ${escapeYaml(formatIsoDateTime(Date.now()))}`,
      'tags:',
      '  - 微表情解析',
      '  - 错题复盘',
      '---',
      '',
      '# 微表情快闪错题复盘清单',
      '',
      `返回 [[00-微表情解析学习MOC]]`,
      '',
    ];
    if (wrongItems.length === 0) {
      lines.push('> [!success] 当前暂无待巩固错题！');
    } else {
      for (const it of wrongItems) {
        const label = it.cardNumber ? `识谎照片 ${it.cardNumber}` : `原书图 ${it.figureId}`;
        lines.push(`- **${label}** → **${it.answerText}**`);
        if (it.explanation) lines.push(`  - 解析：${it.explanation}`);
      }
    }
    files.push({
      path: `${prefix}01-快闪错题复盘.md`,
      content: lines.join('\n'),
    });
  }

  return files;
}

// --- Zero-dependency UTF-8 ZIP (Store mode + IEEE 802.3 CRC32) ---

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function createZipBytes(files: VirtualVaultFile[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const f of files) {
    const nameBytes = encoder.encode(f.path);
    const dataBytes = encoder.encode(f.content);
    const crc = crc32(dataBytes);

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true); // version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Store (no compression)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    // Central directory header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let cursor = 0;
  for (const p of localParts) {
    out.set(p, cursor);
    cursor += p.length;
  }
  for (const p of centralParts) {
    out.set(p, cursor);
    cursor += p.length;
  }
  out.set(eocd, cursor);
  return out;
}

export function createZipBlob(files: VirtualVaultFile[]): Blob {
  const bytes = createZipBytes(files);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: 'application/zip' });
}

export function downloadTextFile(filename: string, content: string, mime = 'text/markdown;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  downloadBlobFile(filename, blob);
}

export function downloadBlobFile(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function writeFilesToDirectoryHandle(
  rootDir: FileSystemDirectoryHandle,
  files: VirtualVaultFile[],
): Promise<number> {
  let written = 0;
  for (const f of files) {
    const parts = f.path.split('/').filter(Boolean);
    const fileName = parts.pop();
    if (!fileName) continue;

    let currentDir = rootDir;
    for (const dirName of parts) {
      currentDir = await currentDir.getDirectoryHandle(dirName, { create: true });
    }
    const fileHandle = await currentDir.getFileHandle(fileName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(f.content);
    await writable.close();
    written++;
  }
  return written;
}
