/**
 * 乐乐拼音机 - 标准汉语拼音数据库
 * 严格遵循教育部《汉语拼音方案》与小学语文标准呼读音、标调规则与拼读规则
 */

window.PINYIN_DATA = (function () {
  // 23个声母（对应机器橙色区，按图片顺序排列）
  const INITIALS = [
    { id: 'b', label: 'b', speechChar: '玻', rhyme: '右下半圆 b b b，听广播', tip: '双唇紧闭，突然放开，气流轻短不送气', exampleChar: '八', exampleWord: '爸爸', examplePinyin: 'bà ba' },
    { id: 'p', label: 'p', speechChar: '坡', rhyme: '右上半圆 p p p，爬山坡', tip: '双唇紧闭，突然放开，送出较强气流', exampleChar: '爬', exampleWord: '泼水', examplePinyin: 'pō shuǐ' },
    { id: 'm', label: 'm', speechChar: '摸', rhyme: '两个门洞 m m m，摸一摸', tip: '双唇紧闭，气流从鼻腔出来，声带振动', exampleChar: '妈', exampleWord: '妈妈', examplePinyin: 'mā ma' },
    { id: 'f', label: 'f', speechChar: '佛', rhyme: '一根拐棍 f f f，大佛像', tip: '上齿轻触下唇，气流从缝隙中摩擦而出', exampleChar: '飞', exampleWord: '飞机', examplePinyin: 'fēi jī' },
    { id: 'd', label: 'd', speechChar: '得', rhyme: '左下半圆 d d d，马蹄声', tip: '舌尖抵住上齿龈，突然放开，轻短不送气', exampleChar: '大', exampleWord: '大米', examplePinyin: 'dà mǐ' },
    { id: 't', label: 't', speechChar: '特', rhyme: '一把雨伞 t t t，真特别', tip: '舌尖抵住上齿龈，突然放开，送出较强气流', exampleChar: '他', exampleWord: '太阳', examplePinyin: 'tài yáng' },
    { id: 'n', label: 'n', speechChar: '讷', rhyme: '一个门洞 n n n，小哪吒', tip: '舌尖抵住上齿龈，气流从鼻腔出来，声带振动', exampleChar: '你', exampleWord: '牛奶', examplePinyin: 'niú nǎi' },
    { id: 'l', label: 'l', speechChar: '勒', rhyme: '一根小棍 l l l，真快乐', tip: '舌尖抵住上齿龈，气流从舌头两边流出', exampleChar: '乐', exampleWord: '快乐', examplePinyin: 'kuài lè' },

    { id: 'g', label: 'g', speechChar: '哥', rhyme: '9字加弯 g g g，小白鸽', tip: '舌根抬起抵住软腭，突然放开，轻短不送气', exampleChar: '哥', exampleWord: '哥哥', examplePinyin: 'gē ge' },
    { id: 'k', label: 'k', speechChar: '科', rhyme: '一挺机枪 k k k，小蝌蚪', tip: '舌根抬起抵住软腭，突然放开，送出强气流', exampleChar: '看', exampleWord: '科学', examplePinyin: 'kē xué' },
    { id: 'h', label: 'h', speechChar: '喝', rhyme: '一把椅子 h h h，喝口水', tip: '舌根靠近软腭留缝隙，气流摩擦而出', exampleChar: '好', exampleWord: '喝水', examplePinyin: 'hē shuǐ' },
    { id: 'j', label: 'j', speechChar: '基', rhyme: '竖弯加点 j j j，小母鸡', tip: '舌面前部抵住硬腭，突然放开，轻短不送气', exampleChar: '家', exampleWord: '小鸡', examplePinyin: 'xiǎo jī' },
    { id: 'q', label: 'q', speechChar: '欺', rhyme: '左上半圆 q q q，七个球', tip: '舌面前部抵住硬腭，放开时送出较强气流', exampleChar: '七', exampleWord: '气球', examplePinyin: 'qì qiú' },
    { id: 'x', label: 'x', speechChar: '希', rhyme: '一个大叉 x x x，切西瓜', tip: '舌面前部靠近硬腭，气流从缝隙摩擦而出', exampleChar: '西', exampleWord: '西瓜', examplePinyin: 'xī guā' },
    { id: 'zh', label: 'zh', speechChar: '知', rhyme: 'z加小椅 zh zh zh，织毛衣', tip: '舌尖翘起抵住硬腭前部，不送气，翘舌音', exampleChar: '中', exampleWord: '知道', examplePinyin: 'zhī dào' },
    { id: 'ch', label: 'ch', speechChar: '吃', rhyme: 'c加小椅 ch ch ch，吃苹果', tip: '舌尖翘起抵住硬腭前部，送出强气流，翘舌音', exampleChar: '吃', exampleWord: '吃饭', examplePinyin: 'chī fàn' },

    { id: 'sh', label: 'sh', speechChar: '诗', rhyme: 's加小椅 sh sh sh，小狮子', tip: '舌尖翘起靠近硬腭前部，气流摩擦而出，翘舌音', exampleChar: '书', exampleWord: '老师', examplePinyin: 'lǎo shī' },
    { id: 'r', label: 'r', speechChar: '日', rhyme: '一轮红日 r r r，小幼苗', tip: '舌尖翘起靠近硬腭，声带振动摩擦发音', exampleChar: '日', exampleWord: '日出', examplePinyin: 'rì chū' },
    { id: 'z', label: 'z', speechChar: '资', rhyme: '像个2字 z z z，写汉字', tip: '舌尖平伸抵住上齿背，不送气，平舌音', exampleChar: '字', exampleWord: '写字', examplePinyin: 'xiě zì' },
    { id: 'c', label: 'c', speechChar: '雌', rhyme: '半个圆圈 c c c，小刺猬', tip: '舌尖平伸抵住上齿背，送出强气流，平舌音', exampleChar: '草', exampleWord: '刺猬', examplePinyin: 'cì wei' },
    { id: 's', label: 's', speechChar: '思', rhyme: '半个8字 s s s，吐蚕丝', tip: '舌尖平伸靠近上齿背，气流摩擦而出，平舌音', exampleChar: '四', exampleWord: '思考', examplePinyin: 'sī kǎo' },
    { id: 'y', label: 'y', speechChar: '衣', rhyme: '像个树杈 y y y，穿新衣', tip: '舌面抬高靠近硬腭，声音响亮如“衣”', exampleChar: '衣', exampleWord: '衣服', examplePinyin: 'yī fu' },
    { id: 'w', label: 'w', speechChar: '乌', rhyme: '一座屋顶 w w w，小乌鸦', tip: '双唇拢圆向前突出，声音响亮如“乌”', exampleChar: '我', exampleWord: '乌云', examplePinyin: 'wū yún' },
  ];

  // 24个韵母（对应机器蓝色区，按图片顺序排列；i、u、ü 标记为介母）
  const FINALS = [
    { id: 'a', label: 'a', category: '单韵母', isMedial: false, tones: ['ā', 'á', 'ǎ', 'à'], toneChars: ['啊', '嗄', '啊', '啊'], speechChar: '啊', rhyme: '张大嘴巴 a a a，公鸡叫', tip: '嘴巴张大，舌头居中放平，声音响亮', exampleChar: '啊', exampleWord: '阿姨', examplePinyin: 'ā yí' },
    { id: 'o', label: 'o', category: '单韵母', isMedial: false, tones: ['ō', 'ó', 'ǒ', 'ò'], toneChars: ['喔', '哦', '嚄', '哦'], speechChar: '喔', rhyme: '圆圆嘴巴 o o o，喔喔啼', tip: '嘴唇拢圆，舌头向后缩，舌面后部隆起', exampleChar: '喔', exampleWord: '喔喔', examplePinyin: 'ō ō' },
    { id: 'e', label: 'e', category: '单韵母', isMedial: false, tones: ['ē', 'é', 'ě', 'è'], toneChars: ['婀', '鹅', '噁', '饿'], speechChar: '婀', rhyme: '扁扁嘴巴 e e e，大白鹅', tip: '嘴角向两边展开成扁形，舌头后缩', exampleChar: '鹅', exampleWord: '白鹅', examplePinyin: 'bái é' },
    { id: 'i', label: 'i', category: '单韵母', isMedial: true, tones: ['ī', 'í', 'ǐ', 'ì'], toneChars: ['衣', '移', '椅', '意'], speechChar: '衣', rhyme: '牙齿对齐 i i i，穿花衣', tip: '嘴角向两边展开，上下齿对齐，可作介母', exampleChar: '衣', exampleWord: '衣服', examplePinyin: 'yī fu' },
    { id: 'u', label: 'u', category: '单韵母', isMedial: true, tones: ['ū', 'ú', 'ǔ', 'ù'], toneChars: ['乌', '吴', '五', '物'], speechChar: '乌', rhyme: '嘴巴突出 u u u，小乌龟', tip: '双唇拢圆留一小孔向前突出，可作介母', exampleChar: '乌', exampleWord: '乌龟', examplePinyin: 'wū guī' },
    { id: 'ü', label: 'ü', category: '单韵母', isMedial: true, tones: ['ǖ', 'ǘ', 'ǚ', 'ǜ'], toneChars: ['迂', '鱼', '雨', '玉'], speechChar: '迂', rhyme: '嘴吹口哨 ü ü ü，小金鱼', tip: '双唇撮圆像吹笛子，舌尖抵下齿背，可作介母', exampleChar: '鱼', exampleWord: '金鱼', examplePinyin: 'jīn yú' },
    { id: 'ai', label: 'ai', category: '复韵母', isMedial: false, tones: ['āi', 'ái', 'ǎi', 'ài'], toneChars: ['哀', '癌', '矮', '爱'], speechChar: '哀', rhyme: 'a在前i在后，挨在一起 ai ai ai', tip: '先发a音，口形很快滑向i音', exampleChar: '爱', exampleWord: '爱心', examplePinyin: 'ài xīn' },
    { id: 'ei', label: 'ei', category: '复韵母', isMedial: false, tones: ['ēi', 'éi', 'ěi', 'èi'], toneChars: ['诶', '欸', '欸', '欸'], speechChar: '诶', rhyme: 'e在前i在后，用力拔萝卜 ei ei ei', tip: '先发e音，口形很快向i滑动', exampleChar: '飞', exampleWord: '水杯', examplePinyin: 'shuǐ bēi' },

    { id: 'ui', label: 'ui', category: '复韵母', isMedial: false, tones: ['uī', 'uí', 'uǐ', 'uì'], toneChars: ['威', '围', '伟', '位'], speechChar: '威', rhyme: 'u在前i在后，围上围巾 ui ui ui', tip: '先发u音，迅速滑向ei音，标调标在i上', exampleChar: '水', exampleWord: '围巾', examplePinyin: 'wéi jīn' },
    { id: 'ao', label: 'ao', category: '复韵母', isMedial: false, tones: ['āo', 'áo', 'ǎo', 'ào'], toneChars: ['凹', '熬', '袄', '奥'], speechChar: '凹', rhyme: 'a在前o在后，身穿棉袄 ao ao ao', tip: '先发响亮的a，口形逐渐收圆滑向o/u', exampleChar: '袄', exampleWord: '棉袄', examplePinyin: 'mián ǎo' },
    { id: 'ou', label: 'ou', category: '复韵母', isMedial: false, tones: ['ōu', 'óu', 'ǒu', 'òu'], toneChars: ['欧', '偶', '偶', '沤'], speechChar: '欧', rhyme: 'o在前u在后，一只海鸥 ou ou ou', tip: '先发o音，嘴唇渐收圆滑向u音', exampleChar: '鸥', exampleWord: '海鸥', examplePinyin: 'hǎi ōu' },
    { id: 'iu', label: 'iu', category: '复韵母', isMedial: false, tones: ['iū', 'iú', 'iǔ', 'iù'], toneChars: ['优', '油', '友', '又'], speechChar: '优', rhyme: 'i在前u在后，快乐游泳 iu iu iu', tip: '先发i音，迅速滑向ou音，标调标在u上', exampleChar: '优', exampleWord: '优秀', examplePinyin: 'yōu xiù' },
    { id: 'ie', label: 'ie', category: '复韵母', isMedial: false, tones: ['iē', 'ié', 'iě', 'iè'], toneChars: ['耶', '爷', '也', '夜'], speechChar: '耶', rhyme: 'i在前e在后，一片树叶 ie ie ie', tip: '先发轻短的i，迅速滑向响亮的ê音', exampleChar: '叶', exampleWord: '树叶', examplePinyin: 'shù yè' },
    { id: 'üe', label: 'üe', category: '复韵母', isMedial: false, tones: ['üē', 'üé', 'üě', 'üè'], toneChars: ['约', '月', '月', '月'], speechChar: '约', rhyme: 'ü在前e在后，弯弯月亮 üe üe üe', tip: '先发轻短的ü，迅速滑向ê音', exampleChar: '月', exampleWord: '月亮', examplePinyin: 'yuè liang' },
    { id: 'er', label: 'er', category: '特殊韵母', isMedial: false, tones: ['ēr', 'ér', 'ěr', 'èr'], toneChars: ['儿', '儿', '耳', '二'], speechChar: '儿', rhyme: 'e和r手拉手，两只耳朵 er er er', tip: '特殊卷舌韵母，不能与声母相拼，独立成音节', exampleChar: '耳', exampleWord: '耳朵', examplePinyin: 'ěr duo' },
    { id: 'an', label: 'an', category: '前鼻韵母', isMedial: false, tones: ['ān', 'án', 'ǎn', 'àn'], toneChars: ['安', '安', '俺', '按'], speechChar: '安', rhyme: '天安门 an an an', tip: '先发a，舌尖逐渐向上齿龈移动，气流从鼻腔出', exampleChar: '安', exampleWord: '平安', examplePinyin: 'píng ān' },

    { id: 'en', label: 'en', category: '前鼻韵母', isMedial: false, tones: ['ēn', 'én', 'ěn', 'èn'], toneChars: ['恩', '恩', '嗯', '摁'], speechChar: '恩', rhyme: '摁门铃 en en en', tip: '先发e，舌尖抵上齿龈，气流从鼻腔出来', exampleChar: '恩', exampleWord: '感恩', examplePinyin: 'gǎn ēn' },
    { id: 'in', label: 'in', category: '前鼻韵母', isMedial: false, tones: ['īn', 'ín', 'ǐn', 'ìn'], toneChars: ['因', '银', '引', '印'], speechChar: '因', rhyme: '树荫下 in in in', tip: '先发i，舌尖抬起抵住上齿龈，鼻音收尾', exampleChar: '音', exampleWord: '音乐', examplePinyin: 'yīn yuè' },
    { id: 'un', label: 'un', category: '前鼻韵母', isMedial: false, tones: ['ūn', 'ún', 'ǔn', 'ùn'], toneChars: ['温', '文', '稳', '问'], speechChar: '温', rhyme: '温度计 un un un', tip: '由u迅速滑向en，舌尖抵上齿龈收鼻音', exampleChar: '温', exampleWord: '温暖', examplePinyin: 'wēn nuǎn' },
    { id: 'ün', label: 'ün', category: '前鼻韵母', isMedial: false, tones: ['ǖn', 'ǘn', 'ǚn', 'ǜn'], toneChars: ['晕', '云', '允', '运'], speechChar: '晕', rhyme: '白云飘 ün ün ün', tip: '先发ü，舌尖抵住上齿龈，气流从鼻腔出', exampleChar: '云', exampleWord: '白云', examplePinyin: 'bái yún' },
    { id: 'ang', label: 'ang', category: '后鼻韵母', isMedial: false, tones: ['āng', 'áng', 'ǎng', 'àng'], toneChars: ['肮', '昂', '昂', '盎'], speechChar: '昂', rhyme: '昂起头 ang ang ang', tip: '先发后a，舌根抬起抵住软腭，后鼻音共鸣', exampleChar: '昂', exampleWord: '高昂', examplePinyin: 'gāo áng' },
    { id: 'eng', label: 'eng', category: '后鼻韵母', isMedial: false, tones: ['ēng', 'éng', 'ěng', 'èng'], toneChars: ['鞥', '鞥', '鞥', '鞥'], speechChar: '鞥', rhyme: '小台灯 eng eng eng', tip: '先发e，舌根迅速抵住软腭，发后鼻音ng', exampleChar: '风', exampleWord: '台灯', examplePinyin: 'tái dēng' },
    { id: 'ing', label: 'ing', category: '后鼻韵母', isMedial: false, tones: ['īng', 'íng', 'ǐng', 'ìng'], toneChars: ['英', '迎', '影', '硬'], speechChar: '英', rhyme: '猫头鹰 ing ing ing', tip: '先发i，舌根抬起抵住软腭，发后鼻音ng', exampleChar: '星', exampleWord: '星星', examplePinyin: 'xīng xing' },
    { id: 'ong', label: 'ong', category: '后鼻韵母', isMedial: false, tones: ['ōng', 'óng', 'ǒng', 'òng'], toneChars: ['翁', '翁', '翁', '翁'], speechChar: '翁', rhyme: '小闹钟 ong ong ong', tip: '嘴唇拢圆发o/u，舌根抵住软腭发后鼻音', exampleChar: '东', exampleWord: '闹钟', examplePinyin: 'nào zhōng' },
  ];

  // 16个整体认读音节（对应机器深紫蓝色区，按图片顺序排列）
  const WHOLES = [
    { id: 'zhi', label: 'zhi', tones: ['zhī', 'zhí', 'zhǐ', 'zhì'], toneChars: ['知', '直', '纸', '志'], speechChar: '知', rhyme: '整体认读 zhi，织毛衣', tip: '直接认读，不要拼读，翘舌音', exampleChar: '知', exampleWord: '知道', examplePinyin: 'zhī dào' },
    { id: 'chi', label: 'chi', tones: ['chī', 'chí', 'chǐ', 'chì'], toneChars: ['吃', '池', '尺', '翅'], speechChar: '吃', rhyme: '整体认读 chi，吃西瓜', tip: '直接认读，不要拼读，翘舌送气音', exampleChar: '吃', exampleWord: '吃饭', examplePinyin: 'chī fàn' },
    { id: 'shi', label: 'shi', tones: ['shī', 'shí', 'shǐ', 'shì'], toneChars: ['诗', '石', '史', '是'], speechChar: '诗', rhyme: '整体认读 shi，小狮子', tip: '直接认读，不要拼读，翘舌音', exampleChar: '师', exampleWord: '老师', examplePinyin: 'lǎo shī' },
    { id: 'ri', label: 'ri', tones: ['rī', 'rí', 'rǐ', 'rì'], toneChars: ['日', '日', '日', '日'], speechChar: '日', rhyme: '整体认读 ri，红日升', tip: '直接认读，不要拼读，常读第四声“日”', exampleChar: '日', exampleWord: '太阳', examplePinyin: 'rì chū' },
    { id: 'zi', label: 'zi', tones: ['zī', 'zí', 'zǐ', 'zì'], toneChars: ['资', '资', '紫', '字'], speechChar: '资', rhyme: '整体认读 zi，写大字', tip: '直接认读，不要拼读，平舌音', exampleChar: '字', exampleWord: '汉字', examplePinyin: 'hàn zì' },
    { id: 'ci', label: 'ci', tones: ['cī', 'cí', 'cǐ', 'cì'], toneChars: ['雌', '词', '此', '次'], speechChar: '雌', rhyme: '整体认读 ci，小刺猬', tip: '直接认读，不要拼读，平舌送气音', exampleChar: '词', exampleWord: '词语', examplePinyin: 'cí yǔ' },
    { id: 'si', label: 'si', tones: ['sī', 'sí', 'sǐ', 'sì'], toneChars: ['思', '思', '死', '四'], speechChar: '思', rhyme: '整体认读 si，吐蚕丝', tip: '直接认读，不要拼读，平舌音', exampleChar: '四', exampleWord: '四季', examplePinyin: 'sì jì' },
    { id: 'yi', label: 'yi', tones: ['yī', 'yí', 'yǐ', 'yì'], toneChars: ['衣', '移', '椅', '意'], speechChar: '衣', rhyme: '大y带小i，整体认读 yi', tip: '大y和小i在一起，直接读“衣”', exampleChar: '一', exampleWord: '衣服', examplePinyin: 'yī fu' },

    { id: 'wu', label: 'wu', tones: ['wū', 'wú', 'wǔ', 'wù'], toneChars: ['乌', '吴', '五', '物'], speechChar: '乌', rhyme: '大w带小u，整体认读 wu', tip: '大w和小u在一起，直接读“乌”', exampleChar: '五', exampleWord: '乌鸦', examplePinyin: 'wū yā' },
    { id: 'yu', label: 'yu', tones: ['yū', 'yú', 'yǔ', 'yù'], toneChars: ['迂', '鱼', '雨', '玉'], speechChar: '迂', rhyme: '小ü见大y，擦掉眼泪笑嘻嘻', tip: 'ü遇到y去掉两点，仍然读ü的音', exampleChar: '鱼', exampleWord: '小鱼', examplePinyin: 'xiǎo yú' },
    { id: 'ye', label: 'ye', tones: ['yē', 'yé', 'yě', 'yè'], toneChars: ['耶', '爷', '也', '夜'], speechChar: '耶', rhyme: '整体认读 ye，大椰树', tip: '直接认读，不要拼读', exampleChar: '叶', exampleWord: '爷爷', examplePinyin: 'yé ye' },
    { id: 'yue', label: 'yue', tones: ['yuē', 'yué', 'yuě', 'yuè'], toneChars: ['约', '月', '月', '月'], speechChar: '约', rhyme: '整体认读 yue，弯弯月', tip: 'üe遇到y去掉两点，整体认读', exampleChar: '月', exampleWord: '月亮', examplePinyin: 'yuè liang' },
    { id: 'yuan', label: 'yuan', tones: ['yuān', 'yuán', 'yuǎn', 'yuàn'], toneChars: ['冤', '圆', '远', '院'], speechChar: '冤', rhyme: '整体认读 yuan，圆又圆', tip: '直接认读，不要拆开三拼', exampleChar: '圆', exampleWord: '圆形', examplePinyin: 'yuán xíng' },
    { id: 'yin', label: 'yin', tones: ['yīn', 'yín', 'yǐn', 'yìn'], toneChars: ['因', '银', '引', '印'], speechChar: '因', rhyme: '整体认读 yin，听音乐', tip: '大y带in，整体认读前鼻音', exampleChar: '音', exampleWord: '声音', examplePinyin: 'shēng yīn' },
    { id: 'yun', label: 'yun', tones: ['yūn', 'yún', 'yǔn', 'yùn'], toneChars: ['晕', '云', '允', '运'], speechChar: '晕', rhyme: '整体认读 yun，小白云', tip: 'ün遇到y去掉两点，整体认读', exampleChar: '云', exampleWord: '白云', examplePinyin: 'bái yún' },
    { id: 'ying', label: 'ying', tones: ['yīng', 'yíng', 'yǐng', 'yìng'], toneChars: ['英', '迎', '影', '硬'], speechChar: '英', rhyme: '整体认读 ying，雄鹰飞', tip: '大y带ing，整体认读后鼻音', exampleChar: '鹰', exampleWord: '英雄', examplePinyin: 'yīng xióng' },
  ];

  // 标准标调函数（依据《汉语拼音方案》：有a找a，没a找o e，i u并列标在后，i上标调点去掉）
  const TONE_MAP = {
    a: ['ā', 'á', 'ǎ', 'à'],
    o: ['ō', 'ó', 'ǒ', 'ò'],
    e: ['ē', 'é', 'ě', 'è'],
    i: ['ī', 'í', 'ǐ', 'ì'],
    u: ['ū', 'ú', 'ǔ', 'ù'],
    ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
  };

  function applyTone(syllable, toneNum) {
    if (!toneNum || toneNum < 1 || toneNum > 4) return syllable;
    const idx = toneNum - 1;
    if (syllable.includes('a')) return syllable.replace('a', TONE_MAP.a[idx]);
    if (syllable.includes('o')) return syllable.replace('o', TONE_MAP.o[idx]);
    if (syllable.includes('e')) return syllable.replace('e', TONE_MAP.e[idx]);
    if (syllable.includes('iu')) return syllable.replace('u', TONE_MAP.u[idx]);
    if (syllable.includes('ui')) return syllable.replace('i', TONE_MAP.i[idx]);
    if (syllable.includes('i')) return syllable.replace('i', TONE_MAP.i[idx]);
    if (syllable.includes('u')) return syllable.replace('u', TONE_MAP.u[idx]);
    if (syllable.includes('ü')) return syllable.replace('ü', TONE_MAP.ü[idx]);
    return syllable;
  }

  // 完整普通话合法音节表（含4声标准非多音常用汉字，用于精准发音与汉字提示）
  // 格式：syllable: [1声字, 2声字, 3声字, 4声字]（空字符串表示普通话中无此声调）
  const SYLLABLE_CHARS = {
    // 零声母
    a: ['啊', '嗄', '', ''],
    o: ['喔', '哦', '', ''],
    e: ['婀', '鹅', '噁', '饿'],
    ai: ['哀', '癌', '矮', '爱'],
    ei: ['诶', '', '', ''],
    ao: ['凹', '熬', '袄', '奥'],
    ou: ['欧', '', '偶', '沤'],
    an: ['安', '', '俺', '按'],
    en: ['恩', '', '', '摁'],
    ang: ['肮', '昂', '', '盎'],
    er: ['', '儿', '耳', '二'],
    // b
    ba: ['巴', '拔', '把', '爸'],
    bo: ['波', '脖', '跛', '薄'],
    bi: ['逼', '鼻', '笔', '必'],
    bu: ['逋', '脯', '补', '布'],
    bai: ['掰', '白', '百', '拜'],
    bei: ['杯', '', '北', '贝'],
    bao: ['包', '雹', '宝', '抱'],
    ban: ['班', '', '板', '半'],
    ben: ['奔', '', '本', '笨'],
    bang: ['帮', '', '榜', '棒'],
    beng: ['崩', '甭', '绷', '蹦'],
    bie: ['憋', '别', '瘪', '蹩'],
    biao: ['标', '', '表', '鳔'],
    bian: ['边', '', '扁', '变'],
    bin: ['宾', '', '', '鬓'],
    bing: ['冰', '', '饼', '病'],
    // p
    pa: ['趴', '爬', '', '怕'],
    po: ['坡', '婆', '叵', '破'],
    pi: ['批', '皮', '匹', '屁'],
    pu: ['扑', '葡', '普', '铺'],
    pai: ['拍', '排', '', '派'],
    pei: ['胚', '陪', '', '配'],
    pao: ['抛', '袍', '跑', '泡'],
    pou: ['剖', '', '掊', ''],
    pan: ['攀', '盘', '', '判'],
    pen: ['喷', '盆', '', ''],
    pang: ['乓', '旁', '膀', '胖'],
    peng: ['烹', '朋', '捧', '碰'],
    pie: ['撇', '', '撇', ''],
    piao: ['飘', '瓢', '漂', '票'],
    pian: ['偏', '便', '褊', '片'],
    pin: ['拼', '贫', '品', '聘'],
    ping: ['乒', '平', '', ''],
    // m
    ma: ['妈', '麻', '马', '骂'],
    mo: ['摸', '磨', '抹', '墨'],
    me: ['么', '', '', ''],
    mi: ['咪', '迷', '米', '蜜'],
    mu: ['', '模', '母', '木'],
    mai: ['', '埋', '买', '卖'],
    mei: ['', '梅', '美', '妹'],
    mao: ['猫', '毛', '卯', '帽'],
    mou: ['', '谋', '某', ''],
    man: ['蛮', '瞒', '满', '慢'],
    men: ['闷', '门', '', '闷'],
    mang: ['', '忙', '莽', ''],
    meng: ['蒙', '萌', '猛', '梦'],
    mie: ['咩', '', '', '灭'],
    miu: ['', '', '', '谬'],
    miao: ['喵', '苗', '秒', '妙'],
    mian: ['', '棉', '免', '面'],
    min: ['', '民', '敏', ''],
    ming: ['', '明', '茗', '命'],
    // f
    fa: ['发', '罚', '法', '珐'],
    fo: ['', '佛', '', ''],
    fu: ['夫', '福', '斧', '父'],
    fei: ['飞', '肥', '匪', '费'],
    fou: ['', '', '否', ''],
    fan: ['翻', '帆', '反', '饭'],
    fen: ['分', '坟', '粉', '份'],
    fang: ['方', '房', '访', '放'],
    feng: ['风', '逢', '讽', '凤'],
    // d
    da: ['搭', '答', '打', '大'],
    de: ['得', '德', '', ''],
    di: ['低', '笛', '底', '弟'],
    du: ['都', '读', '堵', '肚'],
    dai: ['呆', '', '歹', '带'],
    dei: ['', '', '得', ''],
    dao: ['刀', '', '岛', '到'],
    dou: ['兜', '', '抖', '豆'],
    dan: ['单', '', '胆', '蛋'],
    den: ['', '', '', '扽'],
    dang: ['当', '', '党', '荡'],
    deng: ['灯', '', '等', '凳'],
    dong: ['东', '', '懂', '动'],
    die: ['爹', '叠', '', ''],
    diu: ['丢', '', '', ''],
    diao: ['雕', '', '', '钓'],
    dian: ['颠', '', '点', '电'],
    ding: ['丁', '', '顶', '定'],
    duo: ['多', '夺', '朵', '跺'],
    dui: ['堆', '', '', '对'],
    duan: ['端', '', '短', '段'],
    dun: ['蹲', '', '盹', '盾'],
    // t
    ta: ['他', '', '塔', '踏'],
    te: ['', '', '', '特'],
    ti: ['梯', '提', '体', '替'],
    tu: ['秃', '图', '土', '兔'],
    tai: ['胎', '台', '', '太'],
    tao: ['涛', '桃', '讨', '套'],
    tou: ['偷', '头', '钭', '透'],
    tan: ['滩', '谈', '毯', '叹'],
    tang: ['汤', '糖', '躺', '烫'],
    teng: ['', '疼', '', ''],
    tong: ['通', '童', '桶', '痛'],
    tie: ['贴', '', '铁', '帖'],
    tiao: ['挑', '条', '挑', '跳'],
    tian: ['天', '甜', '舔', ''],
    ting: ['听', '停', '挺', ''],
    tuo: ['拖', '驼', '妥', '拓'],
    tui: ['推', '颓', '腿', '退'],
    tuan: ['湍', '团', '', ''],
    tun: ['吞', '屯', '', '褪'],
    // n
    na: ['那', '拿', '哪', '呐'],
    ne: ['讷', '', '', ''],
    ni: ['妮', '泥', '你', '逆'],
    nu: ['', '奴', '努', '怒'],
    nü: ['', '', '女', ''],
    nai: ['', '', '奶', '耐'],
    nei: ['', '', '馁', '内'],
    nao: ['孬', '挠', '脑', '闹'],
    nou: ['', '', '', '耨'],
    nan: ['囡', '南', '腩', '难'],
    nen: ['', '', '', '嫩'],
    nang: ['囔', '囊', '攮', ''],
    neng: ['', '能', '', ''],
    nong: ['', '农', '', '弄'],
    nie: ['捏', '', '', '镊'],
    niu: ['妞', '牛', '扭', '拗'],
    niao: ['', '', '鸟', '尿'],
    nian: ['蔫', '年', '碾', '念'],
    nin: ['', '您', '', ''],
    niang: ['', '娘', '', '酿'],
    ning: ['', '宁', '拧', '泞'],
    nuo: ['', '挪', '', '诺'],
    nuan: ['', '', '暖', ''],
    nüe: ['', '', '', '虐'],
    // l
    la: ['拉', '邋', '喇', '辣'],
    le: ['勒', '', '', '乐'],
    li: ['哩', '梨', '李', '力'],
    lu: ['撸', '炉', '鲁', '路'],
    lü: ['', '驴', '旅', '绿'],
    lai: ['', '来', '', '赖'],
    lei: ['勒', '雷', '蕾', '泪'],
    lao: ['捞', '劳', '老', '酪'],
    lou: ['搂', '楼', '篓', '漏'],
    lan: ['', '蓝', '懒', '烂'],
    lang: ['啷', '狼', '朗', '浪'],
    leng: ['棱', '愣', '冷', '愣'],
    long: ['龙', '龙', '拢', '弄'],
    lia: ['', '', '俩', ''],
    lie: ['咧', '', '裂', '列'],
    liu: ['溜', '流', '柳', '六'],
    liao: ['撩', '聊', '了', '料'],
    lian: ['', '连', '脸', '练'],
    lin: ['拎', '林', '凛', '吝'],
    liang: ['', '凉', '两', '亮'],
    ling: ['拎', '铃', '领', '令'],
    luo: ['啰', '萝', '裸', '落'],
    luan: ['', '峦', '卵', '乱'],
    lun: ['抡', '轮', '', '论'],
    lüe: ['', '', '', '略'],
    // g
    ga: ['嘎', '嘎', '尕', '尬'],
    ge: ['哥', '格', '葛', '个'],
    gu: ['姑', '古', '鼓', '故'],
    gai: ['该', '', '改', '盖'],
    gei: ['', '', '给', ''],
    gao: ['高', '', '搞', '告'],
    gou: ['勾', '', '狗', '够'],
    gan: ['干', '', '感', '赣'],
    gen: ['根', '哏', '艮', '亘'],
    gang: ['刚', '', '港', '杠'],
    geng: ['耕', '', '梗', '更'],
    gong: ['工', '', '拱', '共'],
    gua: ['瓜', '', '寡', '挂'],
    guo: ['锅', '国', '果', '过'],
    guai: ['乖', '', '拐', '怪'],
    gui: ['龟', '', '鬼', '贵'],
    guan: ['关', '', '管', '惯'],
    gun: ['', '', '滚', '棍'],
    guang: ['光', '', '广', '逛'],
    // k
    ka: ['咖', '', '卡', ''],
    ke: ['科', '壳', '可', '课'],
    ku: ['哭', '', '苦', '裤'],
    kai: ['开', '', '凯', '慨'],
    kao: ['尻', '', '烤', '靠'],
    kou: ['抠', '', '口', '扣'],
    kan: ['刊', '', '砍', '看'],
    ken: ['', '', '肯', '啃'],
    kang: ['康', '扛', '', '抗'],
    keng: ['坑', '', '', ''],
    kong: ['空', '', '恐', '控'],
    kua: ['夸', '', '垮', '跨'],
    kuo: ['', '', '', '阔'],
    kuai: ['', '', '蒯', '快'],
    kui: ['亏', '葵', '傀', '愧'],
    kuan: ['宽', '', '款', ''],
    kun: ['昆', '', '捆', '困'],
    kuang: ['筐', '狂', '', '矿'],
    // h
    ha: ['哈', '蛤', '哈', ''],
    he: ['喝', '河', '', '贺'],
    hu: ['呼', '湖', '虎', '户'],
    hai: ['嗨', '孩', '海', '害'],
    hei: ['黑', '', '', ''],
    hao: ['蒿', '豪', '好', '号'],
    hou: ['齁', '猴', '吼', '后'],
    han: ['酣', '寒', '喊', '汗'],
    hen: ['', '痕', '很', '恨'],
    hang: ['夯', '航', '', '巷'],
    heng: ['哼', '横', '', ''],
    hong: ['轰', '红', '哄', '哄'],
    hua: ['花', '滑', '', '画'],
    huo: ['豁', '活', '火', '货'],
    huai: ['', '怀', '', '坏'],
    hui: ['灰', '回', '毁', '会'],
    huan: ['欢', '环', '缓', '换'],
    hun: ['昏', '魂', '', '混'],
    huang: ['慌', '黄', '谎', '晃'],
    // j
    ji: ['鸡', '急', '几', '记'],
    ju: ['居', '菊', '举', '句'],
    jia: ['家', '夹', '甲', '架'],
    jie: ['接', '节', '姐', '借'],
    jiu: ['究', '', '九', '就'],
    jiao: ['交', '嚼', '脚', '叫'],
    jian: ['尖', '', '剪', '见'],
    jin: ['金', '', '紧', '近'],
    jiang: ['江', '', '讲', '降'],
    jing: ['京', '', '井', '静'],
    jiong: ['窘', '', '炯', ''],
    jue: ['撅', '决', '', '倔'],
    juan: ['捐', '', '卷', '倦'],
    jun: ['军', '', '', '俊'],
    // q
    qi: ['七', '齐', '起', '气'],
    qu: ['区', '渠', '取', '去'],
    qia: ['掐', '', '卡', '恰'],
    qie: ['切', '茄', '且', '怯'],
    qiu: ['秋', '球', '', ''],
    qiao: ['敲', '桥', '巧', '翘'],
    qian: ['千', '前', '浅', '欠'],
    qin: ['亲', '琴', '寝', '沁'],
    qiang: ['枪', '墙', '抢', '呛'],
    qing: ['青', '晴', '请', '庆'],
    qiong: ['', '穷', '', ''],
    que: ['缺', '瘸', '', '却'],
    quan: ['圈', '全', '犬', '劝'],
    qun: ['逡', '群', '', ''],
    // x
    xi: ['西', '习', '洗', '细'],
    xu: ['虚', '徐', '许', '续'],
    xia: ['虾', '霞', '', '下'],
    xie: ['些', '鞋', '写', '谢'],
    xiu: ['休', '', '朽', '秀'],
    xiao: ['消', '', '小', '笑'],
    xian: ['先', '闲', '显', '现'],
    xin: ['心', '', '', '信'],
    xiang: ['香', '祥', '想', '向'],
    xing: ['星', '行', '醒', '姓'],
    xiong: ['兄', '熊', '', ''],
    xue: ['靴', '学', '雪', '血'],
    xuan: ['宣', '悬', '选', '炫'],
    xun: ['勋', '寻', '', '训'],
    // zh
    zhi: ['知', '直', '纸', '志'],
    zha: ['渣', '炸', '眨', '榨'],
    zhe: ['遮', '折', '者', '这'],
    zhu: ['猪', '竹', '主', '住'],
    zhai: ['摘', '宅', '窄', '债'],
    zhei: ['', '', '', '这'],
    zhao: ['招', '着', '找', '照'],
    zhou: ['周', '轴', '肘', '昼'],
    zhan: ['沾', '', '展', '站'],
    zhen: ['真', '', '枕', '阵'],
    zhang: ['张', '', '掌', '丈'],
    zheng: ['争', '', '整', '正'],
    zhong: ['中', '', '肿', '重'],
    zhua: ['抓', '', '爪', ''],
    zhuo: ['桌', '捉', '', ''],
    zhuai: ['拽', '', '拽', '拽'],
    zhui: ['追', '', '', '坠'],
    zhuan: ['专', '', '转', '赚'],
    zhun: ['屯', '', '准', ''],
    zhuang: ['装', '', '', '壮'],
    // ch
    chi: ['吃', '池', '尺', '翅'],
    cha: ['叉', '茶', '衩', '岔'],
    che: ['车', '', '扯', '彻'],
    chu: ['初', '除', '楚', '处'],
    chai: ['拆', '柴', '', ''],
    chao: ['超', '朝', '炒', ''],
    chou: ['抽', '愁', '丑', '臭'],
    chan: ['搀', '蝉', '产', '颤'],
    chen: ['嗔', '陈', '', '衬'],
    chang: ['昌', '长', '厂', '唱'],
    cheng: ['撑', '成', '逞', '秤'],
    chong: ['冲', '虫', '宠', '冲'],
    chua: ['歘', '', '', ''],
    chuo: ['戳', '', '', '辍'],
    chuai: ['揣', '', '揣', '踹'],
    chui: ['吹', '垂', '', ''],
    chuan: ['川', '船', '喘', '串'],
    chun: ['春', '纯', '蠢', ''],
    chuang: ['窗', '床', '闯', '创'],
    // sh
    shi: ['诗', '石', '史', '是'],
    sha: ['沙', '', '傻', '厦'],
    she: ['奢', '蛇', '舍', '社'],
    shu: ['书', '熟', '鼠', '树'],
    shai: ['筛', '', '', '晒'],
    shei: ['', '谁', '', ''],
    shao: ['烧', '勺', '少', '哨'],
    shou: ['收', '熟', '手', '瘦'],
    shan: ['山', '', '闪', '扇'],
    shen: ['身', '神', '婶', '慎'],
    shang: ['商', '', '赏', '上'],
    sheng: ['生', '绳', '省', '胜'],
    shua: ['刷', '', '耍', ''],
    shuo: ['说', '', '', '硕'],
    shuai: ['摔', '', '甩', '帅'],
    shui: ['', '谁', '水', '睡'],
    shuan: ['栓', '', '', '涮'],
    shun: ['', '', '吮', '顺'],
    shuang: ['双', '', '爽', ''],
    // r
    ri: ['', '', '', '日'],
    re: ['', '', '惹', '热'],
    ru: ['', '如', '乳', '入'],
    rao: ['', '饶', '扰', '绕'],
    rou: ['', '柔', '', '肉'],
    ran: ['', '然', '染', ''],
    ren: ['', '人', '忍', '认'],
    rang: ['嚷', '瓤', '壤', '让'],
    reng: ['扔', '仍', '', ''],
    rong: ['', '荣', '冗', ''],
    ruo: ['', '', '', '弱'],
    rui: ['', '', '蕊', '瑞'],
    ruan: ['', '', '软', ''],
    run: ['', '', '', '润'],
    // z
    zi: ['资', '', '紫', '字'],
    za: ['扎', '砸', '', ''],
    ze: ['', '则', '', '仄'],
    zu: ['租', '足', '组', ''],
    zai: ['灾', '', '宰', '在'],
    zei: ['', '贼', '', ''],
    zao: ['遭', '凿', '早', '造'],
    zou: ['邹', '', '走', '奏'],
    zan: ['簪', '咱', '攒', '赞'],
    zen: ['', '', '怎', ''],
    zang: ['脏', '', '', '葬'],
    zeng: ['增', '', '', '赠'],
    zong: ['宗', '', '总', '纵'],
    zuo: ['作', '昨', '左', '坐'],
    zui: ['', '', '嘴', '最'],
    zuan: ['钻', '', '纂', '钻'],
    zun: ['尊', '', '', ''],
    // c
    ci: ['雌', '词', '此', '次'],
    ca: ['擦', '', '', ''],
    ce: ['', '', '', '测'],
    cu: ['粗', '', '', '醋'],
    cai: ['猜', '才', '彩', '菜'],
    cao: ['操', '曹', '草', ''],
    cou: ['', '', '', '凑'],
    can: ['餐', '残', '惨', '灿'],
    cen: ['参', '岑', '', ''],
    cang: ['仓', '藏', '', ''],
    ceng: ['曾', '层', '', '蹭'],
    cong: ['聪', '从', '', ''],
    cuo: ['搓', '座', '', '错'],
    cui: ['催', '', '', '脆'],
    cuan: ['蹿', '攒', '', '窜'],
    cun: ['村', '存', '寸', '寸'],
    // s
    si: ['思', '', '死', '四'],
    sa: ['撒', '', '洒', '萨'],
    se: ['', '', '', '色'],
    su: ['苏', '俗', '', '素'],
    sai: ['腮', '', '', '赛'],
    sao: ['骚', '', '扫', ''],
    sou: ['搜', '', '叟', ''],
    san: ['三', '', '伞', '散'],
    sen: ['森', '', '', ''],
    sang: ['桑', '', '嗓', '丧'],
    seng: ['僧', '', '', ''],
    song: ['松', '', '耸', '送'],
    suo: ['缩', '', '所', ''],
    sui: ['虽', '随', '髓', '岁'],
    suan: ['酸', '', '', '算'],
    sun: ['孙', '', '损', ''],
    // y
    yi: ['衣', '移', '椅', '意'],
    ya: ['鸭', '牙', '哑', '亚'],
    yo: ['哟', '', '', ''],
    ye: ['耶', '爷', '也', '夜'],
    yu: ['迂', '鱼', '雨', '玉'],
    yai: ['', '崖', '', ''],
    yao: ['腰', '摇', '咬', '要'],
    you: ['优', '油', '友', '又'],
    yan: ['烟', '盐', '眼', '燕'],
    yin: ['因', '银', '引', '印'],
    yang: ['央', '羊', '养', '样'],
    ying: ['英', '迎', '影', '硬'],
    yong: ['拥', '', '永', '用'],
    yue: ['约', '', '', '月'],
    yuan: ['冤', '圆', '远', '院'],
    yun: ['晕', '云', '允', '运'],
    // w
    wu: ['乌', '吴', '五', '物'],
    wa: ['蛙', '娃', '瓦', '袜'],
    wo: ['窝', '', '我', '卧'],
    wai: ['歪', '', '崴', '外'],
    wei: ['威', '围', '伟', '位'],
    wan: ['弯', '玩', '碗', '万'],
    wen: ['温', '文', '稳', '问'],
    wang: ['汪', '王', '网', '忘'],
    weng: ['翁', '', '嗡', '瓮'],
  };

  /**
   * 自由双拼合并规则 (声母 + 韵母)
   * 返回 { valid, syllable, note }
   */
  function combineShuangpin(initial, final) {
    // 特殊规则：j, q, x, y 遇到 ü / üe / ün 时去掉两点
    let syl = initial + final;
    let note = '';

    if (['j', 'q', 'x', 'y'].includes(initial) && final.startsWith('ü')) {
      syl = initial + final.replace('ü', 'u');
      note = `小ü见${initial}，去掉两点还读ü`;
    } else if (initial === 'y' && ['i', 'in', 'ing'].includes(final)) {
      syl = 'y' + final;
      note = '整体认读音节';
    } else if (initial === 'y' && final === 'ie') {
      syl = 'ye';
      note = '整体认读音节 ye';
    } else if (initial === 'w' && final === 'u') {
      syl = 'wu';
      note = '整体认读音节 wu';
    } else if (initial === 'w' && final === 'ui') {
      syl = 'wei';
      note = 'w与ui相拼写作 wei';
    } else if (initial === 'w' && final === 'un') {
      syl = 'wen';
      note = 'w与un相拼写作 wen';
    } else if (initial === 'w' && final === 'ong') {
      syl = 'weng';
      note = 'w与ong相拼写作 weng';
    } else if (initial === 'y' && final === 'iu') {
      syl = 'you';
      note = 'y与iu相拼写作 you';
    } else if (initial === 'y' && final === 'ou') {
      syl = 'you';
    }

    if (SYLLABLE_CHARS[syl]) {
      return { valid: true, syllable: syl, note };
    }
    return { valid: false, syllable: syl, note: `${initial} 和 ${final} 不能直接双拼哦` };
  }

  /**
   * 自由三拼合并规则 (声母 + 介母 i/u/ü + 韵母)
   */
  function combineSanpin(initial, medial, final) {
    let syl = initial + medial + final;
    let note = '';

    if (['j', 'q', 'x'].includes(initial) && medial === 'ü' && final === 'an') {
      syl = initial + 'uan';
      note = `小ü见${initial}，去掉两点还读ü`;
    } else if (initial === 'y' && medial === 'ü' && final === 'an') {
      syl = 'yuan';
      note = '整体认读音节 yuan';
    }

    // 避免与双拼重复（三拼的韵母通常是 a, o, ai, ao, an, ang, ong）
    if (SYLLABLE_CHARS[syl] && ['i', 'u', 'ü'].includes(medial)) {
      return { valid: true, syllable: syl, note: note || `声轻介快韵母响，三音连读很顺当` };
    }
    return { valid: false, syllable: syl, note: `${initial} + ${medial} + ${final} 不是标准三拼音节哦` };
  }

  // 古诗内容（带拼音）
  const POEMS = [
    {
      title: '静夜思',
      author: '唐 · 李白',
      lines: [
        { text: '床前明月光', pinyin: 'chuáng qián míng yuè guāng' },
        { text: '疑是地上霜', pinyin: 'yí shì dì shàng shuāng' },
        { text: '举头望明月', pinyin: 'jǔ tóu wàng míng yuè' },
        { text: '低头思故乡', pinyin: 'dī tóu sī gù xiāng' },
      ],
    },
    {
      title: '咏鹅',
      author: '唐 · 骆宾王',
      lines: [
        { text: '鹅鹅鹅', pinyin: 'é é é' },
        { text: '曲项向天歌', pinyin: 'qū xiàng xiàng tiān gē' },
        { text: '白毛浮绿水', pinyin: 'bái máo fú lǜ shuǐ' },
        { text: '红掌拨清波', pinyin: 'hóng zhǎng bō qīng bō' },
      ],
    },
    {
      title: '春晓',
      author: '唐 · 孟浩然',
      lines: [
        { text: '春眠不觉晓', pinyin: 'chūn mián bù jué xiǎo' },
        { text: '处处闻啼鸟', pinyin: 'chù chù wén tí niǎo' },
        { text: '夜来风雨声', pinyin: 'yè lái fēng yǔ shēng' },
        { text: '花落知多少', pinyin: 'huā luò zhī duō shǎo' },
      ],
    },
    {
      title: '悯农',
      author: '唐 · 李绅',
      lines: [
        { text: '锄禾日当午', pinyin: 'chú hé rì dāng wǔ' },
        { text: '汗滴禾下土', pinyin: 'hàn dī hé xià tǔ' },
        { text: '谁知盘中餐', pinyin: 'shuí zhī pán zhōng cān' },
        { text: '粒粒皆辛苦', pinyin: 'lì lì jiē xīn kǔ' },
      ],
    },
    {
      title: '登鹳雀楼',
      author: '唐 · 王之涣',
      lines: [
        { text: '白日依山尽', pinyin: 'bái rì yī shān jìn' },
        { text: '黄河入海流', pinyin: 'huáng hé rù hǎi liú' },
        { text: '欲穷千里目', pinyin: 'yù qióng qiān lǐ mù' },
        { text: '更上一层楼', pinyin: 'gèng shàng yī céng lóu' },
      ],
    },
    {
      title: '画',
      author: '唐 · 王维',
      lines: [
        { text: '远看山有色', pinyin: 'yuǎn kàn shān yǒu sè' },
        { text: '近听水无声', pinyin: 'jìn tīng shuǐ wú shēng' },
        { text: '春去花还在', pinyin: 'chūn qù huā hái zài' },
        { text: '人来鸟不惊', pinyin: 'rén lái niǎo bù jīng' },
      ],
    },
  ];

  // 国学经典（带拼音）
  const CLASSICS = [
    {
      title: '三字经 · 开篇',
      lines: [
        { text: '人之初，性本善', pinyin: 'rén zhī chū，xìng běn shàn' },
        { text: '性相近，习相远', pinyin: 'xìng xiāng jìn，xí xiāng yuǎn' },
        { text: '苟不教，性乃迁', pinyin: 'gǒu bù jiào，xìng nǎi qiān' },
        { text: '教之道，贵以专', pinyin: 'jiào zhī dào，guì yǐ zhuān' },
      ],
    },
    {
      title: '三字经 · 勤学',
      lines: [
        { text: '玉不琢，不成器', pinyin: 'yù bù zhuó，bù chéng qì' },
        { text: '人不学，不知义', pinyin: 'rén bù xué，bù zhī yì' },
        { text: '为人子，方少时', pinyin: 'wéi rén zǐ，fāng shào shí' },
        { text: '亲师友，习礼仪', pinyin: 'qīn shī yǒu，xí lǐ yí' },
      ],
    },
    {
      title: '弟子规 · 总叙',
      lines: [
        { text: '弟子规，圣人训', pinyin: 'dì zǐ guī，shèng rén xùn' },
        { text: '首孝悌，次谨信', pinyin: 'shǒu xiào tì，cì jǐn xìn' },
        { text: '泛爱众，而亲仁', pinyin: 'fàn ài zhòng，ér qīn rén' },
        { text: '有余力，则学文', pinyin: 'yǒu yú lì，zé xué wén' },
      ],
    },
    {
      title: '声律启蒙 · 一东',
      lines: [
        { text: '云对雨，雪对风', pinyin: 'yún duì yǔ，xuě duì fēng' },
        { text: '晚照对晴空', pinyin: 'wǎn zhào duì qíng kōng' },
        { text: '来鸿对去燕', pinyin: 'lái hóng duì qù yàn' },
        { text: '宿鸟对鸣虫', pinyin: 'sù niǎo duì míng chóng' },
      ],
    },
  ];

  // 识字卡片（一年级高频字）
  const CHARACTERS = [
    { char: '天', pinyin: 'tiān', word: '蓝天', sentence: '蓝蓝的天空飘着白云' },
    { char: '地', pinyin: 'dì', word: '大地', sentence: '春天的大地开满鲜花' },
    { char: '人', pinyin: 'rén', word: '大人', sentence: '我们都是快乐的小学生' },
    { char: '日', pinyin: 'rì', word: '日出', sentence: '红红的太阳从东方升起' },
    { char: '月', pinyin: 'yuè', word: '月亮', sentence: '弯弯的月亮像小船' },
    { char: '水', pinyin: 'shuǐ', word: '河水', sentence: '清清的河水向前流' },
    { char: '火', pinyin: 'huǒ', word: '大火', sentence: '小火苗红彤彤' },
    { char: '山', pinyin: 'shān', word: '高山', sentence: '高高的大山绿油油' },
    { char: '石', pinyin: 'shí', word: '石头', sentence: '河边有圆圆的小石头' },
    { char: '田', pinyin: 'tián', word: '田野', sentence: '金黄的田野真美丽' },
    { char: '花', pinyin: 'huā', word: '鲜花', sentence: '公园里的鲜花真香呀' },
    { char: '鸟', pinyin: 'niǎo', word: '小鸟', sentence: '树枝上的小鸟在唱歌' },
    { char: '鱼', pinyin: 'yú', word: '小鱼', sentence: '小鱼在水里快活地游' },
    { char: '虫', pinyin: 'chóng', word: '小虫', sentence: '青蛙爱吃小害虫' },
    { char: '云', pinyin: 'yún', word: '白云', sentence: '天上的白云像棉花糖' },
    { char: '雨', pinyin: 'yǔ', word: '下雨', sentence: '沙沙沙，下小雨啦' },
    { char: '风', pinyin: 'fēng', word: '春风', sentence: '温暖的春风吹绿了柳树' },
    { char: '手', pinyin: 'shǒu', word: '小手', sentence: '勤洗手，讲卫生' },
    { char: '口', pinyin: 'kǒu', word: '开口', sentence: '大声开口读拼音' },
    { char: '目', pinyin: 'mù', word: '目光', sentence: '爱护眼睛，天天做眼保健操' },
    { char: '耳', pinyin: 'ěr', word: '耳朵', sentence: '小耳朵认真听标准发音' },
    { char: '大', pinyin: 'dà', word: '大象', sentence: '大象的鼻子长又长' },
    { char: '小', pinyin: 'xiǎo', word: '小猫', sentence: '小猫爱吃小鱼干' },
    { char: '爸', pinyin: 'bà', word: '爸爸', sentence: '爸爸陪我一起学拼音' },
    { char: '妈', pinyin: 'mā', word: '妈妈', sentence: '我爱我的好妈妈' },
  ];

  // 内置儿歌旋律（Web Audio 音乐盒合成，零外网依赖）
  // 音符: [频率Hz (0=休止), 拍数]
  const SONGS = [
    {
      title: '小星星 (拼音字母歌)',
      tempo: 112,
      lyrics: 'a o e i u ü，b p m f d t n l，一闪一闪亮晶晶，满天都是小星星！',
      notes: [
        [261.63, 1], [261.63, 1], [392.00, 1], [392.00, 1], [440.00, 1], [440.00, 1], [392.00, 2],
        [349.23, 1], [349.23, 1], [329.63, 1], [329.63, 1], [293.66, 1], [293.66, 1], [261.63, 2],
        [392.00, 1], [392.00, 1], [349.23, 1], [349.23, 1], [329.63, 1], [329.63, 1], [293.66, 2],
        [392.00, 1], [392.00, 1], [349.23, 1], [349.23, 1], [329.63, 1], [329.63, 1], [293.66, 2],
        [261.63, 1], [261.63, 1], [392.00, 1], [392.00, 1], [440.00, 1], [440.00, 1], [392.00, 2],
        [349.23, 1], [349.23, 1], [329.63, 1], [329.63, 1], [293.66, 1], [293.66, 1], [261.63, 2],
      ],
    },
    {
      title: '两只老虎',
      tempo: 118,
      lyrics: '两只老虎，两只老虎，跑得快，跑得快！',
      notes: [
        [261.63, 1], [293.66, 1], [329.63, 1], [261.63, 1],
        [261.63, 1], [293.66, 1], [329.63, 1], [261.63, 1],
        [329.63, 1], [349.23, 1], [392.00, 2],
        [329.63, 1], [349.23, 1], [392.00, 2],
        [392.00, 0.5], [440.00, 0.5], [392.00, 0.5], [349.23, 0.5], [329.63, 1], [261.63, 1],
        [392.00, 0.5], [440.00, 0.5], [392.00, 0.5], [349.23, 0.5], [329.63, 1], [261.63, 1],
        [293.66, 1], [196.00, 1], [261.63, 2],
        [293.66, 1], [196.00, 1], [261.63, 2],
      ],
    },
    {
      title: '上学歌',
      tempo: 116,
      lyrics: '太阳当空照，花儿对我笑，小鸟说早早早，你为什么背上小书包！',
      notes: [
        [261.63, 1], [293.66, 0.5], [329.63, 0.5], [261.63, 1], [392.00, 1],
        [329.63, 1], [392.00, 0.5], [329.63, 0.5], [293.66, 2],
        [293.66, 1], [329.63, 0.5], [293.66, 0.5], [261.63, 1], [220.00, 1],
        [261.63, 1], [329.63, 0.5], [293.66, 0.5], [261.63, 2],
      ],
    },
    {
      title: '找朋友',
      tempo: 120,
      lyrics: '找呀找呀找朋友，找到一个好朋友，敬个礼呀握握手，你是我的好朋友！',
      notes: [
        [392.00, 0.5], [440.00, 0.5], [392.00, 0.5], [440.00, 0.5], [392.00, 1], [329.63, 1],
        [392.00, 1], [440.00, 1], [392.00, 2],
        [329.63, 0.5], [392.00, 0.5], [329.63, 0.5], [392.00, 0.5], [329.63, 1], [261.63, 1],
        [293.66, 1], [329.63, 1], [261.63, 2],
      ],
    },
  ];

  // 快速查找索引
  const KEY_MAP = {};
  INITIALS.forEach((item) => { KEY_MAP[item.id] = { ...item, group: 'initial', groupLabel: '声母' }; });
  FINALS.forEach((item) => { KEY_MAP[item.id] = { ...item, group: 'final', groupLabel: '韵母' }; });
  WHOLES.forEach((item) => { KEY_MAP[item.id] = { ...item, group: 'whole', groupLabel: '整体认读' }; });

  // 安全文件名转换（ü -> v 避免不同系统/浏览器 URL 编码差异）
  function toAudioKey(str) {
    return str.replace(/ü/g, 'v');
  }

  return {
    INITIALS,
    FINALS,
    WHOLES,
    KEY_MAP,
    SYLLABLE_CHARS,
    POEMS,
    CLASSICS,
    CHARACTERS,
    SONGS,
    applyTone,
    combineShuangpin,
    combineSanpin,
    toAudioKey,
  };
})();
