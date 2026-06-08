const STORAGE_KEY = "zsb-recitation-progress:v1";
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
    "keywords": ["人工智能", "图灵机", "图灵测试", "人机对话", "图灵奖", "读写头"]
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
    "keywords": ["假想的机器", "符号", "读写头", "通用图灵机", "可计算性理论"]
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
    "keywords": ["人类智能", "人机对话", "人工智能"]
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
    "keywords": ["计算机", "存储程序", "程序控制", "运算器", "控制器", "存储器", "输入设备", "输出设备", "二进制"]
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
    "keywords": ["1834", "巴贝奇", "分析机", "现代通用计算机的雏形"]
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
    "keywords": ["香农", "信息熵"]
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
    "keywords": ["1946", "ENIAC", "宾夕法尼亚大学", "十进制", "存储器"]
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
    "keywords": ["EDVAC", "第二台电子计算机", "二进制", "存储程序控制", "运算器", "控制器"]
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
    "keywords": ["UNIVAC", "UNIVAC-I", "商业计算机", "计算机工业"]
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
    "keywords": ["十进制", "算筹", "算盘", "M103", "神威·太湖之光"]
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
    "keywords": ["计算尺", "帕斯卡", "加法器", "莱布尼兹", "分析机"]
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
    "keywords": ["电子管", "晶体管", "中小规模集成电路", "大规模", "超大规模", "第四代", "Intel 4004"]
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
    "keywords": ["九章", "祖冲之", "硬件发展", "量子计算机"]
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
    "keywords": ["巨型化", "微型化", "网络化", "智能化"]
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
    "keywords": ["嵌入式", "银河", "巨型计算机", "工作站", "微型机", "个人计算机"]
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
    "keywords": ["阿兰·图灵", "冯·诺依曼", "著名计算机", "发展阶段", "计算思维", "计算机文化"]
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
    "keywords": ["ENIAC", "EDVAC", "UNIVAC-I", "M103", "神威·太湖之光"]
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
    "keywords": ["速度快", "精度高", "存储能力", "逻辑判断", "程序", "通用性"]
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
  const progress = loadProgress();
  return BUILTIN_CARDS.map((card) => ({
    ...card,
    stage: progress[card.id]?.stage ?? -1,
    status: progress[card.id]?.status || "new",
    starred: Boolean(progress[card.id]?.starred),
    note: progress[card.id]?.note || "",
    nextReviewAt: progress[card.id]?.nextReviewAt || "",
    lastStudiedAt: progress[card.id]?.lastStudiedAt || "",
    history: Array.isArray(progress[card.id]?.history) ? progress[card.id].history : [],
  }));
}

function saveProgress() {
  const progress = {};
  state.cards.forEach((card) => {
    progress[card.id] = {
      stage: card.stage,
      status: card.status,
      starred: card.starred,
      note: card.note,
      nextReviewAt: card.nextReviewAt,
      lastStudiedAt: card.lastStudiedAt,
      history: card.history,
    };
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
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
  if (reveal) {
    return safe
      .replace(/（([^）]+)）/g, "（<mark>$1</mark>）")
      .replace(/\(([^)]+)\)/g, "（<mark>$1</mark>）");
  }
  return safe
    .replace(/（[^）]+）/g, "（____）")
    .replace(/\([^)]+\)/g, "（____）");
}

function normalizeAnswer(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[，。、“”‘’（）()《》：:；;,.·\s-]/g, "");
}

function extractClozeAnswers(line) {
  const answers = [];
  String(line || "").replace(/（([^）]+)）|\(([^)]+)\)/g, (_, chinese, english) => {
    answers.push(chinese || english || "");
    return "";
  });
  return answers;
}

