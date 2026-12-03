import type { BasicEmotionId, EmotionId, EmotionMeta } from '../types/microexpression';

export const EMOTION_META: Record<EmotionId, EmotionMeta> = {
  surprise: {
    id: 'surprise',
    name: '惊讶',
    english: 'Surprise',
    color: '#0284c7',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-700',
    borderClass: 'border-sky-200',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
    summary: '最短暂的情绪（通常不足1秒），面对意料之外事件时的瞬间反应。',
  },
  fear: {
    id: 'fear',
    name: '恐惧',
    english: 'Fear',
    color: '#7c3aed',
    bgClass: 'bg-violet-50',
    textClass: 'text-violet-700',
    borderClass: 'border-violet-200',
    badgeClass: 'bg-violet-100 text-violet-800 border-violet-300',
    summary: '预感到身体或心理伤害即将来临时的紧绷、退缩与戒备状态。',
  },
  disgust: {
    id: 'disgust',
    name: '厌恶',
    english: 'Disgust',
    color: '#15803d',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-200',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    summary: '对令人作呕的事物、味道、观念或人的排斥与否定（轻蔑为其近亲）。',
  },
  anger: {
    id: 'anger',
    name: '愤怒',
    english: 'Anger',
    color: '#dc2626',
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-700',
    borderClass: 'border-rose-200',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
    summary: '受挫、受威胁或利益受损时爆发的攻击性情绪，必须三区同时显现才明确。',
  },
  happiness: {
    id: 'happiness',
    name: '快乐',
    english: 'Happiness',
    color: '#d97706',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-700',
    borderClass: 'border-amber-200',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    summary: '通过愉悦、兴奋、解脱或良好自我感觉触发，真笑需配合下眼睑与眼角鱼尾纹。',
  },
  sadness: {
    id: 'sadness',
    name: '悲伤',
    english: 'Sadness',
    color: '#2563eb',
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-700',
    borderClass: 'border-blue-200',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-300',
    summary: '失去珍视之物或希望破灭后的无声痛苦，内眉角上扬形成特征性三角区。',
  },
  neutral: {
    id: 'neutral',
    name: '常态',
    english: 'Neutral',
    color: '#57534e',
    bgClass: 'bg-stone-100',
    textClass: 'text-stone-700',
    borderClass: 'border-stone-300',
    badgeClass: 'bg-stone-200 text-stone-800 border-stone-300',
    summary: '无情绪唤醒时的基线面部形态，是判断静态信号与微表情变化的参照基准。',
  },
};

export const BASIC_EMOTIONS: BasicEmotionId[] = [
  'surprise',
  'fear',
  'disgust',
  'anger',
  'happiness',
  'sadness',
];

export const ALL_EMOTIONS_FOR_QUIZ: EmotionId[] = [
  ...BASIC_EMOTIONS,
  'neutral',
];

export const ZONE_LABELS = {
  forehead_brows: '① 前额与眉毛区',
  eyes_lids: '② 眼睛与眼睑区',
  lower_face: '③ 下面部（鼻/颊/唇/下巴）',
} as const;
