import type { BasicEmotionId, EmotionId } from '../types/microexpression';

export interface PuzzlePresetTask {
  id: string;
  chapterLabel: string;
  title: string;
  description: string;
  upper: EmotionId;
  middle: EmotionId;
  lower: EmotionId;
  referenceFigureId?: string;
}

export interface PuzzleEvaluation {
  valid: boolean;
  label: string;
  explanation: string;
  referenceFigureId?: string;
}

export const PUZZLE_PRESET_TASKS: PuzzlePresetTask[] = [
  {
    id: 'ch3-doubt',
    chapterLabel: '第 3 章 · 惊讶表情制作',
    title: '单独惊讶眉 → 怀疑/疑问象征',
    description: '对应书本 P.57 步骤 1：将《附录 4》C 部分（常态眼+下脸）放到惊讶上。',
    upper: 'surprise',
    middle: 'neutral',
    lower: 'neutral',
    referenceFigureId: '4B',
  },
  {
    id: 'ch3-stunned',
    chapterLabel: '第 3 章 · 惊讶表情制作',
    title: '单独惊讶嘴 → 惊呆了',
    description: '对应书本 P.52/P.57：仅下面部自然下垂，其他区域常态。',
    upper: 'neutral',
    middle: 'neutral',
    lower: 'surprise',
    referenceFigureId: '7B',
  },
  {
    id: 'ch4-worry',
    chapterLabel: '第 4 章 · 恐惧表情制作',
    title: '恐惧眉 + 恐惧眼（无嘴）→ 担忧',
    description: '对应书本 P.78 步骤 4：拿掉下面部嘴部动作，表现为厄运临头的担忧。',
    upper: 'fear',
    middle: 'fear',
    lower: 'neutral',
    referenceFigureId: '18A',
  },
  {
    id: 'ch4-terror',
    chapterLabel: '第 4 章 · 恐惧表情制作',
    title: '恐惧眼 + 恐惧嘴（常态眉）→ 惊骇凝滞',
    description: '对应书本 P.78 步骤 5：拿掉眉毛动作，表现为惊骇得无法动弹。',
    upper: 'neutral',
    middle: 'fear',
    lower: 'fear',
    referenceFigureId: '18B',
  },
  {
    id: 'ch5-invalid',
    chapterLabel: '第 5 章 · 厌恶解剖学验证',
    title: '厌恶嘴 + 常态眼 → 解剖学冲突！',
    description: '对应书本 P.98：抬上唇与皱鼻必带动脸颊上抬与下眼皮起皱，不可与常态眼共存。',
    upper: 'disgust',
    middle: 'neutral',
    lower: 'disgust',
    referenceFigureId: '29B',
  },
  {
    id: 'ch6-ambiguous',
    chapterLabel: '第 6 章 · 愤怒表意含糊实验',
    title: '愤怒眉 + 愤怒眼 + 常态嘴 → 表意含糊',
    description: '对应书本 P.124 步骤 4：缺少下面部后等同图 32，可能是忍怒也可能是专心思考。',
    upper: 'anger',
    middle: 'anger',
    lower: 'neutral',
    referenceFigureId: '32A',
  },
  {
    id: 'ch8-sad-grad',
    chapterLabel: '第 8 章 · 悲伤程度渐变',
    title: '悲伤眉 + 悲伤眼 + 恐惧嘴 → 悲惧交加',
    description: '对应书本 P.162 图 54：刚遭受一次打击又得知新一轮威胁降临。',
    upper: 'sadness',
    middle: 'sadness',
    lower: 'fear',
    referenceFigureId: '54A',
  },
];

