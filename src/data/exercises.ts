import type { EmotionId, FlashExerciseItem } from '../types/microexpression';

const baseUrl = import.meta.env.BASE_URL;

function listItem(
  sourceList: 'list1' | 'list2' | 'list3',
  figureId: string,
  answerEmotion: EmotionId,
  answerText: string,
  options?: {
    answerSecondary?: EmotionId;
    acceptedEmotions?: EmotionId[];
    explanation?: string;
  },
): FlashExerciseItem {
  return {
    id: `${sourceList}-${figureId}`,
    sourceList,
    figureId,
    imagePath: `${baseUrl}figures/fig/${figureId}.webp`,
    answerEmotion,
    answerText,
    ...options,
  };
}

function app2Item(
  cardNumber: number,
  answerEmotion: EmotionId,
  answerText: string,
  explanation: string,
  options?: {
    answerSecondary?: EmotionId;
    acceptedEmotions?: EmotionId[];
    compareFigureIds?: string[];
    compareCardNumbers?: number[];
  },
): FlashExerciseItem {
  const padded = String(cardNumber).padStart(2, '0');
  return {
    id: `app2-${padded}`,
    sourceList: 'appendix2',
    cardNumber,
    figureId: `app2-${padded}`,
    imagePath: `${baseUrl}figures/app2/${padded}.webp`,
    answerEmotion,
    answerText,
    explanation,
    ...options,
  };
}

export const FLASH_LIST_1: FlashExerciseItem[] = [
  listItem('list1', '4A', 'neutral', '常态'),
  listItem('list1', '8A', 'surprise', '轻度惊讶'),
  listItem('list1', '9A', 'surprise', '质疑性的惊讶'),
  listItem('list1', '9B', 'surprise', '大吃一惊'),
  listItem('list1', '9C', 'surprise', '迷茫的惊讶'),
  listItem('list1', '9D', 'surprise', '全区域惊讶'),
  listItem('list1', '10B', 'surprise', '全区域惊讶'),
  listItem('list1', '12A', 'neutral', '常态'),
  listItem('list1', '12B', 'fear', '担心（单独恐惧眉）'),
  listItem('list1', '15B', 'fear', '担心或担忧（恐惧嘴）'),
  listItem('list1', '16B', 'fear', '恐惧象征或克制住的恐惧'),
  listItem('list1', '17B', 'fear', '恐惧'),
  listItem('list1', '18A', 'fear', '担忧性的恐惧'),
  listItem('list1', '18B', 'fear', '惊骇性的恐惧'),
  listItem('list1', '18C', 'fear', '担忧性的恐惧'),
  listItem('list1', '18D', 'fear', '惊骇或震惊性的恐惧'),
  listItem('list1', '19C', 'fear', '恐惧-惊讶混合', { answerSecondary: 'surprise', acceptedEmotions: ['fear', 'surprise'] }),
  listItem('list1', '19F', 'fear', '恐惧-惊讶混合', { answerSecondary: 'surprise', acceptedEmotions: ['fear', 'surprise'] }),
  listItem('list1', '20A', 'fear', '恐惧-惊讶混合', { answerSecondary: 'surprise', acceptedEmotions: ['fear', 'surprise'] }),
  listItem('list1', '20B', 'fear', '恐惧-惊讶混合', { answerSecondary: 'surprise', acceptedEmotions: ['fear', 'surprise'] }),
  listItem('list1', '21A', 'fear', '全区域恐惧'),
  listItem('list1', '21B', 'fear', '全区域恐惧'),
];

