const STORAGE_KEY = "zsb-recitation-progress:v1";
const CLOUD_CONFIG_KEY = "zsb-recitation:cloud-config:v1";
const SHARE_BASE_URL_KEY = "zsb-recitation:share-base-url:v1";
const CLOUD_REQUEST_TIMEOUT_MS = 15000;
const SUPABASE_URL = "https://fsizdxkwrxzopkoouipr.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_BfWyJfb6c4GrV0JYLXejUg_QnkuhPvw";
const DEFAULT_SHARE_BASE_URL = "https://cyrus329.github.io/zsb-recitation/";
const URL_PARAMS = new URLSearchParams(window.location.search);
const PUBLIC_VIEWER_SLUG = normalizeCloudSlug(URL_PARAMS.get("public") || "");
const EDITOR_VIEW_SLUG = normalizeCloudSlug(URL_PARAMS.get("edit") || "");
let suppressCloudSync = false;
let cloudSyncTimer = null;
let cloudSaveInFlight = false;
let cloudSaveQueued = false;
const REVIEW_STEPS = [
  { label: "20分钟", ms: 20 * 60 * 1000 },
  { label: "1小时", ms: 60 * 60 * 1000 },
  { label: "1天", ms: 24 * 60 * 60 * 1000 },
  { label: "2天", ms: 2 * 24 * 60 * 60 * 1000 },
  { label: "6天", ms: 6 * 24 * 60 * 60 * 1000 },
  { label: "15天", ms: 15 * 24 * 60 * 60 * 1000 },
];