function renderClozeLineInput(line, lineIndex) {
  let blankIndex = 0;
  const safeLine = escapeHTML(line);
  return safeLine.replace(/（([^）]+)）|\(([^)]+)\)/g, (_, chinese, english) => {
    const answer = chinese || english || "";
    const id = `cloze-${lineIndex}-${blankIndex}`;
    blankIndex += 1;
    return `（<input class="cloze-input" id="${id}" data-cloze-input data-answer="${escapeHTML(answer)}" autocomplete="off" placeholder="输入答案">）`;
  });
}

function renderClozeInputs(card) {
  return `
    <ol class="answer-list cloze-form">
      ${card.cloze.map((item, index) => `<li class="cloze-row">${renderClozeLineInput(item, index)}</li>`).join("")}
    </ol>
    <div class="answer-feedback" id="clozeFeedback">填完后点“检查填空”，错的地方会直接标出来。</div>`;
}

function checkClozeAnswers() {
  const inputs = Array.from(els.activeCard.querySelectorAll("[data-cloze-input]"));
  if (!inputs.length) {
    return;
  }
  let correct = 0;
  inputs.forEach((input) => {
    const expected = input.dataset.answer || "";
    const ok = normalizeAnswer(input.value) === normalizeAnswer(expected);
    input.classList.toggle("correct", ok);
    input.classList.toggle("wrong", !ok);
    input.title = ok ? "答对了" : `正确答案：${expected}`;
    if (ok) {
      correct += 1;
    }
  });
  const feedback = els.activeCard.querySelector("#clozeFeedback");
  if (feedback) {
    feedback.classList.toggle("good", correct === inputs.length);
    feedback.classList.toggle("bad", correct !== inputs.length);
    feedback.textContent = correct === inputs.length
      ? `全对：${correct}/${inputs.length}`
      : `答对 ${correct}/${inputs.length}。红框点一下可以看正确答案提示。`;
  }
}

function renderNotePanel(card) {
  return `
    <section class="note-panel" aria-label="方法注记">
      <div class="note-heading">
        <strong>方法注记</strong>
        <span>口诀、易错点、老师说的方法都写这里</span>
      </div>
      <textarea class="note-textarea" data-note-input rows="3" placeholder="例：冯·诺依曼 = 二进制 + 存储程序 + 五大部件">${escapeHTML(card.note)}</textarea>
      <div class="note-actions">
        <button class="secondary-button" data-action="save-note" type="button">保存注记</button>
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
    if (state.answerVisible) {
      return `<ol class="answer-list">${card.cloze.map((item) => `<li>${clozeText(item, true)}</li>`).join("")}</ol>`;
    }
    return renderClozeInputs(card);
  }
  if (state.studyView === "check") {
    if (!state.answerVisible) {
      return `<div class="mask-box">先在心里默背：人物/机器/年份/关键词。背完点“显示答案”。</div>`;
    }
    return `<ol class="answer-list">${card.cloze.map((item) => `<li>${clozeText(item, true)}</li>`).join("")}</ol>`;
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
      ${renderNotePanel(card)}
    </div>
    <div class="card-actions">
      ${state.studyView === "cloze" && !state.answerVisible ? '<button class="primary-button" data-action="check-cloze">检查填空</button>' : ""}
      <button class="secondary-button" data-action="toggle-answer">${state.answerVisible ? "隐藏答案" : "显示答案"}</button>
      <button class="secondary-button" data-action="star">${card.starred ? "取消重点" : "标重点"}</button>
      <button class="primary-button" data-action="remember">${card.stage < 0 ? "背完" : "会了"}</button>
      <button class="secondary-button" data-action="fuzzy">模糊</button>
      <button class="danger-button" data-action="forgot">忘了</button>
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

function saveNote(card) {
  const input = els.activeCard.querySelector("[data-note-input]");
  if (!input) {
    return;
  }
  card.note = input.value.trim();
  saveProgress();
  renderStats();
  renderList();
  showToast("注记已保存");
}

function scheduleNext(card, result) {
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
  if (action === "star") {
    card.starred = !card.starred;
    saveProgress();
    render();
    return;
  }
  if (action === "save-note") {
    saveNote(card);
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

bindEvents();
render();