export const FLASH_LIST_2: FlashExerciseItem[] = [
  listItem('list2', '23A', 'disgust', '全区域厌恶'),
  listItem('list2', '23B', 'disgust', '全区域厌恶'),
  listItem('list2', '24A', 'disgust', '轻蔑'),
  listItem('list2', '24B', 'disgust', '轻蔑'),
  listItem('list2', '24C', 'disgust', '轻蔑'),
  listItem('list2', '26C', 'disgust', '惊讶-厌恶混合，或加强的厌恶', { answerSecondary: 'surprise', acceptedEmotions: ['disgust', 'surprise'] }),
  listItem('list2', '27A', 'disgust', '怀疑（惊讶眉+轻蔑厌恶嘴）', { answerSecondary: 'surprise', acceptedEmotions: ['disgust', 'surprise'] }),
  listItem('list2', '27B', 'disgust', '怀疑（惊讶眉+厌恶下面部）', { answerSecondary: 'surprise', acceptedEmotions: ['disgust', 'surprise'] }),
  listItem('list2', '28C', 'disgust', '恐惧-厌恶混合', { answerSecondary: 'fear', acceptedEmotions: ['disgust', 'fear'] }),
  listItem('list2', '32A', 'anger', '压制住的愤怒、轻度愤怒、不知所措、聚精会神等'),
  listItem('list2', '32B', 'anger', '轻度愤怒、压制住的愤怒、聚精会神等'),
  listItem('list2', '35B', 'anger', '压制住的愤怒，或轻度愤怒'),
  listItem('list2', '36B', 'anger', '全区域愤怒'),
  listItem('list2', '36C', 'anger', '全区域愤怒'),
  listItem('list2', '37C', 'anger', '愤怒-厌恶混合', { answerSecondary: 'disgust', acceptedEmotions: ['anger', 'disgust'] }),
  listItem('list2', '38A', 'anger', '愤怒-厌恶混合', { answerSecondary: 'disgust', acceptedEmotions: ['anger', 'disgust'] }),
  listItem('list2', '38B', 'anger', '愤怒-轻蔑混合', { answerSecondary: 'disgust', acceptedEmotions: ['anger', 'disgust'] }),
  listItem('list2', '40B', 'fear', '恐惧-愤怒混合或不知所措的恐惧', { answerSecondary: 'anger', acceptedEmotions: ['fear', 'anger'] }),
];

export const FLASH_LIST_3: FlashExerciseItem[] = [
  listItem('list3', '42A', 'happiness', '轻微快乐'),
  listItem('list3', '42B', 'happiness', '中度快乐'),
  listItem('list3', '42C', 'happiness', '中度到高度快乐'),
  listItem('list3', '43A', 'happiness', '中度快乐'),
  listItem('list3', '43B', 'happiness', '中度快乐'),
  listItem('list3', '44A', 'happiness', '轻微快乐'),
  listItem('list3', '45A', 'happiness', '快乐-惊讶混合', { answerSecondary: 'surprise', acceptedEmotions: ['happiness', 'surprise'] }),
  listItem('list3', '46C', 'happiness', '快乐-轻蔑混合', { answerSecondary: 'disgust', acceptedEmotions: ['happiness', 'disgust'] }),
  listItem('list3', '47A', 'happiness', '快乐-愤怒混合', { answerSecondary: 'anger', acceptedEmotions: ['happiness', 'anger'] }),
  listItem('list3', '47B', 'happiness', '快乐-愤怒混合', { answerSecondary: 'anger', acceptedEmotions: ['happiness', 'anger'] }),
  listItem('list3', '51A', 'sadness', '轻度到中度悲伤'),
  listItem('list3', '53A', 'sadness', '全区域悲伤'),
  listItem('list3', '53B', 'sadness', '全区域悲伤'),
  listItem('list3', '54A', 'sadness', '悲伤-恐惧混合', { answerSecondary: 'fear', acceptedEmotions: ['sadness', 'fear'] }),
  listItem('list3', '54B', 'sadness', '悲伤-恐惧混合', { answerSecondary: 'fear', acceptedEmotions: ['sadness', 'fear'] }),
  listItem('list3', '57A', 'sadness', '悲伤-厌恶混合', { answerSecondary: 'disgust', acceptedEmotions: ['sadness', 'disgust'] }),
  listItem('list3', '57B', 'sadness', '悲伤-厌恶混合', { answerSecondary: 'disgust', acceptedEmotions: ['sadness', 'disgust'] }),
  listItem('list3', '58A', 'happiness', '快乐-悲伤混合', { answerSecondary: 'sadness', acceptedEmotions: ['happiness', 'sadness'] }),
  listItem('list3', '58B', 'happiness', '快乐-悲伤混合', { answerSecondary: 'sadness', acceptedEmotions: ['happiness', 'sadness'] }),
];

