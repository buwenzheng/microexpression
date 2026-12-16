export type EmotionId =
  | 'surprise'
  | 'fear'
  | 'disgust'
  | 'anger'
  | 'happiness'
  | 'sadness'
  | 'neutral';

export type BasicEmotionId = Exclude<EmotionId, 'neutral'>;

export type FacialZone = 'forehead_brows' | 'eyes_lids' | 'lower_face';

export interface EmotionMeta {
  id: EmotionId;
  name: string;
  english: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  badgeClass: string;
  summary: string;
}

export interface BlueprintCue {
  zone: FacialZone;
  zoneLabel: string;
  features: string[];
  facsAuRef?: string;
}

export interface ChapterSection {
  id: string;
  title: string;
  bookPageRange: string;
  summary: string;
  keyPoints: string[];
  details?: string[];
  callout?: string;
}

export interface PracticalExerciseItem {
  id: string;
  type: 'blueprint_deconstruct' | 'expression_making' | 'concept_quiz';
  title: string;
  description: string;
  figureIds?: string[];
  prompts?: string[];
  steps?: {
    instruction: string;
    result: string;
    referenceFigureId?: string;
    isAnatomicallyValid?: boolean;
  }[];
  quizQuestion?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface ChapterModule {
  id: string;
  order: number;
  chapterLabel: string;
  title: string;
  subtitle: string;
  bookPages: string;
  emotionId?: BasicEmotionId;
  guideNote: string;
  sections: ChapterSection[];
  blueprint?: BlueprintCue[];
  figureIds: string[];
  exercises: PracticalExerciseItem[];
  flashListId?: 'list1' | 'list2' | 'list3';
  extendedReading?: string;
}

export interface BookFigure {
  id: string;
  title: string;
  subject: 'patricia' | 'john' | 'other' | 'diagram';
  emotionPrimary: EmotionId;
  emotionSecondary?: EmotionId;
  variantLabel: string;
  imagePath: string;
  zones?: Partial<Record<FacialZone, string>>;
  bookPage: number;
  notes?: string;
}

export interface FlashExerciseItem {
  id: string;
  sourceList: 'list1' | 'list2' | 'list3' | 'appendix2';
  cardNumber?: number;
  figureId: string;
  imagePath: string;
  answerEmotion: EmotionId;
  answerSecondary?: EmotionId;
  acceptedEmotions?: EmotionId[];
  answerText: string;
  explanation?: string;
  compareFigureIds?: string[];
  compareCardNumbers?: number[];
}

export interface BlendedEmotionEntry {
  id: string;
  primary: BasicEmotionId;
  secondary: BasicEmotionId;
  title: string;
  zoneAssignment: string;
  triggerContext: string;
  figureIds: string[];
  distinguishingTip: string;
}

export interface ConfusionPair {
  id: string;
  emotionA: BasicEmotionId;
  emotionB: BasicEmotionId;
  title: string;
  whyConfused: string;
  zoneDifferences: Record<FacialZone, { a: string; b: string }>;
  exampleFigureA: string;
  exampleFigureB: string;
}

export interface FlashAttemptRecord {
  id: string;
  timestamp: number;
  itemId: string;
  sourceList: FlashExerciseItem['sourceList'];
  exposureMs: number;
  firstGuess: EmotionId;
  secondGuess?: EmotionId;
  expected: EmotionId;
  accepted?: EmotionId[];
  isFirstCorrect: boolean;
  isSecondCorrect?: boolean;
}

export interface SelfCheckEntry {
  id: string;
  createdAt: number;
  expectedEmotion: EmotionId;
  selfFeeling: string;
  judgedEmotion?: EmotionId;
  notes: string;
  imageDataUrl?: string;
}

export interface StudyNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  chapterId?: string;
  figureIds?: string[];
  contextLabel?: string;
  createdAt: number;
  updatedAt: number;
}

export interface LearningProgressState {
  completedChapters: string[];
  completedExercises: string[];
  attempts: FlashAttemptRecord[];
  selfChecks: SelfCheckEntry[];
  notes: StudyNote[];
}
