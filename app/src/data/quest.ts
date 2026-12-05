/**
 * 「寻回画卷」题库与知识卡（负责人：C）。
 *
 * 规矩：
 * - 诗句只用有确切出处的原句；出处写朝代、作者、篇名。不要让模型自行撰写诗句或史实。
 * - 每道题、每条知识点都填 source。标「【占位】」的内容必须在路演前替换并核查。
 * - 选择题、诗句题的 answer 是 options 的下标；寻景题的 answer 是 landmarks.json 里的景点 id。
 * - 每关恰好 2 道题；关卡顺序就是闯关顺序，tourId 必须是 tourStops 中存在的景点 id。
 *
 * 目前诗句题和寻景题的线索取自 tour.ts 里已核对出处的诗句；选择题和知识卡是占位。
 */
export type ChoiceQuestion = { id: string; type: 'choice' | 'poem'; prompt: string; options: string[]; answer: number; hint: string; explain: string; source: string }
export type FindQuestion = { id: string; type: 'find'; prompt: string; answer: string; hint: string; explain: string; source: string }
export type Question = ChoiceQuestion | FindQuestion

export type QuestStage = {
  /** 对应 tourStops 中的 id：镜头、诗句、昼夜和天气都复用导览的配置 */
  tourId: string
  /** 「你知道吗」知识卡，2–3 条；题目答案应能在这里或诗句里找到 */
  facts: { text: string; source: string }[]
  questions: [Question, Question]
}

const PLACEHOLDER = '【占位】待核实'