export const APPENDIX_2_CARDS: FlashExerciseItem[] = [
  app2Item(1, 'surprise', '惊讶', '同图10，全区域典型惊讶特征。', { compareFigureIds: ['10A', '10B'] }),
  app2Item(2, 'surprise', '惊讶', '同图10。与照片1、3对比，横向皱纹不明显，嘴只是略微张开（同图8A）。', { compareFigureIds: ['10A', '8A'], compareCardNumbers: [1, 3] }),
  app2Item(3, 'surprise', '惊讶', '同图8A，轻度惊讶。', { compareFigureIds: ['8A'] }),
  app2Item(4, 'surprise', '惊讶', '同图10。嘴部介于惊讶与恐惧之间（图15），但眼睛与眉额为典型惊讶。可与照片11及图19F对比确认并非混合表情。', { compareFigureIds: ['10A', '15A', '15B', '19F'], compareCardNumbers: [11] }),
  app2Item(5, 'surprise', '惊讶', '同图10。嘴巴略张似图8A，因眼部特点虹膜上下未露巩膜，但眉额与下面部明显展示惊讶。', { compareFigureIds: ['10A', '8A'] }),
  app2Item(6, 'surprise', '惊讶', '同图10。眼眶深陷故无巩膜显露，但眉额与下面部明确表达惊讶。', { compareFigureIds: ['10A'] }),
  app2Item(7, 'surprise', '惊讶', '同图8。眉毛弧度较平直易误判为恐惧，但眉未挤作一团且无纵向眉间纹，横纹贯穿前额。', { compareFigureIds: ['8A', '8B'] }),
  app2Item(8, 'surprise', '质疑性的惊讶', '同图9A。惊讶体现在眉额与眼睑区，下面部无动作。可与照片3对比。', { compareFigureIds: ['9A'], compareCardNumbers: [3] }),
  app2Item(9, 'fear', '恐惧', '同图21A。与照片2对比，眉毛上扬并略挤在一起，嘴型与图17B类似。', { compareFigureIds: ['21A', '17B'], compareCardNumbers: [2] }),
  app2Item(10, 'fear', '恐惧', '同图21。下面部似图17A，与图8A对比可见嘴唇有轻微横向拉伸，属于轻度恐惧嘴。', { compareFigureIds: ['21A', '17A', '8A'] }),
  app2Item(11, 'fear', '恐惧', '同图21B。可与同一人的照片4对比三区差异。', { compareFigureIds: ['21B'], compareCardNumbers: [4] }),
  app2Item(12, 'fear', '恐惧', '同图17C，强烈恐惧。', { compareFigureIds: ['17C'] }),
  app2Item(13, 'fear', '恐惧', '综合了图17A的下面部与图21A的眉额区。眉额挤作一团而未抬升，符合恐惧特征。', { compareFigureIds: ['17A', '21A'] }),
  app2Item(14, 'fear', '轻微恐惧', '同图17A。下面部有开始拉伸嘴唇迹象，眉轻微上抬，眼睛眼皮紧张度是最明显恐惧信号。', { compareFigureIds: ['17A'] }),
  app2Item(15, 'disgust', '厌恶或轻蔑', '厌恶或轻蔑均正确。鼻子皱起、眼睛微闭同图23B，嘴部同图24C。', { compareFigureIds: ['23B', '24C'] }),
  app2Item(16, 'disgust', '厌恶', '同图22B。', { compareFigureIds: ['22B'] }),
  app2Item(17, 'disgust', '厌恶（或厌恶-愤怒混合）', '同图23A。若判为厌恶-愤怒混合也算正确，眉间皱纹与下压程度偏愤怒，下面部与下眼皮明显为厌恶。', { answerSecondary: 'anger', acceptedEmotions: ['disgust', 'anger'], compareFigureIds: ['23A'] }),
  app2Item(18, 'disgust', '厌恶', '同图23A。', { compareFigureIds: ['23A'] }),
  app2Item(19, 'disgust', '厌恶或轻蔑', '厌恶或轻蔑都是正确答案，同图24C。', { compareFigureIds: ['24C'] }),
  app2Item(20, 'disgust', '轻蔑', '同图24A。可与同一人的照片31、48对比。', { compareFigureIds: ['24A'], compareCardNumbers: [31, 48] }),
  app2Item(21, 'disgust', '厌恶', '同图23B。若误判为愤怒，往往因缺乏常态参照；对比照片52可知其眉毛本就略下压。', { compareFigureIds: ['23B'], compareCardNumbers: [52] }),
  app2Item(22, 'disgust', '轻蔑', '同图24A。若判为愤怒或混合，请对照照片21与照片52。', { compareFigureIds: ['24A'], compareCardNumbers: [21, 52] }),
  app2Item(23, 'anger', '轻微愤怒', '同图35B。对比照片53的常态可见眉轻微下压并略挤、唇紧张，最明显信号是直勾勾眼神与紧绷下眼皮。', { compareFigureIds: ['35B'], compareCardNumbers: [53] }),
  app2Item(24, 'anger', '愤怒', '同图41B（开放型愤怒嘴变种）。可与照片26和图33对比嘴部。', { compareFigureIds: ['41B', '33D'], compareCardNumbers: [26] }),
  app2Item(25, 'anger', '愤怒', '同图41B，解释参见照片23。', { compareFigureIds: ['41B'], compareCardNumbers: [23] }),
  app2Item(26, 'anger', '愤怒', '同图41A。', { compareFigureIds: ['41A'] }),
  app2Item(27, 'anger', '愤怒', '综合图35B的眉额区与图41B的眼睛下面部。眉下压未挤，开放型愤怒嘴加入咬牙切齿动作。', { compareFigureIds: ['35B', '41B'], compareCardNumbers: [24] }),
  app2Item(28, 'anger', '愤怒', '眉额、上眼皮与直勾勾眼神似图36，下眼皮松弛上抬，嘴似图33A/B但稍放松，接近图56A。', { compareFigureIds: ['36A', '33A', '56A'] }),
  app2Item(29, 'anger', '愤怒', '同图35B。极易误判为恐惧，与照片9对比可见眉下压而非上扬互挤，下眼皮紧张，上唇轻压下唇。', { compareFigureIds: ['35B'], compareCardNumbers: [9] }),
  app2Item(30, 'happiness', '快乐', '同图49B。', { compareFigureIds: ['49B'] }),
  app2Item(31, 'happiness', '快乐', '同图49B。', { compareFigureIds: ['49B'] }),
  app2Item(32, 'happiness', '轻度快乐', '同图44A。若误判为轻蔑，请与照片20和照片49对比。', { compareFigureIds: ['44A'], compareCardNumbers: [20, 49] }),
  app2Item(33, 'happiness', '快乐', '同图49A。', { compareFigureIds: ['49A'] }),
  app2Item(34, 'happiness', '快乐', '同图49B。若因嘴形误判为惊讶或惊喜，与图45对比可见下面部并无惊讶。', { compareFigureIds: ['49B', '45A'] }),
  app2Item(35, 'happiness', '快乐', '同图42B和43B。', { compareFigureIds: ['42B', '43B'] }),
  app2Item(36, 'happiness', '快乐', '同图49B。', { compareFigureIds: ['49B'] }),
  app2Item(37, 'sadness', '悲伤', '同图53A。眼神向下凝视，唇角下压，眉毛内角轻微上扬并挤在一起。', { compareFigureIds: ['53A'] }),
  app2Item(38, 'sadness', '悲伤', '同图53，典型的眉毛内角上扬并挤在一起。', { compareFigureIds: ['53A', '53B'] }),
  app2Item(39, 'sadness', '轻度悲伤', '同图50A和51A。极轻微悲伤眉使上眼皮略呈三角形，下唇似略显悲伤但难确定。', { compareFigureIds: ['50A', '51A'] }),
  app2Item(40, 'sadness', '悲伤', '同图51。眉内角微扬互挤致上眼皮呈三角形，眼神向下；对比照片54常态可见其嘴唇本来如此。', { compareFigureIds: ['51A', '51B'], compareCardNumbers: [54] }),
  app2Item(41, 'sadness', '悲伤', '全书最隐蔽的悲伤。遮住下面部可看清眼睑与眉额：脸颊微抬，眉下皮肤明显呈三角形（同图50A）。', { compareFigureIds: ['50A'] }),
  app2Item(42, 'sadness', '悲伤', '同图53B，嘴部略显悲伤。', { compareFigureIds: ['53B'] }),
  app2Item(43, 'sadness', '悲伤', '同图53。尽管上下唇稍微分离，下压的唇角仍显示了悲伤。', { compareFigureIds: ['53A', '53B'] }),
  app2Item(44, 'sadness', '悲伤', '同图51。肌肉牵引眉毛上抬互挤而眉形几乎不变，但前额可见明显成束肌肉及 Ω 皱纹，眉下皮肤呈三角形。', { compareFigureIds: ['51A', '51B'] }),
  app2Item(45, 'happiness', '快乐-惊讶混合', '同图45A（惊喜）。', { answerSecondary: 'surprise', acceptedEmotions: ['happiness', 'surprise'], compareFigureIds: ['45A'] }),
  app2Item(46, 'happiness', '快乐-惊讶混合', '同图45A（惊喜）。', { answerSecondary: 'surprise', acceptedEmotions: ['happiness', 'surprise'], compareFigureIds: ['45A'] }),
  app2Item(47, 'fear', '恐惧-惊讶混合', '同图19E。与照片14对比，惊讶体现在眉与前额区，恐惧嘴同图14A（照片14为14B）。', { answerSecondary: 'surprise', acceptedEmotions: ['fear', 'surprise'], compareFigureIds: ['19E', '14A', '14B'], compareCardNumbers: [14] }),
  app2Item(48, 'fear', '恐惧-惊讶混合', '同图19F。恐惧体现在下面部（同图14A），惊讶体现在眉额与眼睑区。', { answerSecondary: 'surprise', acceptedEmotions: ['fear', 'surprise'], compareFigureIds: ['19F', '14A'] }),
  app2Item(49, 'happiness', '快乐-轻蔑混合', '同图46C。与照片32、照片20对比，嘴与轻蔑一致，快乐体现为脸颊上抬与眼睛微闭。', { answerSecondary: 'disgust', acceptedEmotions: ['happiness', 'disgust'], compareFigureIds: ['46C'], compareCardNumbers: [32, 20] }),
  app2Item(50, 'anger', '愤怒-厌恶混合', '同图38A。与照片23的单纯愤怒对比，注意下面部厌恶特征的区别。', { answerSecondary: 'disgust', acceptedEmotions: ['anger', 'disgust'], compareFigureIds: ['38A'], compareCardNumbers: [23] }),
  app2Item(51, 'sadness', '悲伤-恐惧混合', '悲伤表现在眉额与眼睑区（同图59），恐惧体现在下面部（同图14A），上唇略微上抬。可与图54对比。', { answerSecondary: 'fear', acceptedEmotions: ['sadness', 'fear'], compareFigureIds: ['59B', '14A', '54A'] }),
  app2Item(52, 'neutral', '常态', '常态基准照片（可与照片21、22对比）。', { compareCardNumbers: [21, 22] }),
  app2Item(53, 'neutral', '常态', '常态基准照片（可与照片23、25对比）。', { compareCardNumbers: [23, 25] }),
  app2Item(54, 'neutral', '常态', '常态基准照片（可与照片40对比）。', { compareCardNumbers: [40] }),
];

