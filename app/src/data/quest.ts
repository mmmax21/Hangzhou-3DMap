/**
 * 「寻回画卷」题库与知识卡（负责人：C）。
 *
 * 规矩：
 * - 诗句只用有确切出处的原句；出处写朝代、作者、篇名。不要让模型自行撰写诗句或史实。
 * - 每道题、每条知识点都填 source；没有核实的内容不要留在文件里。
 * - 选择题、诗句题的 answer 是 options 的下标；寻景题的 answer 是 landmarks.json 里的景点 id。
 * - 每关恰好 2 道题；关卡顺序就是闯关顺序，tourId 必须是 tourStops 中存在的景点 id。
 * - hint 只把孩子的目光引到知识卡或诗句上，不复述答案；explain 在答对之后才出现，可以讲原因。
 *
 * 五关的选择题和知识卡已全部换成核实过的内容，来源网址见文件末尾的「来源清单」。
 * 诗句题和寻景题的线索沿用 tour.ts 的诗句，出处已逐首复核。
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
        hint: '回到开始答题前那首诗：上句写晴天，下句写的是另一种天气。', explain: '晴天湖光好，雨天山色也奇。', source: '宋 · 苏轼《饮湖上初晴后雨》',
      },
      {
        id: 'sudi-choice', type: 'choice', prompt: '苏堤是哪位诗人修筑的？',
        options: ['苏轼', '白居易', '杨万里', '李白'], answer: 0,
        hint: '回到知识卡第一条：这条长堤是谁修的？', explain: '苏轼在杭州做知州时疏浚西湖，用挖出的湖泥和葑草筑成了这条长堤。', source: '杭州党史与地方志《「西湖十景」之苏堤春晓》',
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
        hint: '回到开始答题前那首诗：上句写莲叶，下句写的是什么？', explain: '碧绿的莲叶连到天边，荷花在阳光下格外红艳。', source: '宋 · 杨万里《晓出净慈寺送林子方》',
      },
      {
        id: 'quyuan-find', type: 'find', prompt: '「接天莲叶无穷碧」写的是西湖夏天的荷花。西湖哪一处景致以赏荷闻名？在沙盘上把它点出来。',
        answer: 'quyuan', hint: '知识卡第三条写了它的位置：苏堤最北边那座桥的西边，挨着岳王庙。', explain: '曲院风荷是西湖赏荷的胜地，园里的荷花池约有 38 亩。', source: '宋 · 杨万里《晓出净慈寺送林子方》；杭州党史与地方志《「西湖十景」之曲院风荷》',
      },
    ],
  },
  {
    tourId: 'leifeng',
    facts: [
      { text: '雷峰塔建在西湖南岸的夕照山上。夕阳西下时，塔影映在湖面上，这就是西湖十景之一的「雷峰夕照」。', source: '百度百科《雷峰夕照》' },
      { text: '雷峰塔原来叫「皇妃塔」。因为塔所在的山叫雷峰，后来人们就把它叫作「雷峰塔」。', source: '杭州网《雷峰夕照 人间天堂》' },
      { text: '雷峰塔在 1924 年 9 月 25 日倒塌，2002 年重建落成。', source: '百度百科《雷峰夕照》' },
    ],
    questions: [
      {
        id: 'leifeng-choice', type: 'choice', prompt: '雷峰塔位于西湖的哪一侧？',
        options: ['北岸', '南岸', '西岸', '湖心'], answer: 1,
        hint: '回到知识卡第一条：塔建在哪座山上？那座山在湖的哪一边？', explain: '雷峰塔建在西湖南岸的夕照山上，夕阳西下时塔影落在湖面上。', source: '百度百科《雷峰夕照》',
      },
      {
        id: 'leifeng-find', type: 'find', prompt: '「孤峰犹带夕阳红」写的是夕阳下的雷峰。雷峰上有一座塔，在沙盘上点出它。',
        answer: 'leifeng', hint: '它是湖边山上的一座塔，夕阳西下时塔影映在湖面上。', explain: '雷峰塔建在夕照山上，夕阳西下时塔影映在湖面，这就是「雷峰夕照」。', source: '元 · 尹廷高《雷峰夕照》',
      },
    ],
  },
  {
    tourId: 'santan',
    facts: [
      { text: '三潭印月是西湖十景之一，在西湖中部偏南的湖面上，和湖心亭、阮公墩并称「湖中三岛」，又叫「小瀛洲」。', source: '央视新闻（转中国人民银行官网）' },
      { text: '岛南的湖面上立着三座石塔，叫「三潭」。月明的夜里在塔里点上灯烛，灯光和月亮一起映在湖面上，所以叫「三潭印月」。', source: '百度百科《三潭印月》' },
      { text: '第五套人民币一元纸币的背面图案，就是三潭印月。', source: '央视新闻（转中国人民银行官网）' },
    ],
    questions: [
      {
        id: 'santan-choice', type: 'choice', prompt: '三潭印月的图案印在哪种日常物品上？',
        options: ['一元纸币的背面', '五元纸币的背面', '十元纸币的背面', '一百元纸币的背面'], answer: 0,
        hint: '回到知识卡第三条：它印在每天都会用到的东西上。', explain: '第五套人民币一元纸币的背面图案取自三潭印月。', source: '央视新闻（转中国人民银行官网）',
      },
      {
        id: 'santan-find', type: 'find', prompt: '「月点波心一颗珠」写的是西湖的月夜。西湖里哪一处景致以「印月」闻名？在沙盘上把它点出来。',
        answer: 'santan', hint: '它在湖中的小岛上，岛南的湖面上立着三座石塔。', explain: '三潭印月是西湖赏月的佳处，月夜塔中点灯，灯光与月影映在湖面上。', source: '唐 · 白居易《春题湖上》；央视新闻（转中国人民银行官网）',
      },
    ],
  },
  {
    tourId: 'duanqiao',
    facts: [
      { text: '断桥在白堤的东端，是西湖十景之一「断桥残雪」所在的地方。', source: '百度百科《断桥残雪》' },
      { text: '一般认为，冬天雪后，桥的阳面雪先融化，阴面还留着残雪，从高处远望，桥好像断了一样，所以叫「断桥残雪」。', source: '百度百科《断桥残雪》' },
      { text: '断桥因为民间传说《白蛇传》而闻名，相传白娘子和许仙就在这里相会。', source: '科普中国《西湖断桥》' },
    ],
    questions: [
      {
        id: 'duanqiao-choice', type: 'choice', prompt: '断桥和哪个民间传说有关？',
        options: ['白蛇传', '梁山伯与祝英台', '牛郎织女', '孟姜女'], answer: 0,
        hint: '回到知识卡第三条：断桥因为哪个民间传说而闻名？', explain: '民间传说《白蛇传》里，白娘子和许仙在断桥相会。', source: '科普中国《西湖断桥》',
      },
      {
        id: 'duanqiao-poem', type: 'poem', prompt: '「断桥荒藓涩」的下一句是？',
        options: ['空院落花深', '映日荷花别样红', '月点波心一颗珠', '淡妆浓抹总相宜'], answer: 0,
        hint: '回到开始答题前那首诗，接着上句往下读。', explain: '桥上长满青苔，空院子里落花堆得很深。', source: '唐 · 张祜《题杭州孤山寺》',
      },
    ],
  },
]

/**
 * 来源清单（核查用，2026-12-05 逐条查证）
 *
 * 诗句原文与出处
 * - 宋 · 苏轼《饮湖上初晴后雨》：水光潋滟晴方好，山色空蒙雨亦奇。欲把西湖比西子，淡妆浓抹总相宜。
 *   杭州党史与地方志「西湖山水诗词」 http://hangzhouds.org.cn/qiantang/info.aspx?itemid=3895&lcid=10
 * - 宋 · 杨万里《晓出净慈寺送林子方》：毕竟西湖六月中，风光不与四时同。接天莲叶无穷碧，映日荷花别样红。
 *   中央纪委国家监委网站 https://www.ccdi.gov.cn/lswh/shijian/202112/t20211206_255729.html
 * - 元 · 尹廷高《雷峰夕照》：烟光山色淡溟濛，千尺浮图兀倚空。湖上画船归欲尽，孤峰犹带夕阳红。
 *   杭州党史与地方志「雷峰夕照诗词」 http://www.hangzhouds.org.cn/qiantang/info.aspx?itemid=3887&lcid=10
 * - 唐 · 白居易《春题湖上》：湖上春来似画图，乱峰围绕水平铺。松排山面千重翠，月点波心一颗珠。
 *   杭州党史与地方志「白居易《春题湖上》」 http://hangzhouds.org.cn/shihuahangz/info.aspx?itemid=6929&page=38
 * - 唐 · 张祜《题杭州孤山寺》：楼台耸碧岑，一径入湖心。不雨山长润，无云水自阴。断桥荒藓涩，空院落花深。
 *   杭州政协网《人间蓬莱是孤山》 https://www.hzzx.gov.cn/hzzx/content/2010-10/26/content_5138390.htm
 *
 * 史实
 * - 苏堤（苏轼筑堤、六桥、桃柳、十景之首）：杭州党史与地方志《「西湖十景」之苏堤春晓》
 *   http://hangzhouds.org.cn/shihuahangz/info.aspx?itemid=6869&page=44
 * - 曲院风荷（麯院酿酒、康熙改名、跨虹桥之西、荷花池约 38 亩）：杭州党史与地方志《「西湖十景」之曲院风荷》
 *   http://hangzhouds.org.cn/shihuahangz/info.aspx?itemid=6974
 * - 雷峰塔（西湖南岸夕照山、皇妃塔与雷峰之名、1924 年倒塌、2002 年重建）：百度百科《雷峰夕照》
 *   https://baike.baidu.com/view/121640.html ；杭州网《雷峰夕照 人间天堂》
 *   https://hznews.hangzhou.com.cn/wghz/content/2024-09/26/content_8793006.htm
 * - 三潭印月（湖中三岛与小瀛洲、三座石塔与印月、一元纸币背面）：央视新闻（图案介绍整理自中国人民银行官网）
 *   https://m.news.cctv.com/2019/08/29/ARTIydmEZcHnWkEQBIiou9Yv190829.shtml ；百度百科《三潭印月》
 *   https://baike.baidu.com/item/三潭映月
 * - 断桥残雪（白堤东端、雪后阳面先融、《白蛇传》）：百度百科《断桥残雪》
 *   https://wapbaike.baidu.com/view/42710.htm ；科普中国《西湖断桥》
 *   https://www.kepuchina.cn/article/articleinfo?ar_id=344206&business_type=100
 *
 * 有意回避的说法
 * - 雷峰塔始建年份各来源不一致（975 年 / 977 年），没有写进内容。
 * - 「白堤是白居易修的」是常见误传，白沙堤早于白居易，内容里没有采用。
 * - 曲院风荷的方位各来源写法不一（西侧 / 北岸 / 西北岸），内容里只用「跨虹桥之西、岳王庙旁边」。
 */
