import { describe, it, expect } from 'vitest';
import {
  buildObsidianVaultFiles,
  crc32,
  createZipBytes,
  formatStudyNoteMarkdown,
  sanitizeFileName,
} from '../obsidianExport';
import type { LearningProgressState, StudyNote } from '../../types/microexpression';

describe('obsidianExport utilities', () => {
  const sampleNote: StudyNote = {
    id: 'note-1',
    title: '第4章 惊讶与恐惧区分',
    content: '惊讶眉毛弧形上扬且无眉心紧锁；恐惧眉毛抬高并向中间拉平。',
    tags: ['惊讶', '易混淆'],
    chapterId: 'ch4',
    figureIds: ['13A', '21B'],
    contextLabel: '第4章 / 惊讶与恐惧的对比',
    createdAt: new Date(2026, 2, 15, 10, 30).getTime(),
    updatedAt: new Date(2026, 2, 15, 11, 0).getTime(),
  };

  it('sanitizes filenames safely for Windows/macOS Obsidian vaults', () => {
    expect(sanitizeFileName('第4章: 惊讶/恐惧? "对比"')).toBe('第4章-惊讶-恐惧-对比');
    expect(sanitizeFileName('   ')).toBe('untitled-note');
  });

  it('formats a StudyNote with YAML frontmatter, wikilinks and callout', () => {
    const md = formatStudyNoteMarkdown(sampleNote);
    expect(md).toContain('---');
    expect(md).toContain('title: "第4章 惊讶与恐惧区分"');
    expect(md).toContain('source: "《微表情解析（Unmasking the Face）》"');
    expect(md).toContain('chapter: "第 4 章');
    expect(md).toContain('figures: ["图13A", "图21B"]');
    expect(md).toContain('  - 微表情解析');
    expect(md).toContain('  - 惊讶');
    expect(md).toContain('[[00-微表情解析学习MOC]]');
    expect(md).toContain('> [!info] 关联索引');
    expect(md).toContain('惊讶眉毛弧形上扬且无眉心紧锁');
  });

  it('builds complete Obsidian vault files with MOC, notes, chapter guides and mistakes sheet', () => {
    const mockState: LearningProgressState = {
      completedChapters: ['ch1', 'ch4'],
      completedExercises: [],
      attempts: [
        {
          id: 'a1',
          timestamp: 1000,
          itemId: 'list1-01',
          sourceList: 'list1',
          exposureMs: 200,
          firstGuess: 'fear',
          secondGuess: 'surprise',
          expected: 'surprise',
          isFirstCorrect: false,
          isSecondCorrect: true,
        },
        {
          id: 'a2',
          timestamp: 2000,
          itemId: 'app2-01',
          sourceList: 'appendix2',
          exposureMs: 200,
          firstGuess: 'anger',
          secondGuess: 'anger',
          expected: 'disgust',
          isFirstCorrect: false,
          isSecondCorrect: false,
        },
      ],
      notes: [sampleNote, { ...sampleNote, id: 'note-2' }],
      selfChecks: [],
    };

    const files = buildObsidianVaultFiles(mockState, {
      includeChapterGuides: true,
      includeMistakesSummary: true,
      rootFolderName: 'MicroexpressionVault',
    });

    const paths = files.map((f) => f.path);
    expect(paths).toContain('MicroexpressionVault/00-微表情解析学习MOC.md');
    expect(paths).toContain('MicroexpressionVault/01-快闪错题复盘.md');
    expect(paths.some((p) => p.startsWith('MicroexpressionVault/随手笔记/'))).toBe(true);
    // Deduplicated duplicate note title produces 2 distinct files
    const noteFiles = files.filter((f) => f.path.startsWith('MicroexpressionVault/随手笔记/'));
    expect(noteFiles).toHaveLength(2);
    expect(new Set(noteFiles.map((f) => f.path)).size).toBe(2);

    // Chapter guides count matches CHAPTER_MODULES
    const guideFiles = files.filter((f) => f.path.startsWith('MicroexpressionVault/原书章节体系/'));
    expect(guideFiles.length).toBeGreaterThanOrEqual(10);

    const mistakes = files.find((f) => f.path.endsWith('01-快闪错题复盘.md'))!;
    expect(mistakes.content).toContain('识谎照片 1');
  });

  it('computes standard IEEE 802.3 CRC32 and produces valid PKZIP UTF-8 archive bytes', () => {
    const hello = new TextEncoder().encode('123456789');
    expect(crc32(hello)).toBe(0xcbf43926);

    const zip = createZipBytes([
      { path: 'Vault/笔记.md', content: '# 标题\n正文内容' },
      { path: 'Vault/MOC.md', content: '[[笔记]]' },
    ]);

    const dv = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    // Local file header signature PK\x03\x04
    expect(dv.getUint32(0, true)).toBe(0x04034b50);
    // General purpose bit flag 0x0800 (UTF-8 filenames)
    expect(dv.getUint16(6, true)).toBe(0x0800);
    // End of central directory signature PK\x05\x06 at trailing 22 bytes
    const eocdPos = zip.length - 22;
    expect(dv.getUint32(eocdPos, true)).toBe(0x06054b50);
    expect(dv.getUint16(eocdPos + 8, true)).toBe(2);
    expect(dv.getUint16(eocdPos + 10, true)).toBe(2);
  });
});