export const ALL_FLASH_ITEMS: FlashExerciseItem[] = [
  ...FLASH_LIST_1,
  ...FLASH_LIST_2,
  ...FLASH_LIST_3,
  ...APPENDIX_2_CARDS,
];

export const FLASH_LIST_META: Record<
  FlashExerciseItem['sourceList'],
  { title: string; subtitle: string; count: number; bookRef: string }
> = {
  list1: {
    title: '表情清单 1 · 惊讶与恐惧辨析',
    subtitle: '第 4 章末快闪练习（含常态、惊讶、恐惧及惊恐混合）',
    count: FLASH_LIST_1.length,
    bookRef: '书本 P.80',
  },
  list2: {
    title: '表情清单 2 · 厌恶、轻蔑与愤怒',
    subtitle: '第 6 章末快闪练习（含厌恶、轻蔑、含糊双区愤怒及复合表情）',
    count: FLASH_LIST_2.length,
    bookRef: '书本 P.125',
  },
  list3: {
    title: '表情清单 3 · 快乐、悲伤与复杂混合',
    subtitle: '第 8 章末快闪练习（含强度梯度与苦甜/悲愤混合表情）',
    count: FLASH_LIST_3.length,
    bookRef: '书本 P.168',
  },
  appendix2: {
    title: '识谎入门练习 · 附录 2 全 54 题',
    subtitle: '跳出固定模特的新面孔双阶段训练（一眨眼判断 + 二次判断）',
    count: APPENDIX_2_CARDS.length,
    bookRef: '书本 P.199–208 / P.237–250',
  },
};
