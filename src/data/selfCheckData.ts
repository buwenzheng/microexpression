export interface PersonalityExpressionType {
  id: string;
  name: string;
  description: string;
  selfAwareness: string;
}

export const PERSONALITY_EXPRESSION_TYPES: PersonalityExpressionType[] = [
  {
    id: 'poker',
    name: '1. 不动声色者',
    description: '并非存心欺骗，而是个人风格使然，面部极少出现快速肌肉动作。',
    selfAwareness: '通常自知，但偶尔会被误解为冷漠。',
  },
  {
    id: 'transparent',
    name: '2. 心面如一者',
    description: '心里有事从藏不住，情绪毫无过滤地直接写在脸上，常不自觉打破社交示众规则。',
    selfAwareness: '高度自知但本性难移。',
  },
  {
    id: 'unaware',
    name: '3. 浑然不觉者',
    description: '一两种情绪早已溢于言表，本人却完全不知道自己正挂着那种表情（“你怎么看出来我生气了？”）。',
    selfAwareness: '极度缺乏肌肉反馈觉察。',
  },
  {
    id: 'zero',
    name: '4. 零表情者',
    description: '内心坚信自己已充分表达了某种情绪，但别人眼里其实只是常态或极度含糊。',
    selfAwareness: '极难自知，常需他人指出“表情与言语脱节”。',
  },
  {
    id: 'mismatched',
    name: '5. 心面不一者',
    description: '无意中用另一种表情表达真实感受（如愤怒时面露悲伤或厌恶），却深信自己表现正常。',
    selfAwareness: '往往不听旁人劝告，需多人共同核查其拍照/录像。',
  },
  {
    id: 'inherent',
    name: '6. 天生情绪脸',
    description: '心平气和放松时，由于先天骨骼或长期轻微收缩习惯，脸上自带悲伤、愤怒或担心痕迹。',
    selfAwareness: '一般不知道自己常态脸的与众不同。',
  },
  {
    id: 'stereotyped',
    name: '7. 千篇一律者',
    description: '不管遇到好事、坏事还是威胁，第一瞬间条件反射全是同一种“拿手表情”（如一律先惊讶）。',
    selfAwareness: '自拍法较难测出，需真实录像观察。',
  },
  {
    id: 'flooded',
    name: '8. 情绪泛滥者',
    description: '几乎每时每刻脸上都挂着一两种挥之不去的情绪，与极度抑郁或长期焦虑高度相关。',
    selfAwareness: '本人与周围人通常都心知肚明。',
  },
];

export const SELF_CHECK_STAGES = [
  {
    stage: '阶段 1：无镜自拍（训练本体感觉）',
    tips: [
      '严禁提前照镜子！现实社交中没有镜子，必须训练肌肉内在反馈。',
      '依次拍摄：常态、惊讶、恐惧、愤怒、厌恶、悲伤、快乐各 2 张（共 14+ 张）。',
      '诱发情绪三法：重现真实经历 → 想象触发情境 → 纯肌肉模仿制造。',
      '每拍完一张立即记录“预期情绪”与“自我感觉”，不要当时看成片。',
    ],
  },
  {
    stage: '阶段 2：第三方盲评（使用《附录 3》评判表）',
    tips: [
      '打乱顺序交给 3–10 位非最亲密的人评判，且故意不设“常态”选项（防止敷衍选常态而漏查天生情绪脸）。',
      '若常态照片被半数以上判为愤怒/恐惧/悲伤/厌恶，需用三区遮罩与书本第 3–8 章常态图逐区核对。',
      '若真实感受良好却无人看懂，属于“零表情者”；若多数一致判成另一种情绪，则高度疑似“心面不一者”。',
    ],
  },
  {
    stage: '阶段 3：手持镜子观察与分步模仿',
    tips: [
      '先不照镜子模仿图 10/21/29/41/49/59 的全区表情，再对镜核对并体会面部深部肌肉感觉。',
      '若全区难以模仿，拆解为“单眉 → 单眼 → 单下脸”逐区定格后叠加（步骤 6–9）。',
      '对表情复杂度越敏锐，对他人与自身情绪的感受力也越精准。',
    ],
  },
];