export const questStages: QuestStage[] = [
  {
    tourId: 'sudi',
    facts: [
      { text: '苏堤是北宋诗人苏轼修筑的。他到杭州做知州时，西湖已经淤塞，于是组织疏浚，把挖出来的湖泥和葑草堆成一条贯穿南北的长堤，后人叫它「苏公堤」，简称苏堤。', source: '杭州党史与地方志《「西湖十景」之苏堤春晓》' },
      { text: '苏堤上有六座桥，从南到北依次是映波、锁澜、望山、压堤、东浦、跨虹。', source: '杭州党史与地方志《「西湖十景」之苏堤春晓》' },
      { text: '堤上种着柳树和桃树，春天桃红柳绿。「苏堤春晓」在南宋时就被列为西湖十景之首。', source: '杭州党史与地方志《「西湖十景」之苏堤春晓》' },
    ],
    questions: [
      {
        id: 'sudi-poem', type: 'poem', prompt: '「水光潋滟晴方好」的下一句是？',
        options: ['山色空蒙雨亦奇', '映日荷花别样红', '淡妆浓抹总相宜', '月点波心一颗珠'], answer: 0,
        hint: '晴天之后，诗人写的是下雨时的山色。', explain: '晴天湖光好，雨天山色也奇。', source: '宋 · 苏轼《饮湖上初晴后雨》',
      },
      {
        id: 'sudi-choice', type: 'choice', prompt: '苏堤是哪位诗人修筑的？',
        options: ['苏轼', '白居易', '杨万里', '李白'], answer: 0,
        hint: '回到知识卡第一条：修堤的人既是诗人，也是当时杭州的知州。', explain: '苏轼在杭州做知州时疏浚西湖，用挖出的湖泥和葑草筑成了这条长堤。', source: '杭州党史与地方志《「西湖十景」之苏堤春晓》',
      },
    ],
  },
  {
    tourId: 'quyuan',
    facts: [
      { text: '「曲院」原来写作「麯院」，是南宋时酿造官酒的作坊。这里荷花多，夏天风一吹满院荷香，于是得名「麯院荷风」。', source: '杭州党史与地方志《「西湖十景」之曲院风荷》' },
      { text: '清代康熙皇帝把「麯院荷风」改成了「曲院风荷」，这个名字一直用到今天。', source: '杭州党史与地方志《「西湖十景」之曲院风荷》' },
      { text: '今天的曲院风荷在苏堤北端跨虹桥的西边、岳王庙旁边，是一座以荷花和酒文化为主题的园林，荷花池约有 38 亩。', source: '杭州党史与地方志《「西湖十景」之曲院风荷》' },
    ],
    questions: [
      {
        id: 'quyuan-poem', type: 'poem', prompt: '「接天莲叶无穷碧」的下一句是？',
        options: ['孤峰犹带夕阳红', '映日荷花别样红', '山色空蒙雨亦奇', '乱峰围绕水平铺'], answer: 1,
        hint: '上句写莲叶，下句写什么花？', explain: '碧绿的莲叶连到天边，荷花在阳光下格外红艳。', source: '宋 · 杨万里《晓出净慈寺送林子方》',
      },
      {
        id: 'quyuan-find', type: 'find', prompt: '「接天莲叶无穷碧」写的是西湖夏天的荷花。西湖哪一处景致以赏荷闻名？在沙盘上把它点出来。',
        answer: 'quyuan', hint: '它在苏堤最北边那座桥的西边，挨着岳王庙。', explain: '曲院风荷是西湖赏荷的胜地，园里的荷花池约有 38 亩。', source: '宋 · 杨万里《晓出净慈寺送林子方》；杭州党史与地方志《「西湖十景」之曲院风荷》',
      },
    ],
  },
  {
    tourId: 'leifeng',
    facts: [
      { text: '【占位】雷峰塔所在的山与名称由来。', source: PLACEHOLDER },
      { text: '【占位】雷峰塔倒塌与重建的年份。', source: PLACEHOLDER },
    ],
    questions: [
      {
        id: 'leifeng-choice', type: 'choice', prompt: '【占位】雷峰塔位于西湖的哪一侧？',
        options: ['北岸', '南岸', '西岸', '湖心'], answer: 1,
        hint: '【占位】看看知识卡第一条。', explain: '【占位】请补充解析。', source: PLACEHOLDER,
      },
      {
        id: 'leifeng-find', type: 'find', prompt: '「孤峰犹带夕阳红」——孤峰上有一座塔。在沙盘上点出它。',
        answer: 'leifeng', hint: '夕阳从西边照来，找湖南岸山上的塔。', explain: '雷峰夕照是西湖十景之一。', source: '元 · 尹廷高《雷峰夕照》',
      },
    ],
  },
  {
    tourId: 'santan',
    facts: [
      { text: '【占位】三潭印月三座石塔的作用。', source: PLACEHOLDER },
      { text: '【占位】三潭印月出现在哪种日常物品上。', source: PLACEHOLDER },
    ],
    questions: [
      {
        id: 'santan-choice', type: 'choice', prompt: '【占位】三潭印月的湖中有几座石塔？',
        options: ['一座', '两座', '三座', '五座'], answer: 2,
        hint: '【占位】名字里就有答案。', explain: '【占位】请补充解析。', source: PLACEHOLDER,
      },
      {
        id: 'santan-find', type: 'find', prompt: '「月点波心一颗珠」——在沙盘上点出湖中这处赏月的地方。',
        answer: 'santan', hint: '它在湖中的小岛上，水里立着石塔。', explain: '三潭印月在西湖中的小瀛洲一带。', source: '唐 · 白居易《春题湖上》',
      },
    ],
  },
  {
    tourId: 'duanqiao',
    facts: [
      { text: '【占位】断桥与哪个民间传说有关。', source: PLACEHOLDER },
      { text: '【占位】「断桥残雪」为什么叫断桥。', source: PLACEHOLDER },
    ],
    questions: [
      {
        id: 'duanqiao-choice', type: 'choice', prompt: '【占位】断桥和哪个民间传说有关？',
        options: ['白蛇传', '梁山伯与祝英台', '牛郎织女', '孟姜女'], answer: 0,
        hint: '【占位】看看知识卡第一条。', explain: '【占位】请补充解析。', source: PLACEHOLDER,
      },
      {
        id: 'duanqiao-poem', type: 'poem', prompt: '「断桥荒藓涩」的下一句是？',
        options: ['空院落花深', '映日荷花别样红', '月点波心一颗珠', '淡妆浓抹总相宜'], answer: 0,
        hint: '上句写桥上的苔藓，下句写院子里的落花。', explain: '桥上苔藓斑驳，空院落花堆积。', source: '唐 · 张祜《题杭州孤山寺》',
      },
    ],
  },
]