export function evaluatePuzzleCombination(
  upper: EmotionId,
  middle: EmotionId,
  lower: EmotionId,
): PuzzleEvaluation {
  // 1. Check anatomical conflicts explicitly taught in Ch5, Ch7, Ch8
  if (lower === 'disgust' && middle === 'neutral') {
    return {
      valid: false,
      label: '违背解剖学联动规律（第 5 章）',
      explanation:
        '书本 P.98 指出：厌恶的抬上唇与皱鼻肌肉群会同步抬升脸颊，使下眼皮下方鼓起产生褶皱，因此厌恶下面部在解剖学上无法与完全平展的常态眼共存。',
      referenceFigureId: '29B',
    };
  }
  if (lower === 'happiness' && middle === 'neutral') {
    return {
      valid: false,
      label: '强假笑 / 解剖联动缺失（第 7 章）',
      explanation:
        '书本 P.145–146 指出：饱满的快乐嘴角回缩与鼻唇沟会同步抬升脸颊、推动下眼皮起皱；若中上区眼部纹丝不动，极可能是“强挤出的社交假笑”。',
      referenceFigureId: '49A',
    };
  }
  if (upper === 'sadness' && middle === 'neutral') {
    return {
      valid: false,
      label: '解剖学联动冲突（第 8 章）',
      explanation:
        '书本 P.158 指出：悲伤眉内角上扬所牵动的肌肉会必然使上眼皮内角同步上抬，单独出现悲伤眉而上眼皮毫无联动在解剖学上难以成立。',
      referenceFigureId: '50C',
    };
  }
  if (upper === 'anger' && middle === 'neutral') {
    return {
      valid: false,
      label: '解剖学联动异常（第 5/6 章）',
      explanation:
        '书本 P.98/P.113 指出：眉毛强烈下压时会同时挤压上眼皮导致眼睛略微变小，难以与完全松弛的常态上眼皮并存。',
      referenceFigureId: '32A',
    };
  }

  // 2. All neutral
  if (upper === 'neutral' && middle === 'neutral' && lower === 'neutral') {
    return {
      valid: true,
      label: '全区域常态基准脸',
      explanation: '三区均处于放松基线状态（同图 4A / 12A），用于排除静态与慢速信号干扰的参照。',
      referenceFigureId: '4A',
    };
  }

  // 3. Pure full-region emotion
  if (upper === middle && middle === lower) {
    const map: Record<BasicEmotionId, { label: string; ref: string; tip: string }> = {
      surprise: { label: '全区域惊讶', ref: '10A', tip: '眉弯上扬 + 上睑抬升下睑松弛 + 下巴自然下垂张嘴。' },
      fear: { label: '全区域恐惧', ref: '21B', tip: '眉上扬内挤 + 上下眼皮均紧绷 + 双唇横向拉伸回缩。' },
      disgust: { label: '全区域厌恶', ref: '29B', tip: '眉下压 + 下眼皮受挤起皱 + 皱鼻抬上唇。' },
      anger: { label: '全区域愤怒', ref: '41B', tip: '三区同时满足！眉下压内挤 + 怒目紧睑 + 紧抿或方形张口。' },
      happiness: { label: '全区域快乐', ref: '49B', tip: '快乐无专属眉动作，核心在下眼皮鱼尾纹与嘴角上扬鼻唇沟。' },
      sadness: { label: '全区域悲伤', ref: '59B', tip: '内眉上扬三角区 + 上眼皮内角上抬 + 唇角下压。' },
    };
    const info = map[upper as BasicEmotionId];
    return { valid: true, label: info.label, explanation: info.tip, referenceFigureId: info.ref };
  }

  // 4. Anger partial ambiguity rule (Ch6)
  const zones = [upper, middle, lower];
  const nonNeutral = zones.filter((z) => z !== 'neutral');
  if (zones.includes('anger') && zones.filter((z) => z === 'anger').length < 3 && nonNeutral.every((z) => z === 'anger')) {
    return {
      valid: true,
      label: '局部愤怒 → 表意含糊（第 6 章铁律）',
      explanation:
        '书本 P.114/124 强调：愤怒必须三区同时体现。缺少任意一区时，可能代表压抑的愤怒、轻微不满，也可能根本不是愤怒（如聚精会神、严肃认真或举重发力）。',
      referenceFigureId: upper === 'neutral' ? '34A' : lower === 'neutral' ? '32A' : '31C',
    };
  }

  // 5. Classic single-zone symbolic or partial expressions
  if (upper === 'surprise' && middle === 'neutral' && lower === 'neutral') {
    return {
      valid: true,
      label: '质疑或疑问（表情象征 / 图 4B）',
      explanation: '仅眉毛上扬数秒表达怀疑或疑问；若快速闪烁配点头则表示打招呼“闪眉”。',
      referenceFigureId: '4B',
    };
  }
  if (upper === 'neutral' && middle === 'neutral' && lower === 'surprise') {
    return {
      valid: true,
      label: '惊呆了（图 7B）',
      explanation: '仅下巴自然下垂，其他区域不动，表达惊呆或模拟惊呆的象征。',
      referenceFigureId: '7B',
    };
  }
  if (upper === 'fear' && middle === 'fear' && lower === 'neutral') {
    return {
      valid: true,
      label: '担忧性的恐惧（图 18A/C）',
      explanation: '只有恐惧眉与恐惧眼而无嘴部动作，就像意识到厄运即将降临时的担忧。',
      referenceFigureId: '18A',
    };
  }
  if (upper === 'neutral' && middle === 'fear' && lower === 'fear') {
    return {
      valid: true,
      label: '惊骇或震惊性的恐惧（图 18B/D）',
      explanation: '眉毛未动反而让表情凝滞，传达出吓得动弹不得的惊骇感。',
      referenceFigureId: '18B',
    };
  }

  // 6. Specific famous mixes
  if (upper === 'surprise' && (lower === 'disgust' || middle === 'disgust')) {
    return {
      valid: true,
      label: '怀疑和不信任 / 加强的厌恶（图 26C / 图 27）',
      explanation: '惊讶眉配合厌恶下面部，常表示极度怀疑与不相信（配摇头），或“天哪，太恶心了”。',
      referenceFigureId: '27A',
    };
  }

  const distinctEmotions = Array.from(new Set(nonNeutral));
  const nameMap: Record<EmotionId, string> = {
    surprise: '惊讶',
    fear: '恐惧',
    disgust: '厌恶',
    anger: '愤怒',
    happiness: '快乐',
    sadness: '悲伤',
    neutral: '常态',
  };

  if (distinctEmotions.length >= 2) {
    return {
      valid: true,
      label: `复合/混合表情：${distinctEmotions.map((e) => nameMap[e]).join(' × ')}`,
      explanation: `当前由「上区 ${nameMap[upper]} + 中区 ${nameMap[middle]} + 下区 ${nameMap[lower]}」组合而成。注意：真实混合表情也可能源于用某情绪（如快乐）掩饰另一种情绪。`,
    };
  }

  return {
    valid: true,
    label: `局部${nameMap[nonNeutral[0]]}表情`,
    explanation: `仅部分区域展示${nameMap[nonNeutral[0]]}，通常代表程度较轻、正在极力自控，或作为口语标点/象征使用。`,
  };
}