const BUILTIN_CARDS = [
  {
    "id": "computer-c1-001",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "历史人物",
    "title": "图灵",
    "source": "书上总结重点 + 图片整理",
    "prompt": "背诵图灵的称号、两大贡献和图灵机组成。",
    "points": [
      "图灵被称为 <mark>人工智能</mark> 之父。",
      "图灵的两大主要贡献：提出 <mark>图灵机</mark>，提出 <mark>图灵测试</mark>。",
      "图灵测试通过 <mark>人机对话</mark> 的方式检验机器是否具有人工智能。",
      "图灵奖由 ACM 于 1966 年创立，号称计算机界的 <mark>诺贝尔奖</mark>。",
      "图灵机由 <mark>无限长的纸带</mark>、<mark>读写头</mark>、<mark>控制规则</mark> 和 <mark>状态寄存器</mark> 组成。"
    ],
    "cloze": [
      "图灵被称为（人工智能）之父。",
      "图灵的两大贡献是（图灵机）和（图灵测试）。",
      "图灵测试通过（人机对话）检验机器是否具有人工智能。",
      "计算机界的“诺贝尔奖”叫做（图灵奖）。",
      "图灵机由（无限长的纸带）、（读写头）、（控制规则）和（状态寄存器）组成。"
    ],
    "keywords": [
      "人工智能",
      "图灵机",
      "图灵测试",
      "人机对话",
      "图灵奖",
      "读写头"
    ],
    "methodNote": "理解方法：图灵抓两条线背：人工智能之父、图灵机和图灵测试；看到诺贝尔奖类比就想到图灵奖。"
  },
  {
    "id": "computer-c1-002",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "模型理论",
    "title": "图灵机",
    "source": "书上总结重点 + 图片整理",
    "prompt": "背诵图灵机是什么、做什么动作、为什么重要。",
    "points": [
      "图灵机 TM 是一台 <mark>假想的机器</mark>，不是实际的计算机。",
      "图灵机把人用纸和笔进行数学运算的过程抽象成机器运算。",
      "图灵机的基本动作：在纸带上 <mark>写上或擦除符号</mark>，读写头从一个位置移动到另一个位置。",
      "通用图灵机 UTM 可以模拟任意图灵机的动作，体现了通用计算思想。",
      "图灵机模型奠定了 <mark>可计算性理论</mark> 的基础。"
    ],
    "cloze": [
      "图灵机是一台（假想的机器），不是实际计算机。",
      "图灵机的基本动作包括写上或擦除（符号），移动（读写头）。",
      "通用图灵机可以模拟（任意图灵机）的动作。",
      "图灵机模型奠定了（可计算性理论）的基础。"
    ],
    "keywords": [
      "假想的机器",
      "符号",
      "读写头",
      "通用图灵机",
      "可计算性理论"
    ],
    "methodNote": "理解方法：把图灵机想成“纸带 + 读写头 + 规则 + 状态”。它是理论模型，不是真实电脑。"
  },
  {
    "id": "computer-c1-003",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "易混点",
    "title": "图灵测试",
    "source": "书上总结重点 + 图片整理",
    "prompt": "背诵图灵测试的用途和局限。",
    "points": [
      "图灵测试用于测试计算机是否拥有人类智能。",
      "测试方法是 <mark>人机对话</mark>：人在不直接看到对方时进行文字问答。",
      "若人在相当长时间内无法判断对方是人还是机器，可认为机器具有相当于人的智力。",
      "图灵测试推动了人工智能研究，但现在已经不能全方位评估人工智能。"
    ],
    "cloze": [
      "图灵测试用于测试计算机是否具有（人类智能）。",
      "图灵测试的方法是（人机对话）。",
      "图灵测试现在已经不能（全方位评估人工智能）。"
    ],
    "keywords": [
      "人类智能",
      "人机对话",
      "人工智能"
    ],
    "methodNote": "理解方法：看到“人机对话、是否有智能”就锁定图灵测试。它不是做计算题，而是判断机器表现得像不像人。"
  },
  {
    "id": "computer-c1-004",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "历史人物",
    "title": "冯·诺依曼",
    "source": "书上总结重点 + 图片整理",
    "prompt": "背诵冯·诺依曼的称号、核心思想和五大组成。",
    "points": [
      "冯·诺依曼被称为 <mark>计算机</mark> 之父。",
      "冯·诺依曼的核心原则是 <mark>存储程序和程序控制</mark> 原理。",
      "冯·诺依曼理论中，计算机硬件分为 <mark>运算器</mark>、<mark>控制器</mark>、<mark>存储器</mark>、<mark>输入设备</mark>、<mark>输出设备</mark>。",
      "程序和数据一起存放在 <mark>内存</mark> 中，需要时自动执行。",
      "冯·诺依曼体系表明，计算机内部采用 <mark>二进制</mark> 编码。"
    ],
    "cloze": [
      "冯·诺依曼被称为（计算机）之父。",
      "冯·诺依曼的核心原则是（存储程序和程序控制）原理。",
      "冯·诺依曼理论中将硬件分为（运算器）、（控制器）、（存储器）、（输入设备）、（输出设备）。",
      "程序和数据一起存放在（内存）中。",
      "计算机内部采用（二进制）编码。"
    ],
    "keywords": [
      "计算机",
      "存储程序",
      "程序控制",
      "运算器",
      "控制器",
      "存储器",
      "输入设备",
      "输出设备",
      "二进制"
    ],
    "methodNote": "理解方法：用“二存五”记：二进制、存储程序/程序控制、五大部件。做题时先看是不是问体系结构。"
  },
  {
    "id": "computer-c1-005",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "历史人物",
    "title": "巴贝奇",
    "source": "书上总结重点 + 图片整理",
    "prompt": "背诵巴贝奇和分析机的地位。",
    "points": [
      "1834 年，英国剑桥大学查尔斯·巴贝奇设计了以机械方式运行的 <mark>分析机</mark>。",
      "分析机体现了现代电子计算机的结构和设计思想。",
      "分析机被称为 <mark>现代通用计算机的雏形</mark>。"
    ],
    "cloze": [
      "1834 年，巴贝奇发明的分析机被誉为（现代计算机）的雏形。",
      "巴贝奇设计的是以（机械方式）运行的分析机。"
    ],
    "keywords": [
      "1834",
      "巴贝奇",
      "分析机",
      "现代通用计算机的雏形"
    ],
    "methodNote": "理解方法：巴贝奇只抓“分析机”和“现代通用计算机雏形”，不要和第一台电子计算机 ENIAC 混。"
  },
  {
    "id": "computer-c1-006",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "历史人物",
    "title": "香农",
    "source": "手机截图总结",
    "prompt": "背诵香农的代表贡献。",
    "points": [
      "香农提出了 <mark>信息熵</mark> 概念。",
      "信息熵用于刻画信息的不确定性，是信息论中的重要概念。"
    ],
    "cloze": [
      "香农提出了（信息熵）概念。"
    ],
    "keywords": [
      "香农",
      "信息熵"
    ],
    "methodNote": "理解方法：香农和信息论绑定，核心词是信息熵；看到不确定性、信息量，就往香农上靠。"
  },
  {
    "id": "computer-c1-007",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "历史事件",
    "title": "ENIAC",
    "source": "书上总结重点 + 图片整理",
    "prompt": "背诵 ENIAC 的时间、地位、特点。",
    "points": [
      "世界上第一台电子计算机于 <mark>1946</mark> 年诞生，英文名叫 <mark>ENIAC</mark>。",
      "ENIAC 由美国宾夕法尼亚大学研制成功。",
      "ENIAC 采用 <mark>十进制</mark>，没有存储器，不具备存储程序控制功能。",
      "ENIAC 的出现标志着电子计算机时代到来。"
    ],
    "cloze": [
      "世界上第一台电子计算机于（1946）年诞生，英文名叫（ENIAC）。",
      "ENIAC 采用（十进制），没有（存储器）。"
    ],
    "keywords": [
      "1946",
      "ENIAC",
      "宾夕法尼亚大学",
      "十进制",
      "存储器"
    ],
    "methodNote": "理解方法：ENIAC 背成“第一电子，1946，十进制，无存储程序”。它是第一台电子计算机，不是第一台冯机。"
  },
  {
    "id": "computer-c1-008",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "历史事件",
    "title": "EDVAC",
    "source": "书上总结重点 + 图片整理",
    "prompt": "背诵 EDVAC 的地位和冯·诺依曼结构。",
    "points": [
      "EDVAC 是人类制造的 <mark>第二台电子计算机</mark>。",
      "世界上第一台“冯机”叫做 <mark>EDVAC</mark>，为现代计算机在体系结构和工作原理上奠定基础。",
      "EDVAC 采用 <mark>二进制</mark> 和 <mark>存储程序控制</mark> 原理。",
      "EDVAC 由运算器、控制器、存储器、输入设备和输出设备五个部分组成。"
    ],
    "cloze": [
      "世界上第一台“冯机”叫做（EDVAC）。",
      "EDVAC 采用（二进制）和（存储程序控制）原理。",
      "EDVAC 由（运算器）、（控制器）、（存储器）、（输入设备）和（输出设备）组成。"
    ],
    "keywords": [
      "EDVAC",
      "第二台电子计算机",
      "二进制",
      "存储程序控制",
      "运算器",
      "控制器"
    ],
    "methodNote": "理解方法：EDVAC 背成“第一冯机，二进制，存储程序控制”。它用来区分 ENIAC 的不足。"
  },
  {
    "id": "computer-c1-009",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "历史事件",
    "title": "UNIVAC",
    "source": "书上总结重点 + 图片整理",
    "prompt": "背诵 UNIVAC 的意义。",
    "points": [
      "第一款商业计算机是 <mark>UNIVAC-I</mark>。",
      "UNIVAC-I 由 ENIAC 的两位发明人莫奇莱和埃克特生产。",
      "UNIVAC-I 的出现奠定了计算机工业的基础，标志计算机进入商业应用时代。"
    ],
    "cloze": [
      "标志计算机进入商业应用时代的计算机称为（UNIVAC）。",
      "第一款商业计算机是（UNIVAC-I）。"
    ],
    "keywords": [
      "UNIVAC",
      "UNIVAC-I",
      "商业计算机",
      "计算机工业"
    ],
    "methodNote": "理解方法：UNIVAC 背成“第一商”。看到商业应用时代、计算机工业基础，就想到 UNIVAC-I。"
  },
  {
    "id": "computer-c1-010",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "历史事件",
    "title": "中国著名计算机",
    "source": "书上总结重点 + 图片整理",
    "prompt": "背诵我国代表性计算机和计算工具。",
    "points": [
      "中国人于公元前 14 世纪发明了 <mark>十进制</mark>，可用 0-9 十个数字表示任意自然数。",
      "<mark>算筹</mark> 是世界上最早的计算工具之一。",
      "<mark>算盘</mark> 是世界上第一种手动式计数器，一直沿用至今。",
      "1958 年我国第一台数字电子计算机 <mark>M103（103机）</mark> 诞生。",
      "我国目前公开的计算能力最强的超级计算机是 <mark>神威·太湖之光</mark>。"
    ],
    "cloze": [
      "中国人于公元前 14 世纪发明了（十进制）。",
      "古代中国人发明的（算筹）是世界上最早的计算工具之一。",
      "（算盘）是世界上第一种手动式计数器。",
      "1958 年我国第一台数字电子计算机叫（M103）。",
      "我国目前速度最快的高性能计算机是（神威·太湖之光）。"
    ],
    "keywords": [
      "十进制",
      "算筹",
      "算盘",
      "M103",
      "神威·太湖之光"
    ],
    "methodNote": "理解方法：先把这个点放回“人、机器、原理、分类、趋势”的框架里，再背关键词：十进制、算筹、算盘、M103。"
  },
  {
    "id": "computer-c1-011",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "历史事件",
    "title": "世界计算工具",
    "source": "书上总结重点 + 图片整理",
    "prompt": "背诵世界计算工具发展中的代表人物和设备。",
    "points": [
      "1622 年英国数学家奥特瑞德发明了 <mark>计算尺</mark>。",
      "1642 年法国数学家帕斯卡发明了世界上第一个 <mark>加法器</mark>。",
      "1673 年德国数学家莱布尼兹在帕斯卡加法器基础上设计了可做加、减、乘、除和开方的计算器。",
      "1834 年巴贝奇设计的分析机体现了现代计算机的结构思想。"
    ],
    "cloze": [
      "1622 年奥特瑞德发明了（计算尺）。",
      "1642 年帕斯卡发明了世界上第一个（加法器）。",
      "1834 年巴贝奇设计了（分析机）。"
    ],
    "keywords": [
      "计算尺",
      "帕斯卡",
      "加法器",
      "莱布尼兹",
      "分析机"
    ],
    "methodNote": "理解方法：先把这个点放回“人、机器、原理、分类、趋势”的框架里，再背关键词：计算尺、帕斯卡、加法器、莱布尼兹。"
  },
  {
    "id": "computer-c1-012",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "历史事件",
    "title": "计算机的分代",
    "source": "书上总结重点 + 图片整理",
    "prompt": "背诵四代计算机的时间、元器件和软件特点。",
    "points": [
      "第一代计算机：1946-1958 年，逻辑元件为 <mark>电子管</mark>，语言为机器语言和汇编语言。",
      "第二代计算机：1958-1964 年，逻辑元件为 <mark>晶体管</mark>，使用高级程序设计语言。",
      "第三代计算机：1964-1970 年，逻辑元件为 <mark>中小规模集成电路</mark>，出现操作系统。",
      "第四代计算机：1971 年至今，逻辑元件为 <mark>大规模与超大规模集成电路</mark>，以 Intel 4004 微处理器为标志。",
      "从采用的物理器件看，目前计算机的发展仍处于 <mark>第四代</mark> 水平。"
    ],
    "cloze": [
      "世界上第一台电子计算机所采用的逻辑元件是（电子管）。",
      "计算机发展阶段的划分标志为（物理器件）。",
      "使用超大规模集成电路制造的计算机属于（第四代）。",
      "第四代计算机的标志性事件是 1971 年 Intel 发明（Intel 4004）。"
    ],
    "keywords": [
      "电子管",
      "晶体管",
      "中小规模集成电路",
      "大规模",
      "超大规模",
      "第四代",
      "Intel 4004"
    ],
    "methodNote": "理解方法：计算机分代只看物理器件，口诀“管晶中大”：电子管、晶体管、中小规模集成电路、大/超大规模集成电路。"
  },
  {
    "id": "computer-c1-013",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "发展趋势",
    "title": "硬件上的发展",
    "source": "手机截图总结",
    "prompt": "背诵我国量子计算机代表和硬件发展关键词。",
    "points": [
      "我国量子计算机的代表是 <mark>“九章”系列</mark> 和 <mark>“祖冲之”系列</mark>。",
      "计算机硬件发展趋势强调芯片集成度更高、体积更小、速度更快、能耗更低。",
      "硬件发展与巨型化、微型化、网络化、智能化相互关联。"
    ],
    "cloze": [
      "我国量子计算机的代表是（“九章”系列）和（“祖冲之”系列）。"
    ],
    "keywords": [
      "九章",
      "祖冲之",
      "硬件发展",
      "量子计算机"
    ],
    "methodNote": "理解方法：先把这个点放回“人、机器、原理、分类、趋势”的框架里，再背关键词：九章、祖冲之、硬件发展、量子计算机。"
  },
  {
    "id": "computer-c1-014",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "发展趋势",
    "title": "未来计算机四个化",
    "source": "手机截图总结",
    "prompt": "背诵未来计算机四个发展方向。",
    "points": [
      "未来计算机的四个发展方向是 <mark>巨型化</mark>、<mark>微型化</mark>、<mark>网络化</mark> 和 <mark>智能化</mark>。",
      "巨型化强调高性能计算能力，微型化强调小型和便携，网络化强调互联互通，智能化强调模拟人的思维能力。"
    ],
    "cloze": [
      "未来计算机的四个发展方向分别是（巨型化）、（微型化）、（网络化）和（智能化）。"
    ],
    "keywords": [
      "巨型化",
      "微型化",
      "网络化",
      "智能化"
    ],
    "methodNote": "理解方法：未来趋势用“巨微网智”背：巨型化、微型化、网络化、智能化。别把自动化、数字化混进去。"
  },
  {
    "id": "computer-c1-015",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "计算机的分类",
    "title": "按运算速度与性能分类",
    "source": "手机截图总结",
    "prompt": "背诵性能分类中的常考类型和例子。",
    "points": [
      "生活中应用最广泛的计算机类型是 <mark>嵌入式</mark> 计算机。",
      "按照性能划分，中国国防科技大学研制的 <mark>“银河”</mark> 计算机属于巨型计算机。",
      "图形处理能力和任务并行能力更强的计算机类型是 <mark>工作站</mark>。",
      "不是所有的 <mark>微型机</mark> 都是个人计算机。"
    ],
    "cloze": [
      "目前，生活中应用最广泛的计算机类型是（嵌入式）计算机。",
      "按照性能划分，中国国防科技大学研制的“银河”计算机属于（巨型计算机）。",
      "图形处理能力和任务并行能力更强的计算机类型是（工作站）。",
      "不是所有的（微型机）都是（个人计算机）。"
    ],
    "keywords": [
      "嵌入式",
      "银河",
      "巨型计算机",
      "工作站",
      "微型机",
      "个人计算机"
    ],
    "methodNote": "理解方法：分类题先看题干按什么标准分。按性能、用途、处理对象的答案不同，先找分类依据再选。"
  },
  {
    "id": "computer-c1-016",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "目录提纲",
    "title": "第1章目录重点",
    "source": "思维导图图片整理",
    "prompt": "背诵第 1 章计算机概述的主要目录。",
    "points": [
      "第 1 章计算机概述包括：阿兰·图灵、冯·诺依曼、著名计算机、计算机的发展阶段。",
      "还包括：计算机的特点、计算机的分类、计算机的应用、计算机的未来、计算思维、计算机文化。",
      "考试提示：目录中的历史人物、著名计算机、分代、分类和发展趋势适合做填空题。"
    ],
    "cloze": [
      "第 1 章计算机概述包括阿兰·图灵、冯·诺依曼、（著名计算机）和（计算机的发展阶段）。",
      "第 1 章还包括计算机特点、分类、应用、未来、（计算思维）和（计算机文化）。"
    ],
    "keywords": [
      "阿兰·图灵",
      "冯·诺依曼",
      "著名计算机",
      "发展阶段",
      "计算思维",
      "计算机文化"
    ],
    "methodNote": "理解方法：先把这个点放回“人、机器、原理、分类、趋势”的框架里，再背关键词：阿兰·图灵、冯·诺依曼、著名计算机、发展阶段。"
  },
  {
    "id": "computer-c1-017",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "易混速记",
    "title": "著名计算机速记",
    "source": "书上总结重点 + 图片整理",
    "prompt": "把常考机器按时间和地位串起来。",
    "points": [
      "ENIAC：1946 年，世界上第一台电子计算机，十进制，无存储程序控制。",
      "EDVAC：第一台冯·诺依曼结构思想的机器之一，二进制，存储程序控制。",
      "UNIVAC-I：第一款商业计算机，奠定计算机工业基础。",
      "M103：1958 年我国第一台数字电子计算机。",
      "神威·太湖之光：我国公开计算能力很强的超级计算机代表。"
    ],
    "cloze": [
      "第一台电子计算机是（ENIAC）。",
      "第一台“冯机”叫（EDVAC）。",
      "第一款商业计算机是（UNIVAC-I）。",
      "我国第一台数字电子计算机是（M103）。"
    ],
    "keywords": [
      "ENIAC",
      "EDVAC",
      "UNIVAC-I",
      "M103",
      "神威·太湖之光"
    ],
    "methodNote": "理解方法：先把这个点放回“人、机器、原理、分类、趋势”的框架里，再背关键词：ENIAC、EDVAC、UNIVAC-I、M103。"
  },
  {
    "id": "computer-c1-018",
    "subject": "computer",
    "chapter": "第一章 计算机基础知识",
    "section": "1.1 计算机文化基础",
    "type": "概念理解",
    "title": "计算机特点",
    "source": "书上总结重点整理",
    "prompt": "背诵计算机的一般特点，用来应对判断题和选择题。",
    "points": [
      "计算机具有运算速度快、计算精度高、存储能力强的特点。",
      "计算机具有逻辑判断能力，能按照程序自动运行。",
      "计算机具有通用性强、应用范围广的特点。",
      "易错点：计算机只能按照程序处理信息，本身不等于人类智能。"
    ],
    "cloze": [
      "计算机的特点包括运算速度快、计算精度高、（存储能力强）。",
      "计算机能按照（程序）自动运行。",
      "计算机本身不等于（人类智能）。"
    ],
    "keywords": [
      "速度快",
      "精度高",
      "存储能力",
      "逻辑判断",
      "程序",
      "通用性"
    ],
    "methodNote": "理解方法：先把这个点放回“人、机器、原理、分类、趋势”的框架里，再背关键词：速度快、精度高、存储能力、逻辑判断。"
  },
  {
    "id": "computer-method-001",
    "subject": "computer",
    "chapter": "计算机基础",
    "section": "理解方法",
    "type": "理解方法",
    "title": "计算机记忆总方法",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "把计算机基础按“人、机、原理、分类、应用”来记。",
    "points": [
      "计算机第 1 章不要死背散点，要按 <mark>人名</mark>、<mark>机器</mark>、<mark>原理</mark>、<mark>分类</mark>、<mark>趋势</mark> 五条线整理。",
      "人名线：图灵 = 人工智能 / 图灵机 / 图灵测试；冯·诺依曼 = 计算机之父 / 存储程序；巴贝奇 = 分析机。",
      "机器线可以背成：<mark>第一电子、第一冯、第一商</mark>，分别对应 ENIAC、EDVAC、UNIVAC。",
      "原理线抓核心：现代计算机离不开 <mark>二进制</mark>、<mark>存储程序</mark>、<mark>程序控制</mark>、<mark>五大部件</mark>。"
    ],
    "cloze": [
      "计算机第 1 章按人名、机器、原理、分类、（趋势）五条线整理。",
      "ENIAC、EDVAC、UNIVAC 可以背成（第一电子、第一冯、第一商）。",
      "现代计算机核心抓二进制、存储程序、程序控制和（五大部件）。"
    ],
    "keywords": [
      "人名",
      "机器",
      "原理",
      "第一电子、第一冯、第一商",
      "五大部件"
    ],
    "methodNote": "理解方法：先把这个点放回“人、机器、原理、分类、趋势”的框架里，再背关键词：人名、机器、原理、第一电子、第一冯、第一商。"
  },
  {
    "id": "computer-method-002",
    "subject": "computer",
    "chapter": "计算机基础",
    "section": "图灵与冯·诺依曼",
    "type": "理解方法",
    "title": "冯·诺依曼怎么理解",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "用“二存五”记住冯·诺依曼体系结构。",
    "points": [
      "冯·诺依曼不是只考名字，核心是体系结构：<mark>二进制</mark>、<mark>存储程序和程序控制</mark>、<mark>五大部件</mark>。",
      "记忆口诀：<mark>二存五</mark>。二 = 二进制；存 = 存储程序；五 = 运算器、控制器、存储器、输入设备、输出设备。",
      "理解：程序和数据先放进内存，控制器按顺序取指令，运算器执行，输入输出设备负责和外界交换信息。",
      "易混：ENIAC 是第一台电子计算机，但没有存储程序；EDVAC 才体现冯·诺依曼思想。"
    ],
    "cloze": [
      "冯·诺依曼体系可以用口诀（二存五）记忆。",
      "五大部件是运算器、控制器、存储器、输入设备和（输出设备）。",
      "ENIAC 是第一台电子计算机，但没有（存储程序）功能。"
    ],
    "keywords": [
      "二存五",
      "二进制",
      "存储程序",
      "五大部件",
      "EDVAC"
    ],
    "methodNote": "理解方法：用“二存五”记：二进制、存储程序/程序控制、五大部件。做题时先看是不是问体系结构。"
  },
  {
    "id": "computer-method-003",
    "subject": "computer",
    "chapter": "计算机基础",
    "section": "著名计算机",
    "type": "对比理解",
    "title": "ENIAC / EDVAC / UNIVAC 对比",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "用一张对比记住三台机器的考点。",
    "points": [
      "ENIAC：<mark>1946</mark>，世界第一台电子计算机，采用十进制，没有存储程序。",
      "EDVAC：世界上第一台“冯机”，采用 <mark>二进制</mark> 和 <mark>存储程序控制</mark> 思想。",
      "UNIVAC：第一款商业计算机，标志计算机进入商业应用时代。",
      "口诀：<mark>第一电子、第一冯、第一商</mark>。顺序就是 ENIAC、EDVAC、UNIVAC。"
    ],
    "cloze": [
      "ENIAC、EDVAC、UNIVAC 的口诀是（第一电子、第一冯、第一商）。",
      "EDVAC 采用二进制和（存储程序控制）思想。",
      "UNIVAC 标志计算机进入（商业应用）时代。"
    ],
    "keywords": [
      "ENIAC",
      "EDVAC",
      "UNIVAC",
      "第一电子、第一冯、第一商"
    ],
    "methodNote": "理解方法：ENIAC 背成“第一电子，1946，十进制，无存储程序”。它是第一台电子计算机，不是第一台冯机。"
  },
  {
    "id": "computer-method-004",
    "subject": "computer",
    "chapter": "计算机基础",
    "section": "计算机分代",
    "type": "记忆方法",
    "title": "计算机分代怎么背",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "按物理器件背，不按年份硬背。",
    "points": [
      "计算机分代的划分标志是 <mark>物理器件</mark>，不是操作系统、应用领域或外形。",
      "四代顺序：电子管、晶体管、中小规模集成电路、大规模与超大规模集成电路。",
      "口诀：<mark>管晶中大</mark>。管 = 电子管；晶 = 晶体管；中 = 中小规模集成电路；大 = 大规模/超大规模集成电路。",
      "第四代从 1971 年 Intel 4004 开始，微处理器把 CPU 功能做到一个芯片上。"
    ],
    "cloze": [
      "计算机分代的划分标志是（物理器件）。",
      "四代物理器件口诀是（管晶中大）。",
      "1971 年 Intel 公司推出世界第一款微处理器（Intel 4004）。"
    ],
    "keywords": [
      "物理器件",
      "管晶中大",
      "Intel 4004",
      "微处理器"
    ],
    "methodNote": "理解方法：计算机分代只看物理器件，口诀“管晶中大”：电子管、晶体管、中小规模集成电路、大/超大规模集成电路。"
  },
  {
    "id": "computer-method-005",
    "subject": "computer",
    "chapter": "计算机基础",
    "section": "发展趋势",
    "type": "记忆方法",
    "title": "未来计算机四个化怎么背",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "用四字口诀记未来发展方向。",
    "points": [
      "未来计算机常考四个方向：巨型化、微型化、网络化、智能化。",
      "口诀：<mark>巨微网智</mark>。巨 = 高性能超级计算；微 = 个人终端和嵌入式；网 = 互联互通；智 = 人工智能方向。",
      "不要把“自动化、数字化、信息化”混进这道题，考试问未来计算机方向时优先答巨微网智。"
    ],
    "cloze": [
      "未来计算机四个发展方向口诀是（巨微网智）。",
      "巨微网智分别指巨型化、微型化、网络化和（智能化）。"
    ],
    "keywords": [
      "巨微网智",
      "巨型化",
      "微型化",
      "网络化",
      "智能化"
    ],
    "methodNote": "理解方法：未来趋势用“巨微网智”背：巨型化、微型化、网络化、智能化。别把自动化、数字化混进去。"
  },
  {
    "id": "computer-method-006",
    "subject": "computer",
    "chapter": "计算机基础",
    "section": "分类",
    "type": "理解方法",
    "title": "计算机分类怎么理解",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "分类题先看题干问的是按什么标准分。",
    "points": [
      "分类题最容易错在不看标准。题干问按 <mark>性能</mark>、按 <mark>用途</mark>、按 <mark>处理对象</mark>，答案完全不同。",
      "按性能常见：巨型机、大型机、小型机、微型机、工作站等。",
      "按处理对象常见：数字计算机、模拟计算机、混合计算机。",
      "易错：不是所有微型机都是个人计算机；嵌入式计算机生活中最常见。"
    ],
    "cloze": [
      "计算机分类题先看题干问的是按什么（标准）分。",
      "按处理对象可分为数字计算机、模拟计算机和（混合计算机）。",
      "生活中应用最广泛的是（嵌入式）计算机。"
    ],
    "keywords": [
      "分类标准",
      "数字计算机",
      "模拟计算机",
      "混合计算机",
      "嵌入式"
    ],
    "methodNote": "理解方法：分类题先看题干按什么标准分。按性能、用途、处理对象的答案不同，先找分类依据再选。"
  },
  {
    "id": "computer-method-007",
    "subject": "computer",
    "chapter": "计算机基础",
    "section": "人物区别",
    "type": "易混辨析",
    "title": "图灵、冯·诺依曼、巴贝奇怎么区分",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "把三个人各自贴一个标签。",
    "points": [
      "图灵标签：<mark>人工智能</mark>、图灵机、图灵测试。",
      "冯·诺依曼标签：<mark>计算机之父</mark>、二进制、存储程序、五大部件。",
      "巴贝奇标签：<mark>分析机</mark>、现代通用计算机雏形。",
      "做题时看到“人工智能之父”选图灵；看到“计算机之父/体系结构”选冯·诺依曼；看到“分析机/雏形”选巴贝奇。"
    ],
    "cloze": [
      "看到人工智能之父，选（图灵）。",
      "看到计算机之父、存储程序，选（冯·诺依曼）。",
      "看到分析机、现代通用计算机雏形，选（巴贝奇）。"
    ],
    "keywords": [
      "图灵",
      "冯·诺依曼",
      "巴贝奇",
      "分析机"
    ],
    "methodNote": "理解方法：图灵抓两条线背：人工智能之父、图灵机和图灵测试；看到诺贝尔奖类比就想到图灵奖。"
  },
  {
    "id": "computer-method-008",
    "subject": "computer",
    "chapter": "计算机基础",
    "section": "做题方法",
    "type": "提分方法",
    "title": "计算机选择题怎么过",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "记忆型选择题用定位词快速排除。",
    "points": [
      "计算机基础选择题先圈 <mark>定位词</mark>：第一台、首次、采用、核心、标志、分类依据。",
      "遇到年份题，不要背一堆年表，先背高频：1946 ENIAC、1951 UNIVAC-I、1958 M103、1971 Intel 4004。",
      "遇到组成题，先想冯·诺依曼五大部件，不要把软件、操作系统、数据库混进去。",
      "复习方法：每张卡先背关键词，再用填空输入检测；错一次就写进方法注记。"
    ],
    "cloze": [
      "计算机选择题先圈题干里的（定位词）。",
      "遇到组成题，先想冯·诺依曼（五大部件）。",
      "错一次就写进卡片里的（方法注记）。"
    ],
    "keywords": [
      "定位词",
      "1946",
      "1951",
      "1958",
      "1971",
      "方法注记"
    ],
    "methodNote": "理解方法：先圈定位词，如第一台、首次、采用、核心、标志、分类依据，再从关键词倒推答案。"
  },
  {
    "id": "english-grammar-001",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "总方法",
    "type": "理解方法",
    "title": "英语语法做题总方法",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "英语语法题先找主干，不要一上来翻译整句。",
    "points": [
      "英语语法题第一步：<mark>先找谓语动词</mark>，因为谓语决定时态、语态、主谓一致和句子结构。",
      "第二步找主语和宾语，判断句子缺名词、形容词、副词、介词还是连词。",
      "第三步看固定搭配：介词后接动名词，动词后接 to do 或 doing，形副词看比较级最高级。",
      "不要只凭中文意思选答案，专升本常考的是结构位置和搭配。"
    ],
    "cloze": [
      "英语语法题第一步是（先找谓语动词）。",
      "介词后通常接名词、代词或（动名词）。",
      "不要只凭中文意思，要看结构位置和（固定搭配）。"
    ],
    "keywords": [
      "先找谓语动词",
      "主干",
      "固定搭配",
      "介词后接动名词"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：先找谓语动词、主干、固定搭配、介词后接动名词，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-002",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "名词",
    "type": "知识点",
    "title": "名词：先判断可数不可数",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "名词题先判断能不能数。",
    "points": [
      "名词先分 <mark>可数名词</mark> 和 <mark>不可数名词</mark>。可数名词有单复数，不可数名词一般不用 a/an。",
      "可数单数不能裸奔：前面通常要有限定词，如 a、an、the、this、my、one。",
      "不可数名词表达数量要借助量词，如 a piece of news、a cup of tea。",
      "常考不可数：advice、information、news、work、homework、weather、furniture。"
    ],
    "cloze": [
      "名词题先判断名词是可数还是（不可数）。",
      "可数名词单数前通常要有（限定词）。",
      "news 表示一条消息常用（a piece of news）。"
    ],
    "keywords": [
      "可数名词",
      "不可数名词",
      "限定词",
      "a piece of news"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：可数名词、不可数名词、限定词、a piece of news，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-003",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "名词",
    "type": "知识点",
    "title": "名词复数和所有格",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "复数看规则，所有格看有生命还是无生命。",
    "points": [
      "名词复数常规加 -s；以 s、x、ch、sh 结尾多加 -es；辅音字母 + y 变 y 为 i 加 -es。",
      "以 f/fe 结尾常变 ves，如 knife-knives、leaf-leaves，但不是所有词都这样。",
      "所有格：有生命名词常用 <mark>'s</mark>；无生命名词多用 <mark>of</mark> 结构。",
      "易错：children's、men's、women's 是不规则复数后的所有格。"
    ],
    "cloze": [
      "以 s、x、ch、sh 结尾的名词复数多加（-es）。",
      "有生命名词所有格常用（'s）。",
      "无生命名词所有格多用（of）结构。"
    ],
    "keywords": [
      "复数",
      "所有格",
      "'s",
      "of"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：复数、所有格、's、of，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-004",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "冠词",
    "type": "知识点",
    "title": "冠词：泛指、特指、零冠词",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "冠词题用三问法：第一次提到吗？特指吗？能不能不用冠词？",
    "points": [
      "<mark>a/an</mark> 表泛指，常用于第一次提到的可数名词单数；an 用在元音音素前，不只看字母。",
      "<mark>the</mark> 表特指，通常用于双方都知道、第二次提到、独一无二、最高级、序数词前。",
      "<mark>零冠词</mark> 常见于三餐、球类、学科、语言、月份、星期、泛指复数名词和不可数名词前。",
      "易错：go to school 强调上学，go to the school 强调去那所学校这个地点。"
    ],
    "cloze": [
      "a/an 表（泛指），the 表（特指）。",
      "an 用在（元音音素）前。",
      "三餐、球类、学科前常用（零冠词）。"
    ],
    "keywords": [
      "a/an",
      "the",
      "零冠词",
      "泛指",
      "特指"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：a/an、the、零冠词、泛指，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-005",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "代词",
    "type": "知识点",
    "title": "代词：指代一致",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "代词题核心是看它代谁。",
    "points": [
      "代词必须和所指名词在 <mark>人称</mark>、<mark>数</mark>、<mark>性别</mark> 上保持一致。",
      "人称代词主格作主语：I、he、she、we、they；宾格作宾语：me、him、her、us、them。",
      "形容词性物主代词后接名词：my book；名词性物主代词单独用：mine。",
      "反身代词表示“某人自己”，常见 by oneself、enjoy oneself、teach oneself。"
    ],
    "cloze": [
      "代词要和所指名词在人称、数和（性别）上保持一致。",
      "形容词性物主代词后面要接（名词）。",
      "by oneself 表示（独自）。"
    ],
    "keywords": [
      "指代一致",
      "主格",
      "宾格",
      "物主代词",
      "反身代词"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：指代一致、主格、宾格、物主代词，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-006",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "代词",
    "type": "易混辨析",
    "title": "it / one / that 怎么区分",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "三个词都能代替名词，但指代方式不同。",
    "points": [
      "<mark>it</mark> 指同一个东西，前面出现过，后面再提。",
      "<mark>one</mark> 指同类中的一个，不是同一个，常代替可数名词单数。",
      "<mark>that</mark> 常用于比较句中，代替前面提到的不可数名词或可数名词单数，避免重复。",
      "做题方法：问自己是“同一个”还是“同类另一个”。同一个用 it，同类一个用 one。"
    ],
    "cloze": [
      "it 指（同一个）东西。",
      "one 指同类中的（一个）。",
      "比较句中为避免重复可用（that）。"
    ],
    "keywords": [
      "it",
      "one",
      "that",
      "同一个",
      "同类一个"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：it、one、that、同一个，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-007",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "代词",
    "type": "易混辨析",
    "title": "some / any / each / every",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "不定代词重点看肯定否定、整体个体。",
    "points": [
      "some 多用于肯定句，也可用于希望得到肯定回答的疑问句。",
      "any 多用于否定句和疑问句，表示任一时也可用于肯定句。",
      "<mark>each</mark> 强调个体，每一个都分别看；<mark>every</mark> 强调整体中的每一个。",
      "either 表两者中任一，neither 表两者都不，both 表两者都。"
    ],
    "cloze": [
      "some 多用于（肯定句）。",
      "any 多用于否定句和（疑问句）。",
      "each 强调个体，every 强调（整体）。"
    ],
    "keywords": [
      "some",
      "any",
      "each",
      "every",
      "either",
      "neither",
      "both"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：some、any、each、every，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-008",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "数词",
    "type": "知识点",
    "title": "数词：基数词和序数词",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "数词题看是数量还是顺序。",
    "points": [
      "<mark>基数词</mark> 表数量：one、two、three；<mark>序数词</mark> 表顺序：first、second、third。",
      "分数表达：分子用基数词，分母用序数词；分子大于 1，分母加 s，如 two thirds。",
      "hundred、thousand、million 前有具体数字时不加 s；表示成百上千用 hundreds of。",
      "日期读法常用序数词，年份按两位两位读或整体读。"
    ],
    "cloze": [
      "表示数量用（基数词），表示顺序用（序数词）。",
      "two thirds 表示（三分之二）。",
      "hundreds of 表示（成百上千的）。"
    ],
    "keywords": [
      "基数词",
      "序数词",
      "分数",
      "hundreds of"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：基数词、序数词、分数、hundreds of，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-009",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "形容词副词",
    "type": "知识点",
    "title": "形容词副词：位置",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "先判断修饰谁。",
    "points": [
      "形容词主要修饰 <mark>名词</mark>，常放在名词前或系动词后作表语。",
      "副词主要修饰 <mark>动词、形容词、副词或整个句子</mark>。",
      "系动词后用形容词，不用副词，如 feel good、look nice、sound interesting。",
      "enough 修饰形容词/副词时放后面：old enough；修饰名词时放前面：enough time。"
    ],
    "cloze": [
      "形容词主要修饰（名词）。",
      "副词可以修饰动词、形容词、副词或（整个句子）。",
      "系动词后常接（形容词）。"
    ],
    "keywords": [
      "形容词",
      "副词",
      "系动词",
      "enough"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：形容词、副词、系动词、enough，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-010",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "形容词副词",
    "type": "知识点",
    "title": "形容词副词：比较级最高级",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "比较题先看比较范围。",
    "points": [
      "两者比较用 <mark>比较级</mark>，三者或以上用 <mark>最高级</mark>。",
      "比较级常见结构：A + be + 比较级 + than + B。",
      "最高级前通常有 the，范围常由 in/of/among 引出。",
      "易错：much、even、far、a little 可以修饰比较级；very 通常不修饰比较级。"
    ],
    "cloze": [
      "两者比较用（比较级）。",
      "三者或以上比较用（最高级）。",
      "much、even、far、a little 可以修饰（比较级）。"
    ],
    "keywords": [
      "比较级",
      "最高级",
      "than",
      "much",
      "even"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：比较级、最高级、than、much，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-011",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "形容词副词",
    "type": "易混辨析",
    "title": "hard / hardly 等易混副词",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "形副词下册常考形近但意思不同。",
    "points": [
      "hard 既可作形容词“困难的/硬的”，也可作副词“努力地”；hardly 表示 <mark>几乎不</mark>。",
      "late 表示晚，lately 表示最近；near 表示近，nearly 表示几乎。",
      "high 表示具体高度高，highly 表示高度地、非常地，常用于抽象评价。",
      "做题看中文意思还不够，要看它修饰动词还是表达否定意义。"
    ],
    "cloze": [
      "hardly 表示（几乎不）。",
      "lately 表示（最近）。",
      "nearly 表示（几乎）。"
    ],
    "keywords": [
      "hard",
      "hardly",
      "late",
      "lately",
      "near",
      "nearly"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：hard、hardly、late、lately，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-012",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "介词",
    "type": "知识点",
    "title": "介词：时间地点方向",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "介词题先看关系，不要只按中文硬翻。",
    "points": [
      "时间介词：at 用具体时刻，on 用具体某一天，in 用月份、季节、年份和较长时间。",
      "地点介词：at 强调点，in 强调内部，on 强调表面接触。",
      "方向介词：to 强调到某处，toward(s) 强调朝向，into 强调进入内部。",
      "介词后接名词、代词或 <mark>动名词</mark>，所以动词要变 doing。"
    ],
    "cloze": [
      "具体时刻常用介词（at）。",
      "月份、年份、季节常用介词（in）。",
      "介词后接动词时，动词通常变成（doing）。"
    ],
    "keywords": [
      "at",
      "on",
      "in",
      "to",
      "into",
      "介词后接动名词"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：at、on、in、to，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-013",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "介词",
    "type": "固定搭配",
    "title": "介词短语怎么背",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "按动词、形容词、名词三类背搭配。",
    "points": [
      "动词 + 介词：look at、listen to、wait for、depend on、believe in、arrive at/in。",
      "形容词 + 介词：be good at、be interested in、be proud of、be different from、be afraid of。",
      "名词 + 介词：reason for、answer to、key to、difference between、effect on。",
      "记忆方法：不要背孤立介词，要把 <mark>前面的词</mark> 一起背。"
    ],
    "cloze": [
      "be good at 后接名词或（doing）。",
      "the key to 中介词用（to）。",
      "介词短语要把前面的（词）一起背。"
    ],
    "keywords": [
      "look at",
      "listen to",
      "be good at",
      "key to",
      "doing"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：look at、listen to、be good at、key to，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-014",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "动词",
    "type": "知识点",
    "title": "动词：及物、不及物、系动词",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "动词决定句子骨架。",
    "points": [
      "及物动词 vt. 后面必须接宾语；不及物动词 vi. 后面不能直接接宾语，常加介词。",
      "系动词后接表语，常见 be、become、get、turn、look、sound、smell、taste、feel。",
      "情态动词后接动词原形，如 can do、must do、should do。",
      "非谓语要看固定搭配：want to do、enjoy doing、make sb. do。"
    ],
    "cloze": [
      "及物动词后面必须接（宾语）。",
      "系动词后接（表语）。",
      "情态动词后接动词（原形）。"
    ],
    "keywords": [
      "及物动词",
      "不及物动词",
      "系动词",
      "情态动词",
      "非谓语"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：及物动词、不及物动词、系动词、情态动词，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-015",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "五大基本句型",
    "type": "知识点",
    "title": "五大基本句型",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "五大句型是分析长句的骨架。",
    "points": [
      "五大基本句型：SV 主谓；SVC 主系表；SVO 主谓宾；SVOO 主谓双宾；SVOC <mark>主谓宾宾补</mark>。",
      "主系表中的 V 是系动词，后面的 C 是说明主语状态或身份的表语。",
      "双宾语通常是“人 + 物”，如 give me a book；宾补是补充说明宾语，如 make me happy。",
      "做长句时先找谓语，再判断属于哪种基本句型，修饰成分先放一边。"
    ],
    "cloze": [
      "五大句型包括主谓、主系表、主谓宾、主谓双宾和（主谓宾宾补）。",
      "give me a book 属于（主谓双宾）。",
      "make me happy 属于（主谓宾宾补）。"
    ],
    "keywords": [
      "SV",
      "SVC",
      "SVO",
      "SVOO",
      "主谓宾宾补"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：SV、SVC、SVO、SVOO，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-016",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "句子成分",
    "type": "知识点",
    "title": "句子成分：先找谓语",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "句子成分题别从第一个词开始硬翻。",
    "points": [
      "分析句子成分第一步是 <mark>先找谓语动词</mark>，再往前找主语，往后找宾语/表语/补语。",
      "定语修饰名词，常由形容词、介词短语、分词、不定式或从句充当。",
      "状语修饰动词、形容词、副词或整个句子，表示时间、地点、原因、条件、方式等。",
      "补语用于补充说明主语或宾语，常见宾补结构：make/find/keep + 宾语 + 形容词/名词。"
    ],
    "cloze": [
      "分析句子成分第一步是（先找谓语动词）。",
      "定语主要修饰（名词）。",
      "状语常表示时间、地点、原因、条件和（方式）。"
    ],
    "keywords": [
      "先找谓语动词",
      "主语",
      "宾语",
      "定语",
      "状语",
      "补语"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：先找谓语动词、主语、宾语、定语，做题时先看结构再看中文。"
  },
  {
    "id": "english-grammar-017",
    "subject": "english",
    "chapter": "大学英语基础语法",
    "section": "句子类型",
    "type": "知识点",
    "title": "句子类型：简单句并列句复合句",
    "source": "用户资料目录 + 专升本常考整理",
    "prompt": "句子类型看有几个谓语和连接词。",
    "points": [
      "简单句只有一个主谓结构，可以很长，因为定语、状语、插入语会把它拉长。",
      "并列句由并列连词连接两个或多个分句，如 and、but、or、so。",
      "复合句含有从句，如宾语从句、定语从句、状语从句。",
      "判断方法：先数谓语，再看连接词。一个主谓结构通常是简单句，多个主谓结构要看是并列还是从属。"
    ],
    "cloze": [
      "简单句通常只有一个（主谓结构）。",
      "and、but、or、so 常连接（并列句）。",
      "含有从句的句子叫（复合句）。"
    ],
    "keywords": [
      "简单句",
      "并列句",
      "复合句",
      "谓语",
      "连接词"
    ],
    "methodNote": "理解方法：英语先找谓语动词，再判断这个知识点修饰谁、充当什么成分。背关键词：简单句、并列句、复合句、谓语，做题时先看结构再看中文。"
  }
];
const state = {
  cards: loadCards(),
  activeId: null,
  mode: "all",
  studyView: "recite",
  answerVisible: false,
  query: "",
  subject: "computer",
};

const els = {
  totalCount: document.querySelector("#totalCount"),
  dueCount: document.querySelector("#dueCount"),
  starCount: document.querySelector("#starCount"),
  doneTodayCount: document.querySelector("#doneTodayCount"),
  activeCard: document.querySelector("#activeCard"),
  cardList: document.querySelector("#cardList"),
  searchInput: document.querySelector("#searchInput"),
  subjectFilter: document.querySelector("#subjectFilter"),
  showDueButton: document.querySelector("#showDueButton"),
  showNewButton: document.querySelector("#showNewButton"),
  showAllButton: document.querySelector("#showAllButton"),
  cloudSyncButton: document.querySelector("#cloudSyncButton"),
  cloudDialog: document.querySelector("#cloudDialog"),
  cloudForm: document.querySelector("#cloudForm"),
  closeCloudButton: document.querySelector("#closeCloudButton"),
  cancelCloudButton: document.querySelector("#cancelCloudButton"),
  loadCloudButton: document.querySelector("#loadCloudButton"),
  copyPublicLinkButton: document.querySelector("#copyPublicLinkButton"),
  copyEditLinkButton: document.querySelector("#copyEditLinkButton"),
  cloudSubmitButton: document.querySelector("#cloudSubmitButton"),
  cloudSlugInput: document.querySelector("#cloudSlugInput"),
  cloudNameInput: document.querySelector("#cloudNameInput"),
  cloudPinInput: document.querySelector("#cloudPinInput"),
  cloudPublicInput: document.querySelector("#cloudPublicInput"),
  shareBaseUrlInput: document.querySelector("#shareBaseUrlInput"),
  cloudStatus: document.querySelector("#cloudStatus"),
  toast: document.querySelector("#toast"),
};

function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function loadCards() {
  const progress = isPublicView() ? {} : loadProgress();
  return BUILTIN_CARDS.map((card) => ({
    ...card,
    stage: progress[card.id]?.stage ?? -1,
    status: progress[card.id]?.status || "new",
    starred: Boolean(progress[card.id]?.starred),
    nextReviewAt: progress[card.id]?.nextReviewAt || "",
    lastStudiedAt: progress[card.id]?.lastStudiedAt || "",
    history: Array.isArray(progress[card.id]?.history) ? progress[card.id].history : [],
  }));
}

function saveProgress() {
  if (isPublicView()) {
    return false;
  }
  const progress = {};
  state.cards.forEach((card) => {
    progress[card.id] = {
      stage: card.stage,
      status: card.status,
      starred: card.starred,
      nextReviewAt: card.nextReviewAt,
      lastStudiedAt: card.lastStudiedAt,
      history: card.history,
    };
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  scheduleCloudSync();
  return true;
}

function isPublicView() {
  return Boolean(PUBLIC_VIEWER_SLUG);
}

function isSharedEditView() {
  return Boolean(EDITOR_VIEW_SLUG) && !isPublicView();
}

function normalizeCloudSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}

function getDefaultCloudConfig() {
  return {
    slug: "",
    displayName: "",
    pin: "",
    isPublic: true,
  };
}

function getCloudConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(CLOUD_CONFIG_KEY) || "{}");
    return {
      ...getDefaultCloudConfig(),
      ...saved,
      slug: normalizeCloudSlug(saved.slug),
      isPublic: saved.isPublic !== false,
    };
  } catch {
    return getDefaultCloudConfig();
  }
}

function saveCloudConfig(config) {
  localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify({
    slug: normalizeCloudSlug(config.slug),
    displayName: String(config.displayName || "").trim().slice(0, 32),
    pin: String(config.pin || ""),
    isPublic: config.isPublic !== false,
  }));
}

function normalizeShareBaseUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) {
    return "";
  }
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") {
      return "";
    }
    url.search = "";
    url.hash = "";
    const lastPart = url.pathname.split("/").pop();
    if (lastPart && !lastPart.includes(".") && !url.pathname.endsWith("/")) {
      url.pathname = `${url.pathname}/`;
    }
    return url.href;
  } catch {
    return "";
  }
}

function getCurrentHttpsBaseUrl() {
  if (window.location.protocol !== "https:") {
    return "";
  }
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  return normalizeShareBaseUrl(url.href);
}

function getShareBaseUrl() {
  const saved = normalizeShareBaseUrl(localStorage.getItem(SHARE_BASE_URL_KEY));
  return saved || getCurrentHttpsBaseUrl() || DEFAULT_SHARE_BASE_URL;
}

function saveShareBaseUrl(value) {
  const normalized = normalizeShareBaseUrl(value);
  if (!normalized) {
    return "";
  }
  localStorage.setItem(SHARE_BASE_URL_KEY, normalized);
  return normalized;
}

function setCloudStatus(message, tone = "neutral") {
  if (!els.cloudStatus) {
    return;
  }
  els.cloudStatus.textContent = message;
  els.cloudStatus.dataset.tone = tone;
}

function setCloudBusy(isBusy) {
  [
    els.loadCloudButton,
    els.copyPublicLinkButton,
    els.copyEditLinkButton,
    els.cloudSubmitButton,
  ].forEach((button) => {
    if (button) {
      button.disabled = isBusy;
    }
  });
  if (els.cloudSubmitButton) {
    els.cloudSubmitButton.textContent = isBusy
      ? (isSharedEditView() ? "正在连接..." : "正在同步...")
      : (isSharedEditView() ? "验证密码并连接" : "保存并开启同步");
  }
}

function cloudErrorMessage(error) {
  const message = String(error?.message || error || "");
  if (message.includes("Could not find the function") || message.includes("recitation_cloud")) {
    return "云端还没初始化。请先在 Supabase 的 SQL Editor 执行 supabase-setup.sql。";
  }
  if (message.includes("invalid slug")) {
    return "公开编号只能使用英文小写、数字、横线或下划线，长度为 3 到 32 位。";
  }
  if (message.includes("wrong pin")) {
    return "编辑密码不正确。";
  }
  if (message.includes("cloud profile not found")) {
    return "没有找到这个云存档，请先用“保存并开启同步”创建。";
  }
  if (message.includes("cloud request timeout") || message.includes("AbortError")) {
    return "连接云端超过 15 秒，已自动停止。请切换网络或稍后重试。";
  }
  if (message.includes("Failed to fetch") || message.includes("Load failed") || message.includes("NetworkError")) {
    return "当前网络无法连接 Supabase，本机数据没有丢失，可以稍后再同步。";
  }
  return message || "云同步失败，请稍后再试。";
}

async function cloudRequest(path, options = {}) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeoutId = controller
    ? window.setTimeout(() => controller.abort(), CLOUD_REQUEST_TIMEOUT_MS)
    : null;
  try {
    const response = await fetch(`${SUPABASE_URL}${path}`, {
      ...options,
      signal: options.signal || controller?.signal,
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
    const text = await response.text();
    if (!response.ok) {
      let detail = text;
      try {
        const parsed = JSON.parse(text);
        detail = parsed.message || parsed.error_description || parsed.error || text;
      } catch {
        // Supabase may return plain text.
      }
      throw new Error(detail || `云端请求失败 ${response.status}`);
    }
    if (!text) {
      return null;
    }
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error("cloud request timeout");
    }
    throw error;
  } finally {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
    }
  }
}

function buildCloudSnapshot() {
  const progress = {};
  state.cards.forEach((card) => {
    progress[card.id] = {
      stage: card.stage,
      status: card.status,
      starred: card.starred,
      nextReviewAt: card.nextReviewAt,
      lastStudiedAt: card.lastStudiedAt,
      history: card.history,
    };
  });
  return {
    version: 1,
    savedAt: new Date().toISOString(),
    progress,
  };
}

function applyCloudSnapshot(snapshot) {
  const progress = snapshot && typeof snapshot.progress === "object"
    ? snapshot.progress
    : {};
  state.cards = BUILTIN_CARDS.map((card) => ({
    ...card,
    stage: progress[card.id]?.stage ?? -1,
    status: progress[card.id]?.status || "new",
    starred: Boolean(progress[card.id]?.starred),
    nextReviewAt: progress[card.id]?.nextReviewAt || "",
    lastStudiedAt: progress[card.id]?.lastStudiedAt || "",
    history: Array.isArray(progress[card.id]?.history) ? progress[card.id].history : [],
  }));
  if (!state.cards.some((card) => card.id === state.activeId)) {
    state.activeId = null;
  }
  return Object.keys(progress).length;
}

function buildShareLink(slug, mode) {
  const normalizedSlug = normalizeCloudSlug(slug);
  const baseUrl = normalizeShareBaseUrl(els.shareBaseUrlInput?.value) || getShareBaseUrl();
  if (!normalizedSlug || !baseUrl) {
    return "";
  }
  const url = new URL(baseUrl);
  url.search = "";
  url.hash = "";
  url.searchParams.set(mode, normalizedSlug);
  return url.href;
}

async function copyText(value) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

function openCloudDialog() {
  const config = getCloudConfig();
  const slug = isSharedEditView() ? EDITOR_VIEW_SLUG : config.slug;
  els.cloudSlugInput.value = slug;
  els.cloudSlugInput.readOnly = isSharedEditView();
  els.cloudNameInput.value = isSharedEditView() ? "" : config.displayName;
  els.cloudPinInput.value = config.slug === slug ? config.pin : "";
  els.cloudPublicInput.checked = config.isPublic;
  els.shareBaseUrlInput.value = getShareBaseUrl();
  els.cloudSubmitButton.textContent = isSharedEditView() ? "验证密码并连接" : "保存并开启同步";
  setCloudStatus(
    isSharedEditView()
      ? `协作编号：${slug}。输入编辑密码后，会加载并修改同一份云端进度。`
      : config.slug
        ? `当前已连接：${config.slug}。本机变化会自动同步到云端。`
        : "填写公开编号和编辑密码，把当前本机进度保存到云端。",
  );
  if (els.cloudDialog.showModal) {
    els.cloudDialog.showModal();
  } else {
    els.cloudDialog.setAttribute("open", "");
  }
}

function closeCloudDialog() {
  if (els.cloudDialog.close) {
    els.cloudDialog.close();
  } else {
    els.cloudDialog.removeAttribute("open");
  }
}

async function saveCloudNow({ showStatus = false } = {}) {
  if (isPublicView()) {
    return false;
  }
  const config = getCloudConfig();
  if (!config.slug || !config.pin) {
    return false;
  }
  if (cloudSaveInFlight) {
    cloudSaveQueued = true;
    return false;
  }
  cloudSaveInFlight = true;
  setCloudBusy(true);
  setCloudStatus("正在保存到云端...", "loading");
  try {
    const snapshot = buildCloudSnapshot();
    await cloudRequest("/rest/v1/rpc/save_recitation_cloud", {
      method: "POST",
      body: JSON.stringify({
        p_slug: config.slug,
        p_pin: config.pin,
        p_snapshot: snapshot,
        p_display_name: config.displayName || config.slug,
        p_is_public: config.isPublic,
      }),
    });
    const time = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
    setCloudStatus(`已同步 ${Object.keys(snapshot.progress).length} 张卡 · ${time}`, "ok");
    if (showStatus) {
      showToast("当前背诵进度已保存到云端");
    }
    return true;
  } catch (error) {
    const message = cloudErrorMessage(error);
    setCloudStatus(message, "error");
    if (showStatus) {
      showToast(message);
    }
    return false;
  } finally {
    cloudSaveInFlight = false;
    setCloudBusy(false);
    if (cloudSaveQueued) {
      cloudSaveQueued = false;
      scheduleCloudSync();
    }
  }
}

function scheduleCloudSync() {
  if (isPublicView() || suppressCloudSync) {
    return;
  }
  const config = getCloudConfig();
  if (!config.slug || !config.pin) {
    return;
  }
  window.clearTimeout(cloudSyncTimer);
  cloudSyncTimer = window.setTimeout(() => {
    saveCloudNow();
  }, 1000);
}

async function loadCloudSnapshot(slug, pin = "") {
  return cloudRequest("/rest/v1/rpc/load_recitation_cloud", {
    method: "POST",
    body: JSON.stringify({
      p_slug: normalizeCloudSlug(slug),
      p_pin: pin,
    }),
  });
}

async function loadCloudToLocal({ silent = false } = {}) {
  if (isPublicView()) {
    return false;
  }
  const config = getCloudConfig();
  if (!config.slug || !config.pin) {
    if (!silent) {
      setCloudStatus("请先填写公开编号和编辑密码。", "error");
    }
    return false;
  }
  if (!silent) {
    setCloudStatus("正在从云端加载...", "loading");
    setCloudBusy(true);
  }
  try {
    const data = await loadCloudSnapshot(config.slug, config.pin);
    const count = applyCloudSnapshot(data?.snapshot || {});
    suppressCloudSync = true;
    saveProgress();
    suppressCloudSync = false;
    render();
    setCloudStatus(`已从云端加载 ${count} 张卡的学习进度。`, "ok");
    if (!silent) {
      showToast("云端进度已加载到本机");
    }
    return true;
  } catch (error) {
    const message = cloudErrorMessage(error);
    if (!silent) {
      setCloudStatus(message, "error");
      showToast(message);
    }
    return false;
  } finally {
    suppressCloudSync = false;
    if (!silent) {
      setCloudBusy(false);
    }
  }
}

async function connectSharedEditCloud() {
  const slug = normalizeCloudSlug(EDITOR_VIEW_SLUG || els.cloudSlugInput.value);
  const pin = els.cloudPinInput.value.trim();
  if (pin.length < 4) {
    setCloudStatus("编辑密码至少 4 位。", "error");
    return false;
  }
  setCloudBusy(true);
  setCloudStatus("正在验证编辑密码...", "loading");
  try {
    await cloudRequest("/rest/v1/rpc/verify_recitation_cloud_pin", {
      method: "POST",
      body: JSON.stringify({ p_slug: slug, p_pin: pin }),
    });
    saveCloudConfig({
      slug,
      pin,
      displayName: els.cloudNameInput.value,
      isPublic: els.cloudPublicInput.checked,
    });
    const loaded = await loadCloudToLocal({ silent: false });
    if (loaded) {
      closeCloudDialog();
      showToast("已连接协作云档，之后的复习会自动同步");
    }
    return loaded;
  } catch (error) {
    const message = cloudErrorMessage(error);
    setCloudStatus(message, "error");
    showToast(message);
    return false;
  } finally {
    setCloudBusy(false);
  }
}

async function loadPublicView() {
  if (!isPublicView()) {
    return;
  }
  document.body.classList.add("public-view");
  try {
    const data = await loadCloudSnapshot(PUBLIC_VIEWER_SLUG);
    const count = applyCloudSnapshot(data?.snapshot || {});
    render();
    const title = data?.display_name || `${PUBLIC_VIEWER_SLUG} 的背诵进度`;
    document.title = `${title} - 专升本知识点背诵`;
    const heading = document.querySelector(".topbar h1");
    if (heading) {
      heading.textContent = title;
    }
    showToast(`已读取公开进度，共 ${count} 张卡`);
  } catch (error) {
    showToast(cloudErrorMessage(error));
  }
}

async function copyPublicLink() {
  const slug = normalizeCloudSlug(els.cloudSlugInput.value);
  const link = buildShareLink(slug, "public");
  if (!slug || !link) {
    setCloudStatus("请先填写公开编号和正确的 https 网页地址。", "error");
    return;
  }
  saveShareBaseUrl(els.shareBaseUrlInput.value);
  try {
    await copyText(link);
    setCloudStatus(`公开只读链接已复制：${link}`, "ok");
    showToast("公开链接已复制");
  } catch {
    setCloudStatus(`请手动复制：${link}`, "error");
  }
}

async function copyEditLink() {
  const slug = normalizeCloudSlug(els.cloudSlugInput.value);
  const link = buildShareLink(slug, "edit");
  if (!slug || !link) {
    setCloudStatus("请先填写公开编号和正确的 https 网页地址。", "error");
    return;
  }
  saveShareBaseUrl(els.shareBaseUrlInput.value);
  try {
    await copyText(link);
    setCloudStatus(`协作链接已复制：${link}。对方仍需编辑密码。`, "ok");
    showToast("协作链接已复制");
  } catch {
    setCloudStatus(`请手动复制：${link}`, "error");
  }
}

async function loadCloudFromDialog() {
  if (isSharedEditView()) {
    await connectSharedEditCloud();
    return;
  }
  const slug = normalizeCloudSlug(els.cloudSlugInput.value);
  const pin = els.cloudPinInput.value.trim();
  if (slug.length < 3 || pin.length < 4) {
    setCloudStatus("请填写至少 3 位的公开编号和至少 4 位的编辑密码。", "error");
    return;
  }
  const shareBaseUrl = saveShareBaseUrl(els.shareBaseUrlInput.value);
  if (!shareBaseUrl) {
    setCloudStatus("网页地址必须是 https:// 开头的 GitHub Pages 地址。", "error");
    return;
  }
  saveCloudConfig({
    slug,
    pin,
    displayName: els.cloudNameInput.value,
    isPublic: els.cloudPublicInput.checked,
  });
  await loadCloudToLocal({ silent: false });
}

async function handleCloudSubmit(event) {
  event.preventDefault();
  if (isSharedEditView()) {
    await connectSharedEditCloud();
    return;
  }
  const slug = normalizeCloudSlug(els.cloudSlugInput.value);
  const pin = els.cloudPinInput.value.trim();
  if (slug.length < 3) {
    setCloudStatus("公开编号至少 3 位，只能使用英文小写、数字、横线或下划线。", "error");
    return;
  }
  if (pin.length < 4) {
    setCloudStatus("编辑密码至少 4 位。", "error");
    return;
  }
  const shareBaseUrl = saveShareBaseUrl(els.shareBaseUrlInput.value);
  if (!shareBaseUrl) {
    setCloudStatus("网页地址必须是 https:// 开头的 GitHub Pages 地址。", "error");
    return;
  }
  els.cloudSlugInput.value = slug;
  els.shareBaseUrlInput.value = shareBaseUrl;
  saveCloudConfig({
    slug,
    pin,
    displayName: els.cloudNameInput.value,
    isPublic: els.cloudPublicInput.checked,
  });
  await saveCloudNow({ showStatus: true });
}

function setupCloudUi() {
  if (isPublicView()) {
    document.body.classList.add("public-view");
    els.cloudSyncButton.hidden = true;
    return;
  }
  if (isSharedEditView()) {
    document.body.classList.add("shared-edit-view");
  }
}

function initializeCloudMode() {
  if (isPublicView()) {
    loadPublicView();
    return;
  }
  if (isSharedEditView()) {
    const config = getCloudConfig();
    if (config.slug === EDITOR_VIEW_SLUG && config.pin) {
      loadCloudToLocal({ silent: false });
    } else {
      window.setTimeout(openCloudDialog, 150);
    }
    return;
  }
  loadCloudToLocal({ silent: true });
}

function isDue(card, date = new Date()) {
  return Boolean(card.nextReviewAt && new Date(card.nextReviewAt) <= date);
}

function learnedToday(card) {
  return card.history.some((entry) => todayKey(new Date(entry.time)) === todayKey());
}

function statusOf(card) {
  if (isDue(card)) {
    return "due";
  }
  if (card.stage < 0 && !card.nextReviewAt) {
    return "new";
  }
  if (card.stage >= REVIEW_STEPS.length - 1) {
    return "mature";
  }
  return "learning";
}

function formatDateTime(value) {
  if (!value) {
    return "未安排";
  }
  const date = new Date(value);
  const sameDay = todayKey(date) === todayKey();
  const day = sameDay ? "今天" : `${date.getMonth() + 1}/${date.getDate()}`;
  return `${day} ${date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}`;
}

function escapeHTML(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function trustedMarkedText(value) {
  return String(value || "")
    .split(/(<mark>|<\/mark>)/)
    .map((part) => {
      if (part === "<mark>" || part === "</mark>") {
        return part;
      }
      return escapeHTML(part);
    })
    .join("");
}

function clozeText(line, reveal) {
  const safe = escapeHTML(line);
  const fullWidthParen = /\uff08([^\uff09]+)\uff09/g;
  const halfWidthParen = /\(([^)]+)\)/g;
  const inputFor = (answer) =>
    `（<input class="cloze-input" data-cloze-input data-cloze-answer="${answer}" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="填空答案">）`;
  if (reveal) {
    return safe
      .replace(fullWidthParen, "（<mark>$1</mark>）")
      .replace(halfWidthParen, "（<mark>$1</mark>）");
  }
  return safe
    .replace(fullWidthParen, (_, answer) => inputFor(answer))
    .replace(halfWidthParen, (_, answer) => inputFor(answer));
}

function renderClozeBlanks(card) {
  return `
    <ol class="answer-list cloze-form">
      ${card.cloze.map((item) => `<li class="cloze-row">${clozeText(item, state.answerVisible)}</li>`).join("")}
    </ol>
    ${state.answerVisible ? "" : '<div class="answer-feedback" data-cloze-feedback>输入后点“检查答案”，错的会变红。</div>'}`;
}

function methodNoteFor(card) {
  if (card.methodNote) {
    return card.methodNote;
  }
  const keys = (card.keywords || []).slice(0, 4).join(" / ");
  if (card.subject === "english") {
    return `做题时先找谓语动词，再看这个知识点在句子里充当什么成分。关键词：${keys}。`;
  }
  return `先把这个点放回“人、机器、原理、分类、趋势”的框架里，再背关键词。关键词：${keys}。`;
}

function renderMethodPanel(card) {
  return `
    <section class="method-panel" aria-label="理解方法">
      <div class="method-heading">
        <strong>理解方法</strong>
        <span>我帮你写好的记忆线索</span>
      </div>
      <p>${escapeHTML(methodNoteFor(card))}</p>
      <div class="method-list">
        ${(card.keywords || []).slice(0, 6).map((keyword) => `<span>${escapeHTML(keyword)}</span>`).join("")}
      </div>
    </section>`;
}

function filteredCards() {
  const query = state.query.toLowerCase();
  return state.cards
    .filter((card) => state.subject === "all" || card.subject === state.subject)
    .filter((card) => {
      const text = [card.title, card.chapter, card.section, card.type, card.prompt, card.points.join(" ")].join(" ").toLowerCase();
      return !query || text.includes(query);
    })
    .filter((card) => {
      if (state.mode === "due") {
        return isDue(card);
      }
      if (state.mode === "new") {
        return statusOf(card) === "new";
      }
      return true;
    })
    .sort((a, b) => {
      const dueDiff = Number(isDue(b)) - Number(isDue(a));
      if (dueDiff) {
        return dueDiff;
      }
      return (a.nextReviewAt || "9999").localeCompare(b.nextReviewAt || "9999") || a.title.localeCompare(b.title, "zh-CN");
    });
}

function activeCard() {
  return state.cards.find((card) => card.id === state.activeId) || null;
}

function chooseActive(forceFirst = false) {
  const cards = filteredCards();
  if (!cards.length) {
    state.activeId = null;
    state.answerVisible = false;
    return;
  }
  if (forceFirst || !cards.some((card) => card.id === state.activeId)) {
    state.activeId = cards[0].id;
    state.answerVisible = false;
  }
}

function renderStats() {
  els.totalCount.textContent = state.cards.length;
  els.dueCount.textContent = state.cards.filter(isDue).length;
  els.starCount.textContent = state.cards.filter((card) => card.starred).length;
  els.doneTodayCount.textContent = state.cards.filter(learnedToday).length;
}

function renderModeButtons() {
  [
    [els.showDueButton, "due"],
    [els.showNewButton, "new"],
    [els.showAllButton, "all"],
  ].forEach(([button, mode]) => button.classList.toggle("primary-button", state.mode === mode));
  document.querySelectorAll("[data-study-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.studyView === state.studyView);
  });
}

function renderAnswer(card) {
  if (state.studyView === "cloze") {
    return renderClozeBlanks(card);
  }
  if (state.studyView === "understand") {
    return `
      ${renderMethodPanel(card)}
      <ol class="answer-list compact-list">
        ${card.points.slice(0, 3).map((point) => `<li>${trustedMarkedText(point)}</li>`).join("")}
      </ol>`;
  }
  if (!state.answerVisible) {
    return `<div class="mask-box">答案已盖住。先看标题和提示，尽量把关键词背出来。</div>`;
  }
  return `<ol class="answer-list">${card.points.map((point) => `<li>${trustedMarkedText(point)}</li>`).join("")}</ol>`;
}

function renderCard() {
  const card = activeCard();
  if (!card) {
    els.activeCard.innerHTML = `
      <div class="empty-card">
        <div>
          <h3>当前没有卡片</h3>
          <p>可以切到“全部抽查”，或者等下一批资料导入。</p>
        </div>
      </div>`;
    return;
  }

  els.activeCard.innerHTML = `
    <div>
      <p class="prompt">${escapeHTML(card.chapter)} / ${escapeHTML(card.section)}</p>
      <h3 class="card-title">${escapeHTML(card.title)}</h3>
      <div class="card-meta">
        <span>${escapeHTML(card.type)}</span>
        <span class="tag">${card.starred ? "重点" : "书上总结"}</span>
        <span>下次：${formatDateTime(card.nextReviewAt)}</span>
      </div>
      <p class="prompt">${escapeHTML(card.prompt)}</p>
      ${renderAnswer(card)}
    </div>
    <div class="card-actions">
      ${state.studyView !== "understand" ? `<button class="secondary-button" data-action="toggle-answer">${state.answerVisible ? "隐藏答案" : "显示答案"}</button>` : ""}
      ${state.studyView === "cloze" && !state.answerVisible ? '<button class="secondary-button" data-action="check-cloze">检查答案</button>' : ""}
      ${state.studyView !== "cloze" ? '<button class="secondary-button" data-action="show-cloze">填空背</button>' : '<button class="secondary-button" data-action="show-recite">背诵知识点</button>'}
      ${isPublicView()
        ? '<span class="readonly-badge">公开只读</span>'
        : `
          <button class="secondary-button" data-action="star">${card.starred ? "取消重点" : "标重点"}</button>
          <button class="primary-button" data-action="remember">${card.stage < 0 ? "背完" : "会了"}</button>
          <button class="secondary-button" data-action="fuzzy">模糊</button>
          <button class="danger-button" data-action="forgot">忘了</button>
        `}
    </div>`;
}

function renderList() {
  const cards = filteredCards();
  if (!cards.length) {
    els.cardList.innerHTML = `<div class="list-item"><strong>暂无卡片</strong><span>换个筛选条件看看</span></div>`;
    return;
  }
  els.cardList.innerHTML = cards.map((card) => `
    <button class="list-item${card.id === state.activeId ? " active" : ""}" data-id="${escapeHTML(card.id)}" type="button">
      <strong>${escapeHTML(card.title)}</strong>
      <span>${escapeHTML(card.type)} · ${statusOf(card)} · ${card.starred ? "重点" : "普通"}</span>
    </button>`).join("");
}

function render() {
  chooseActive();
  renderStats();
  renderModeButtons();
  renderCard();
  renderList();
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => els.toast.classList.remove("show"), 2200);
}

function normalizeClozeValue(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s，。、“”‘’；;：:（）()\[\]{}《》<>\/\\\-_.·]/g, "");
}

function checkClozeAnswers() {
  const inputs = Array.from(els.activeCard.querySelectorAll("[data-cloze-input]"));
  if (!inputs.length) {
    return;
  }
  let filled = 0;
  let correct = 0;
  inputs.forEach((input) => {
    const userAnswer = normalizeClozeValue(input.value);
    const expectedAnswer = normalizeClozeValue(input.dataset.clozeAnswer);
    input.classList.remove("correct", "wrong");
    if (!userAnswer) {
      return;
    }
    filled += 1;
    if (userAnswer === expectedAnswer) {
      correct += 1;
      input.classList.add("correct");
    } else {
      input.classList.add("wrong");
    }
  });
  const feedback = els.activeCard.querySelector("[data-cloze-feedback]");
  if (!feedback) {
    return;
  }
  feedback.classList.toggle("good", filled > 0 && correct === filled);
  feedback.classList.toggle("bad", filled > 0 && correct !== filled);
  feedback.textContent = filled === 0
    ? "先输入答案，再检查。"
    : `已填 ${filled} 个，对 ${correct} 个；想看标准答案就点“显示答案”。`;
}

function scheduleNext(card, result) {
  if (isPublicView()) {
    return;
  }
  const completedAt = new Date();
  let nextStage = 0;
  let delay = REVIEW_STEPS[0].ms;

  if (result === "remember") {
    nextStage = Math.min(card.stage + 1, REVIEW_STEPS.length - 1);
    if (card.stage < 0) {
      nextStage = 0;
    }
    delay = REVIEW_STEPS[nextStage].ms;
  }
  if (result === "fuzzy") {
    nextStage = Math.max(0, card.stage);
    delay = REVIEW_STEPS[0].ms;
    card.starred = true;
  }
  if (result === "forgot") {
    nextStage = -1;
    delay = 5 * 60 * 1000;
    card.starred = true;
  }

  const nextReview = new Date(completedAt.getTime() + delay);
  card.stage = nextStage;
  card.status = nextStage >= REVIEW_STEPS.length - 1 ? "mature" : "learning";
  card.nextReviewAt = nextReview.toISOString();
  card.lastStudiedAt = completedAt.toISOString();
  card.history.push({
    time: completedAt.toISOString(),
    result,
    nextReviewAt: card.nextReviewAt,
  });
  saveProgress();
  state.answerVisible = false;
  chooseActive(true);
  render();
  showToast(`下次复习：${formatDateTime(card.nextReviewAt)}`);
}

function handleAction(action) {
  const card = activeCard();
  if (!card) {
    return;
  }
  if (action === "toggle-answer") {
    state.answerVisible = !state.answerVisible;
    renderCard();
    return;
  }
  if (action === "show-cloze") {
    state.studyView = "cloze";
    state.answerVisible = false;
    render();
    return;
  }
  if (action === "show-recite") {
    state.studyView = "recite";
    state.answerVisible = false;
    render();
    return;
  }
  if (isPublicView()) {
    return;
  }
  if (action === "star") {
    card.starred = !card.starred;
    saveProgress();
    render();
    return;
  }
  if (action === "check-cloze") {
    checkClozeAnswers();
    return;
  }
  if (["remember", "fuzzy", "forgot"].includes(action)) {
    scheduleNext(card, action);
  }
}

function setMode(mode) {
  state.mode = mode;
  state.activeId = null;
  state.answerVisible = false;
  render();
}

function bindEvents() {
  els.cloudSyncButton.addEventListener("click", openCloudDialog);
  els.closeCloudButton.addEventListener("click", closeCloudDialog);
  els.cancelCloudButton.addEventListener("click", closeCloudDialog);
  els.cloudForm.addEventListener("submit", handleCloudSubmit);
  els.loadCloudButton.addEventListener("click", loadCloudFromDialog);
  els.copyPublicLinkButton.addEventListener("click", copyPublicLink);
  els.copyEditLinkButton.addEventListener("click", copyEditLink);
  els.showDueButton.addEventListener("click", () => setMode("due"));
  els.showNewButton.addEventListener("click", () => setMode("new"));
  els.showAllButton.addEventListener("click", () => setMode("all"));
  els.searchInput.addEventListener("input", (event) => {
    state.query = event.target.value.trim();
    state.activeId = null;
    render();
  });
  els.subjectFilter.addEventListener("change", (event) => {
    state.subject = event.target.value;
    state.activeId = null;
    render();
  });
  document.querySelectorAll("[data-study-view]").forEach((button) => {
    button.addEventListener("click", () => {
      state.studyView = button.dataset.studyView;
      state.answerVisible = false;
      render();
    });
  });
  els.activeCard.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (button) {
      handleAction(button.dataset.action);
    }
  });
  els.cardList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-id]");
    if (!button) {
      return;
    }
    state.activeId = button.dataset.id;
    state.answerVisible = false;
    state.mode = "all";
    render();
  });
}

setupCloudUi();
bindEvents();
render();
initializeCloudMode();
