/**
 * 「明史闻」新一代青绿千里江山舆图地理数据集（纯增量扩展，向后兼容旧版 HexSandtableMap）
 * 后续新增【北伐中原灭元】、【王保保一木跨黄河】等战区时，直接在此文件追加独立 MapDataset 即可。
 */

export interface AtlasPoint {
  x: number;
  y: number;
}

export interface AtlasCityNode {
  id: string;
  name: string;
  subTag: string;
  x: number;
  y: number;
  type: 'capital' | 'fort' | 'city';
  owner: 'ming' | 'chen' | 'zhang' | 'yuan';
}

export interface AtlasTerritory {
  id: string;
  name: string;
  leader: string;
  sealChar: string;
  path: string;
  labelX: number;
  labelY: number;
  fill: string;
  stroke: string;
  textColor: string;
}

export interface AtlasMountainCluster {
  name: string;
  peaks: Array<{ x: number; y: number; scale: number }>;
  labelX?: number;
  labelY?: number;
}

export interface AtlasWaterLabel {
  text: string;
  x: number;
  y: number;
  fontSize?: number;
  letterSpacing?: number;
  rotate?: number;
  opacity?: number;
}

export interface AtlasLegendItem {
  label: string;
  color: string;
}

export interface AtlasRiverSandbar {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rotate?: number;
  river: 'yellow' | 'yangtze';
}

export interface QinglvMapDataset {
  id: string;
  seaPath?: string;
  estuaryBlendPath?: string;
  /** 可选：专属浊黄泥沙质感黄河主干河道（与青绿长江同图并存时分色精绘） */
  yellowRiverPaths?: string[];
  /** 可选：黄河入海口泥沙浊流扇面路径 */
  yellowRiverEstuaryPath?: string;
  /** 可选：黄河沙洲与长江江心洲细节 */
  riverSandbars?: AtlasRiverSandbar[];
  /** 可选：京杭大运河等古航道水脉 */
  canalPaths?: string[];
  mainRiverPaths: string[];
  secondaryRiverPaths: string[];
  lakePaths: string[];
  borderPaths: string[];
  territories: AtlasTerritory[];
  mountains: AtlasMountainCluster[];
  waterLabels: AtlasWaterLabel[];
  cities: Record<string, AtlasCityNode>;
  legendItems: AtlasLegendItem[];
}

export const sampleQuadBezier = (p0: AtlasPoint, ctrl: AtlasPoint, p1: AtlasPoint, t: number): AtlasPoint => {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * ctrl.x + t * t * p1.x,
    y: u * u * p0.y + 2 * u * t * ctrl.y + t * t * p1.y,
  };
};

export const sampleQuadAngle = (p0: AtlasPoint, ctrl: AtlasPoint, p1: AtlasPoint, t: number): number => {
  const dx = 2 * (1 - t) * (ctrl.x - p0.x) + 2 * t * (p1.x - ctrl.x);
  const dy = 2 * (1 - t) * (ctrl.y - p0.y) + 2 * t * (p1.y - ctrl.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};

/**
 * 战区 1：元末江南三方割据舆图（武昌·陈友谅 / 应天·朱元璋 / 平江·张士诚 / 淮北·元廷）
 */
export const JIANGNAN_QINGLV_MAP: QinglvMapDataset = {
  id: 'jiangnan-late-yuan',
  seaPath:
    'M 1495 -20 ' +
    'C 1505 120, 1485 235, 1515 335 ' +
    'C 1545 415, 1575 465, 1618 498 ' +
    'C 1545 508, 1538 538, 1618 560 ' +
    'C 1628 605, 1630 638, 1615 668 ' +
    'C 1570 708, 1485 732, 1452 758 ' +
    'C 1510 795, 1595 815, 1635 895 ' +
    'C 1655 955, 1630 1030, 1615 1100 ' +
    'L 1960 1100 L 1960 -20 Z',
  estuaryBlendPath: 'M 1532 518 L 1606 529',
  mainRiverPaths: [
    'M -30 705 ' +
      'C 95 675, 195 645, 315 660 ' +
      'C 425 674, 485 660, 565 628 ' +
      'C 655 592, 715 545, 795 495 ' +
      'C 855 458, 905 445, 975 455 ' +
      'C 1065 468, 1145 438, 1245 458 ' +
      'C 1365 482, 1465 510, 1585 526',
  ],
  secondaryRiverPaths: [
    'M -20 335 C 210 342, 420 338, 635 322 C 820 308, 980 302, 1130 296 C 1295 290, 1415 288, 1510 292',
    'M 55 415 C 125 495, 185 570, 232 655',
    'M 475 810 C 460 895, 430 985, 410 1100',
  ],
  lakePaths: [
    // 鄱阳湖
    'M 522 650 C 548 682, 568 725, 552 778 C 536 822, 495 836, 468 806 C 444 780, 452 738, 468 708 C 482 682, 495 660, 522 650 Z',
    // 太湖
    'M 1278 578 C 1326 572, 1354 606, 1344 652 C 1334 692, 1286 708, 1246 688 C 1212 670, 1208 625, 1236 596 C 1250 582, 1264 579, 1278 578 Z',
    // 巢湖
    'M 730 432 C 756 424, 782 436, 774 456 C 765 474, 734 476, 718 462 C 708 452, 714 438, 730 432 Z',
    // 洪泽湖
    'M 1035 282 C 1072 268, 1112 280, 1106 306 C 1098 326, 1054 334, 1026 318 C 1012 308, 1016 290, 1035 282 Z',
  ],
  borderPaths: [
    'M 565 328 C 620 380, 645 445, 595 510 C 555 560, 625 605, 650 675 C 685 775, 610 885, 678 1100',
    'M 1145 296 C 1105 365, 1162 415, 1135 478 C 1110 538, 1185 595, 1172 678 C 1158 765, 1085 845, 1140 1100',
  ],
  territories: [
    {
      id: 'yuan_north',
      name: '元廷北境',
      leader: '河南江北行省',
      sealChar: '元',
      path:
        'M -20 -20 L 1520 -20 L 1510 292 ' +
        'C 1415 288, 1295 290, 1130 296 ' +
        'C 980 302, 820 308, 635 322 ' +
        'C 420 338, 210 342, -20 335 Z',
      labelX: 300,
      labelY: 222,
      fill: 'rgba(112, 120, 128, 0.24)',
      stroke: '#5D6670',
      textColor: '#3E464F',
    },
    {
      id: 'chen_han',
      name: '大汉 · 陈友谅',
      leader: '湖广 · 江西',
      sealChar: '汉',
      path:
        'M -20 335 ' +
        'C 210 342, 420 338, 565 328 ' +
        'C 620 380, 645 445, 595 510 ' +
        'C 555 560, 625 605, 650 675 ' +
        'C 685 775, 610 885, 678 1100 ' +
        'L -20 1100 Z',
      labelX: 248,
      labelY: 492,
      fill: 'rgba(46, 126, 86, 0.24)',
      stroke: '#28704B',
      textColor: '#195436',
    },
    {
      id: 'ming_wu',
      name: '吴国 · 朱元璋',
      leader: '淮西 · 应天核心',
      sealChar: '明',
      path:
        'M 565 328 ' +
        'C 760 314, 960 302, 1145 296 ' +
        'C 1105 365, 1162 415, 1135 478 ' +
        'C 1110 538, 1185 595, 1172 678 ' +
        'C 1158 765, 1085 845, 1140 1100 ' +
        'L 678 1100 ' +
        'C 610 885, 685 775, 650 675 ' +
        'C 625 605, 555 560, 595 510 ' +
        'C 645 445, 620 380, 565 328 Z',
      labelX: 895,
      labelY: 794,
      fill: 'rgba(184, 48, 34, 0.22)',
      stroke: '#A8261A',
      textColor: '#8F1E14',
    },
    {
      id: 'zhang_wu',
      name: '诚吴 · 张士诚',
      leader: '平江 · 江南富庶',
      sealChar: '吴',
      path:
        'M 1145 296 ' +
        'C 1295 290, 1415 288, 1510 292 ' +
        'C 1545 415, 1575 465, 1618 498 ' +
        'C 1545 508, 1538 538, 1618 560 ' +
        'C 1628 605, 1630 638, 1615 668 ' +
        'C 1570 708, 1485 732, 1452 758 ' +
        'C 1510 795, 1595 815, 1635 895 ' +
        'L 1615 1100 L 1140 1100 ' +
        'C 1085 845, 1158 765, 1172 678 ' +
        'C 1185 595, 1110 538, 1135 478 ' +
        'C 1162 415, 1105 365, 1145 296 Z',
      labelX: 1385,
      labelY: 392,
      fill: 'rgba(112, 68, 148, 0.22)',
      stroke: '#6B428E',
      textColor: '#4E2A6B',
    },
  ],
  mountains: [
    {
      name: '大别山',
      labelX: 485,
      labelY: 468,
      peaks: [
        { x: 425, y: 432, scale: 0.95 },
        { x: 472, y: 416, scale: 1.25 },
        { x: 525, y: 435, scale: 1.0 },
        { x: 562, y: 452, scale: 0.82 },
      ],
    },
    {
      name: '皖南 · 黄山',
      labelX: 880,
      labelY: 718,
      peaks: [
        { x: 815, y: 682, scale: 0.95 },
        { x: 868, y: 662, scale: 1.3 },
        { x: 924, y: 678, scale: 1.05 },
        { x: 965, y: 696, scale: 0.8 },
      ],
    },
    {
      name: '幕阜 · 庐山',
      labelX: 330,
      labelY: 858,
      peaks: [
        { x: 280, y: 822, scale: 0.92 },
        { x: 330, y: 806, scale: 1.18 },
        { x: 382, y: 828, scale: 0.88 },
      ],
    },
    {
      name: '天目山',
      labelX: 1218,
      labelY: 820,
      peaks: [
        { x: 1175, y: 785, scale: 0.92 },
        { x: 1222, y: 768, scale: 1.2 },
        { x: 1272, y: 788, scale: 0.95 },
      ],
    },
  ],
  waterLabels: [
    { text: '长 江', x: 742, y: 532, fontSize: 26, letterSpacing: 10, rotate: -26 },
    { text: '太湖', x: 1282, y: 646, fontSize: 22, letterSpacing: 4 },
    { text: '淮 河', x: 875, y: 296, fontSize: 20, letterSpacing: 8, opacity: 0.88 },
    { text: '东 海', x: 1765, y: 420, fontSize: 34, letterSpacing: 14, opacity: 0.82 },
    { text: '杭州湾', x: 1585, y: 765, fontSize: 21, letterSpacing: 4, opacity: 0.78 },
  ],
  cities: {
    wuchang: {
      id: 'wuchang',
      name: '武昌',
      subTag: '大汉都城',
      x: 215,
      y: 665,
      type: 'city',
      owner: 'chen',
    },
    poyanghu: {
      id: 'poyanghu',
      name: '鄱阳湖',
      subTag: '陈友谅水师',
      x: 515,
      y: 720,
      type: 'fort',
      owner: 'chen',
    },
    hezhou: {
      id: 'hezhou',
      name: '和州渡口',
      subTag: '渡江起点',
      x: 816,
      y: 392,
      type: 'fort',
      owner: 'ming',
    },
    yingtian: {
      id: 'yingtian',
      name: '集庆路',
      subTag: '元廷重镇',
      x: 992,
      y: 534,
      type: 'capital',
      owner: 'yuan',
    },
    pingjiang: {
      id: 'pingjiang',
      name: '平江',
      subTag: '张士诚 · 诚王府',
      x: 1418,
      y: 622,
      type: 'capital',
      owner: 'zhang',
    },
  },
  legendItems: [
    { label: '吴国·朱元璋', color: '#C92B1E' },
    { label: '大汉·陈友谅', color: '#2E8A57' },
    { label: '诚吴·张士诚', color: '#7D47B0' },
    { label: '元廷北境', color: '#6E7D8C' },
    { label: '长江/湖海', color: '#4A7B8C' },
  ],
};

/**
 * 战区 2：洪武元年北伐灭元 · 横扫中原踏破元都（分镜 4 专用青绿千里江山舆图）
 */
export const NORTHERN_EXPEDITION_QINGLV_MAP: QinglvMapDataset = {
  id: 'northern-expedition-1368',
  // 渤海湾 + 经典山东半岛突出部 + 黄海海岸线
  seaPath:
    'M 1495 -20 ' +
    'C 1500 110, 1460 220, 1380 285 ' + // 辽西走廊/山海关海岸
    'C 1310 345, 1285 410, 1355 462 ' + // 渤海湾西岸直沽/天津
    'C 1430 515, 1520 505, 1615 538 ' + // 山东半岛北岸烟台威海
    'C 1645 552, 1630 605, 1545 632 ' + // 山东半岛南岸青岛日照
    'C 1465 658, 1445 735, 1495 835 ' + // 苏北黄海海岸
    'C 1525 910, 1560 990, 1545 1100 ' +
    'L 1960 1100 L 1960 -20 Z',
  estuaryBlendPath: 'M 1345 488 L 1425 462',
  mainRiverPaths: [
    // 黄河（潼关大拐弯 -> 洛阳 -> 汴梁开封 -> 东北奔流注入渤海）
    'M 225 465 ' +
      'C 320 510, 395 568, 438 612 ' + // 渭水汇黄河至潼关
      'C 525 606, 610 598, 705 596 ' + // 洛阳北岸
      'C 815 592, 925 584, 1040 562 ' + // 汴梁北岸
      'C 1165 538, 1268 505, 1385 474', // 经山东北翼入渤海
  ],
  secondaryRiverPaths: [
    // 淮河（南明江淮北界）
    'M 540 742 C 760 738, 1020 728, 1455 724',
    // 长江下游（应天府出师起点）
    'M 520 885 C 770 865, 1060 848, 1515 860',
    // 汾河/山西水道
    'M 640 355 C 625 435, 585 510, 442 608',
  ],
  lakePaths: [
    // 微山湖/洪泽湖点缀
    'M 1110 698 C 1142 686, 1175 698, 1168 720 C 1158 738, 1122 740, 1102 726 C 1092 716, 1098 704, 1110 698 Z',
  ],
  borderPaths: [
    // 大明江淮与中原战区界
    'M 540 742 C 760 738, 1020 728, 1455 724',
    // 山东与河南两河界
    'M 1025 728 C 1038 655, 1048 595, 1072 552',
    // 燕蓟元廷核心与中原界（太行—黄河一线）
    'M 438 612 C 625 520, 775 495, 925 486 C 1075 478, 1215 472, 1345 462',
  ],
  territories: [
    {
      id: 'yuan_north',
      name: '元廷中枢 · 燕蓟',
      leader: '大都 · 漠南塞外',
      sealChar: '元',
      path:
        'M -20 -20 L 1515 -20 C 1500 110, 1460 220, 1380 285 ' +
        'C 1310 345, 1285 410, 1355 462 ' +
        'C 1215 472, 1075 478, 925 486 ' +
        'C 775 495, 625 520, 438 612 L -20 560 Z',
      labelX: 355,
      labelY: 365,
      fill: 'rgba(96, 116, 138, 0.24)',
      stroke: '#4C647D',
      textColor: '#2E4357',
    },
    {
      id: 'shandong_zone',
      name: '山东屏蔽',
      leader: '先取山东 · 撤其屏蔽',
      sealChar: '齐',
      path:
        'M 1072 552 C 1185 528, 1285 495, 1355 462 ' +
        'C 1430 515, 1520 505, 1615 538 ' +
        'C 1645 552, 1630 605, 1545 632 ' +
        'C 1485 652, 1460 685, 1455 724 ' +
        'L 1025 728 C 1038 655, 1048 595, 1072 552 Z',
      labelX: 1472,
      labelY: 575,
      fill: 'rgba(54, 132, 96, 0.23)',
      stroke: '#2F7D59',
      textColor: '#1E573D',
    },
    {
      id: 'henan_guanzhong',
      name: '两河 · 关中',
      leader: '移兵两河 · 拔潼关守之',
      sealChar: '豫',
      path:
        'M -20 560 L 438 612 C 625 520, 775 495, 925 486 ' +
        'C 985 482, 1035 512, 1072 552 ' +
        'C 1048 595, 1038 655, 1025 728 ' +
        'L 540 742 L -20 755 Z',
      labelX: 222,
      labelY: 656,
      fill: 'rgba(176, 122, 58, 0.22)',
      stroke: '#8F602B',
      textColor: '#664119',
    },
    {
      id: 'ming_base',
      name: '大明江淮基业',
      leader: '二十五万北伐大军出发地',
      sealChar: '明',
      path:
        'M -20 755 L 540 742 C 760 738, 1020 728, 1455 724 ' +
        'C 1475 785, 1515 865, 1545 1100 L -20 1100 Z',
      labelX: 605,
      labelY: 856,
      fill: 'rgba(186, 46, 32, 0.22)',
      stroke: '#A8261A',
      textColor: '#8F1E14',
    },
  ],
  mountains: [
    {
      name: '燕山 · 长城',
      labelX: 688,
      labelY: 386,
      peaks: [
        { x: 606, y: 350, scale: 0.9 },
        { x: 658, y: 336, scale: 1.12 },
        { x: 714, y: 344, scale: 0.98 },
        { x: 768, y: 352, scale: 0.84 },
      ],
    },
    {
      name: '太行山',
      labelX: 738,
      labelY: 506,
      peaks: [
        { x: 705, y: 455, scale: 0.92 },
        { x: 745, y: 432, scale: 1.18 },
        { x: 778, y: 468, scale: 0.95 },
      ],
    },
    {
      name: '泰山',
      labelX: 1320,
      labelY: 614,
      peaks: [
        { x: 1290, y: 582, scale: 0.85 },
        { x: 1324, y: 568, scale: 1.12 },
        { x: 1358, y: 585, scale: 0.82 },
      ],
    },
    {
      name: '秦岭',
      labelX: 266,
      labelY: 822,
      peaks: [
        { x: 206, y: 786, scale: 0.94 },
        { x: 264, y: 768, scale: 1.2 },
        { x: 320, y: 788, scale: 0.9 },
      ],
    },
  ],
  waterLabels: [
    { text: '黄 河', x: 752, y: 590, fontSize: 24, letterSpacing: 9, rotate: -3 },
    { text: '渤 海', x: 1515, y: 410, fontSize: 28, letterSpacing: 10, opacity: 0.84 },
    { text: '黄 海', x: 1755, y: 690, fontSize: 32, letterSpacing: 12, opacity: 0.82 },
    { text: '淮 河', x: 755, y: 726, fontSize: 19, letterSpacing: 6, opacity: 0.85 },
  ],
  cities: {
    yingtian: {
      id: 'yingtian',
      name: '应天府',
      subTag: '北伐誓师起点',
      x: 1020,
      y: 832,
      type: 'capital',
      owner: 'ming',
    },
    jinan: {
      id: 'jinan',
      name: '济南 · 益都',
      subTag: '山东屏蔽',
      x: 1188,
      y: 584,
      type: 'city',
      owner: 'yuan',
    },
    bianliang: {
      id: 'bianliang',
      name: '汴梁',
      subTag: '河南重镇',
      x: 868,
      y: 642,
      type: 'city',
      owner: 'yuan',
    },
    luoyang: {
      id: 'luoyang',
      name: '洛阳',
      subTag: '西京门户',
      x: 648,
      y: 644,
      type: 'city',
      owner: 'yuan',
    },
    tongguan: {
      id: 'tongguan',
      name: '潼关',
      subTag: '关中户槛',
      x: 428,
      y: 628,
      type: 'fort',
      owner: 'yuan',
    },
    dadu: {
      id: 'dadu',
      name: '元大都',
      subTag: '蒙元百年中枢',
      x: 1045,
      y: 412,
      type: 'capital',
      owner: 'yuan',
    },
    shangdu: {
      id: 'shangdu',
      name: '塞外上都',
      subTag: '元主北遁处',
      x: 1385,
      y: 274,
      type: 'fort',
      owner: 'yuan',
    },
  },
  legendItems: [
    { label: '大明基业', color: '#C92B1E' },
    { label: '山东屏蔽', color: '#2F7D59' },
    { label: '两河关中', color: '#A36B2C' },
    { label: '元廷燕蓟', color: '#4C647D' },
    { label: '黄河/渤海', color: '#4A7B8C' },
  ],
};

/**
 * 战区 3：西北黄河怒涛 · 王保保一木跨黄河绝境奇逃（分镜 6 专用青绿千里江山舆图）
 */
export const YELLOW_RIVER_ESCAPE_QINGLV_MAP: QinglvMapDataset = {
  id: 'yellow-river-escape-1370',
  mainRiverPaths: [
    // 磅礴斜贯西北的黄河上游激流（定西古城北侧 -> 宁夏 -> 河套东去）
    'M 180 960 ' +
      'C 320 845, 485 735, 650 645 ' +
      'C 795 566, 910 492, 1035 425 ' +
      'C 1165 356, 1340 342, 1690 368',
  ],
  secondaryRiverPaths: [
    // 洮河/渭河上游支流
    'M 210 735 C 335 765, 445 785, 520 792',
    'M 540 820 C 665 865, 845 920, 1080 980',
  ],
  lakePaths: [],
  borderPaths: [
    // 明军西北铁壁追击防线沿黄河对峙
    'M 180 960 C 320 845, 485 735, 650 645 C 795 566, 910 492, 1035 425 C 1165 356, 1340 342, 1690 368',
  ],
  territories: [
    {
      id: 'northern_yuan_steppe',
      name: '漠北草原 · 北元',
      leader: '宁夏 — 哈拉和林',
      sealChar: '元',
      path:
        'M -20 -20 L 1940 -20 L 1940 385 ' +
        'C 1480 345, 1185 350, 1035 425 ' +
        'C 910 492, 795 566, 650 645 ' +
        'C 485 735, 320 845, 180 960 L -20 980 Z',
      labelX: 350,
      labelY: 365,
      fill: 'rgba(92, 116, 134, 0.25)',
      stroke: '#4A6378',
      textColor: '#2B4254',
    },
    {
      id: 'ming_northwest_chase',
      name: '大明西北追击战区',
      leader: '徐达铁骑合围定西',
      sealChar: '明',
      path:
        'M -20 980 L 180 960 ' +
        'C 320 845, 485 735, 650 645 ' +
        'C 795 566, 910 492, 1035 425 ' +
        'C 1185 350, 1480 345, 1940 385 ' +
        'L 1940 1100 L -20 1100 Z',
      labelX: 980,
      labelY: 825,
      fill: 'rgba(184, 52, 36, 0.22)',
      stroke: '#A6281C',
      textColor: '#8C1E14',
    },
  ],
  mountains: [
    {
      name: '贺兰山',
      labelX: 830,
      labelY: 392,
      peaks: [
        { x: 765, y: 362, scale: 0.95 },
        { x: 825, y: 342, scale: 1.28 },
        { x: 882, y: 362, scale: 1.0 },
      ],
    },
    {
      name: '六盘山',
      labelX: 935,
      labelY: 696,
      peaks: [
        { x: 878, y: 662, scale: 0.92 },
        { x: 932, y: 644, scale: 1.22 },
        { x: 985, y: 664, scale: 0.9 },
      ],
    },
    {
      name: '阴山',
      labelX: 1268,
      labelY: 366,
      peaks: [
        { x: 1218, y: 336, scale: 0.86 },
        { x: 1268, y: 322, scale: 1.12 },
        { x: 1318, y: 338, scale: 0.88 },
      ],
    },
  ],
  waterLabels: [
    { text: '黄 河 怒 涛', x: 842, y: 552, fontSize: 27, letterSpacing: 9, rotate: -29 },
  ],
  cities: {
    sheneryu: {
      id: 'sheneryu',
      name: '定西 · 沈儿峪',
      subTag: '八万精锐溃散',
      x: 472,
      y: 808,
      type: 'fort',
      owner: 'ming',
    },
    gucheng: {
      id: 'gucheng',
      name: '古城渡口',
      subTag: '无船无桥绝境',
      x: 682,
      y: 678,
      type: 'fort',
      owner: 'ming',
    },
    ningxia: {
      id: 'ningxia',
      name: '宁夏',
      subTag: '一木跨河脱险',
      x: 1035,
      y: 446,
      type: 'city',
      owner: 'yuan',
    },
    helin: {
      id: 'helin',
      name: '漠北和林',
      subTag: '王保保远遁终点',
      x: 1525,
      y: 288,
      type: 'capital',
      owner: 'yuan',
    },
  },
  legendItems: [
    { label: '大明铁骑追击', color: '#C92B1E' },
    { label: '北元漠北草原', color: '#4A6378' },
    { label: '咆哮黄河天堑', color: '#4A7B8C' },
  ],
};

/**
 * 战区 4：至正二十年龙湾危局 · 倾囊犒军（纯增量复用江南青绿底图并叠加龙湾战地坐标，零改动旧剧集！）
 */
export const LONGWAN_CRISIS_QINGLV_MAP: QinglvMapDataset = {
  ...JIANGNAN_QINGLV_MAP,
  id: 'longwan-crisis-1360',
  cities: {
    ...JIANGNAN_QINGLV_MAP.cities,
    longwan: {
      id: 'longwan',
      name: '龙湾',
      subTag: '江防激战前线',
      x: 808,
      y: 455,
      type: 'fort',
      owner: 'ming',
    },
  },
};

/**
 * 战区 5：洪武二十一年漠北捕鱼儿海奇袭战区（纯增量追加，全廊区布局在左中避开右侧史料卡）
 */
export const BUYUR_LAKE_QINGLV_MAP: QinglvMapDataset = {
  id: 'buyur-lake-1388',
  mainRiverPaths: [
    // 胪朐河（克鲁伦河）多弯蜿蜒自西向东注入捕鱼儿海
    'M -30 432 C 110 412, 225 462, 360 426 C 485 392, 605 442, 720 398 C 775 376, 808 366, 836 364',
    // 哈拉哈河自东南大兴安岭曲折向西北注入捕鱼儿海
    'M 1165 538 C 1110 492, 1045 496, 1002 452 C 968 416, 950 392, 932 378',
  ],
  secondaryRiverPaths: [
    // 西拉木伦河/老哈河（大宁-庆州沿线蜿蜒水脉）
    'M 165 732 C 295 708, 405 685, 535 676 C 675 666, 815 686, 985 698',
  ],
  lakePaths: [
    // 捕鱼儿海（今贝尔湖）自然新月肾形湖湾轮廓
    'M 862 292 C 902 276, 944 298, 948 338 C 952 372, 932 414, 898 426 C 864 438, 824 418, 818 386 C 812 356, 836 336, 842 314 C 846 300, 852 296, 862 292 Z',
  ],
  borderPaths: [
    // 洪武北疆长城蓟辽边墙走势
    'M -20 790 C 210 772, 430 768, 650 778 C 890 790, 1140 782, 1420 762',
  ],
  territories: [
    {
      id: 'buyur_yuan_steppe',
      name: '北元汗廷 · 漠北',
      leader: '脱古思帖木儿王庭',
      sealChar: '元',
      path:
        'M -20 -20 L 1940 -20 L 1940 744 ' +
        'C 1420 762, 890 790, 650 778 ' +
        'C 430 768, 210 772, -20 790 Z',
      labelX: 310,
      labelY: 285,
      fill: 'rgba(84, 110, 132, 0.24)',
      stroke: '#4A6378',
      textColor: '#294052',
    },
    {
      id: 'buyur_ming_frontier',
      name: '大明北伐军 · 蓟辽',
      leader: '蓝玉十五万铁骑出塞',
      sealChar: '明',
      path:
        'M -20 790 C 210 772, 430 768, 650 778 ' +
        'C 890 790, 1420 762, 1940 744 ' +
        'L 1940 1100 L -20 1100 Z',
      labelX: 790,
      labelY: 840,
      fill: 'rgba(184, 52, 36, 0.20)',
      stroke: '#A6281C',
      textColor: '#8C1E14',
    },
  ],
  mountains: [
    {
      name: '大兴安岭',
      labelX: 335,
      labelY: 536,
      peaks: [
        { x: 280, y: 504, scale: 0.9 },
        { x: 335, y: 484, scale: 1.16 },
        { x: 390, y: 506, scale: 0.92 },
      ],
    },
    {
      name: '燕山长城',
      labelX: 665,
      labelY: 775,
      peaks: [
        { x: 610, y: 744, scale: 0.92 },
        { x: 665, y: 726, scale: 1.15 },
        { x: 720, y: 746, scale: 0.9 },
      ],
    },
  ],
  waterLabels: [
    { text: '捕 鱼 儿 海', x: 966, y: 420, fontSize: 18, letterSpacing: 4, opacity: 0.92 },
  ],
  cities: {
    daning: {
      id: 'daning',
      name: '大宁',
      subTag: '十五万大军出塞',
      x: 310,
      y: 720,
      type: 'capital',
      owner: 'ming',
    },
    qingzhou: {
      id: 'qingzhou',
      name: '庆州',
      subTag: '谍知元主行踪',
      x: 505,
      y: 595,
      type: 'city',
      owner: 'yuan',
    },
    baiyanjing: {
      id: 'baiyanjing',
      name: '百眼井',
      subTag: '去海四十里',
      x: 700,
      y: 470,
      type: 'fort',
      owner: 'ming',
    },
    buyur: {
      id: 'buyur',
      name: '北元王庭',
      subTag: '捕鱼儿海东北',
      x: 985,
      y: 285,
      type: 'capital',
      owner: 'yuan',
    },
  },
  legendItems: [
    { label: '大明北伐铁骑', color: '#C92B1E' },
    { label: '北元漠北汗廷', color: '#4A6378' },
    { label: '捕鱼儿海/河流水系', color: '#4A7B8C' },
  ],
};

/**
 * 战区 6：建文削藩与靖难之役青绿千里江山舆图（Ep05【朱允炆的一生】专属，纯增量追加）
 * 涵盖北平·燕、大同·代、青州·齐、开封·周、荆州·湘、武冈·岷及白沟河、夹河、南京靖难南下战线
 */
export const JINGNAN_CAMPAIGN_QINGLV_MAP: QinglvMapDataset = {
  id: 'jingnan-campaign-1399',
  seaPath:
    'M 1495 -20 ' +
    'C 1502 120, 1445 230, 1365 298 ' +
    'C 1300 352, 1310 412, 1395 446 ' +
    'C 1485 480, 1565 470, 1618 504 ' +
    'C 1638 525, 1615 572, 1520 598 ' +
    'C 1455 616, 1458 688, 1528 730 ' +
    'C 1575 765, 1560 855, 1530 960 ' +
    'L 1505 1100 L 1960 1100 L 1960 -20 Z',
  estuaryBlendPath: 'M 1435 718 C 1475 718, 1515 722, 1562 728',
  yellowRiverPaths: [
    // 黄河（几字形东出潼关，经洛阳、开封冲积平原，曲折东北入渤海，专属泥沙浑流渲染！）
    'M 88 504 C 245 538, 412 522, 578 548 C 725 568, 868 546, 1022 518 C 1175 492, 1295 466, 1396 436',
  ],
  yellowRiverEstuaryPath: 'M 1368 442 C 1412 428, 1446 416, 1482 406',
  mainRiverPaths: [
    // 长江（自三峡荆州、江汉平原、九江浔阳、安庆、南京天堑至东海喇叭口，专属青绿江脉渲染！）
    'M 52 818 C 218 784, 392 806, 565 780 C 718 758, 842 792, 995 768 C 1138 746, 1278 726, 1525 720',
  ],
  secondaryRiverPaths: [
    // 白沟河（北平南翼）
    'M 845 408 C 945 420, 1055 426, 1205 412',
    // 滹沱河 / 夹河水脉
    'M 690 522 C 805 516, 925 508, 1095 496',
    // 淮河（江淮中枢水脉）
    'M 615 654 C 815 644, 1035 636, 1358 632',
    // 汉水（自襄阳东南汇入长江）
    'M 465 628 C 562 664, 658 708, 745 766',
    // 赣江（自鄱阳湖南延贯入江南腹地）
    'M 948 978 C 958 912, 976 856, 992 786',
  ],
  canalPaths: [
    // 京杭大运河（连贯北平—德州—济宁—淮安—扬州—南京）
    'M 1265 376 C 1220 442, 1185 512, 1192 586 C 1204 648, 1236 692, 1205 748',
  ],
  lakePaths: [
    // 洞庭湖（荆州南岸）
    'M 642 802 C 675 796, 695 818, 682 842 C 668 864, 628 862, 614 840 C 605 824, 620 806, 642 802 Z',
    // 鄱阳湖（长江中下游南岸）
    'M 976 798 C 1004 794, 1018 824, 1004 858 C 990 882, 958 874, 950 848 C 944 824, 956 802, 976 798 Z',
    // 洪泽湖（淮河下游）
    'M 1255 612 C 1286 606, 1308 624, 1296 646 C 1280 662, 1244 656, 1238 636 C 1234 622, 1242 615, 1255 612 Z',
    // 太湖（南京东南）
    'M 1345 768 C 1384 762, 1408 788, 1398 824 C 1386 854, 1342 864, 1314 846 C 1290 830, 1298 784, 1345 768 Z',
  ],
  riverSandbars: [
    // 黄河冲积泥沙洲（中下游多处滩涂沙洲）
    { x: 342, y: 530, rx: 22, ry: 5.5, rotate: -4, river: 'yellow' },
    { x: 645, y: 554, rx: 28, ry: 6.2, rotate: 5, river: 'yellow' },
    { x: 938, y: 532, rx: 26, ry: 5.8, rotate: -10, river: 'yellow' },
    { x: 1168, y: 492, rx: 24, ry: 5.5, rotate: -14, river: 'yellow' },
    { x: 1335, y: 452, rx: 20, ry: 5.2, rotate: -18, river: 'yellow' },
    // 长江江心洲（荆江、浔阳、南京八卦洲/江心洲）
    { x: 472, y: 790, rx: 24, ry: 5.5, rotate: -6, river: 'yangtze' },
    { x: 855, y: 778, rx: 28, ry: 6.0, rotate: -4, river: 'yangtze' },
    { x: 1126, y: 748, rx: 22, ry: 5.4, rotate: -10, river: 'yangtze' },
    { x: 1382, y: 724, rx: 32, ry: 6.6, rotate: -2, river: 'yangtze' },
  ],
  borderPaths: [],
  territories: [
    {
      id: 'jingnan_north_princes',
      name: '北方塞王封地',
      leader: '燕 · 代 · 齐诸藩',
      sealChar: '燕',
      path:
        'M -20 -20 L 1510 -20 C 1502 120, 1445 230, 1365 298 ' +
        'C 1300 352, 1310 412, 1390 434 ' +
        'C 1215 485, 1020 524, 845 536 ' +
        'C 595 552, 365 545, 135 510 L -20 495 Z',
      labelX: 335,
      labelY: 432,
      fill: 'rgba(84, 66, 118, 0.21)',
      stroke: '#4B366B',
      textColor: '#372552',
    },
    {
      id: 'jianwen_south_court',
      name: '建文朝廷 · 南京中枢',
      leader: '江淮 · 湖广 · 京师',
      sealChar: '明',
      path:
        'M -20 495 L 135 510 C 365 545, 595 552, 845 536 ' +
        'C 1020 524, 1215 485, 1390 434 ' +
        'C 1485 480, 1565 470, 1618 504 ' +
        'C 1638 525, 1615 572, 1520 598 ' +
        'C 1455 616, 1458 688, 1528 730 ' +
        'C 1575 765, 1560 855, 1530 960 L 1505 1100 L -20 1100 Z',
      labelX: 1365,
      labelY: 842,
      fill: 'rgba(186, 46, 32, 0.18)',
      stroke: '#A8261A',
      textColor: '#8F1E14',
    },
  ],
  mountains: [
    {
      name: '燕山',
      labelX: 1272,
      labelY: 274,
      peaks: [
        { x: 1236, y: 242, scale: 0.8 },
        { x: 1274, y: 230, scale: 0.98 },
        { x: 1312, y: 246, scale: 0.78 },
      ],
    },
    {
      name: '太行山',
      labelX: 660,
      labelY: 468,
      peaks: [
        { x: 620, y: 422, scale: 0.88 },
        { x: 660, y: 404, scale: 1.15 },
        { x: 702, y: 428, scale: 0.9 },
      ],
    },
    {
      name: '泰山',
      labelX: 1265,
      labelY: 576,
      peaks: [
        { x: 1232, y: 544, scale: 0.86 },
        { x: 1266, y: 528, scale: 1.1 },
        { x: 1300, y: 548, scale: 0.84 },
      ],
    },
    {
      name: '大别山',
      labelX: 880,
      labelY: 716,
      peaks: [
        { x: 842, y: 682, scale: 0.86 },
        { x: 880, y: 666, scale: 1.08 },
        { x: 918, y: 686, scale: 0.84 },
      ],
    },
  ],
  waterLabels: [
    { text: '黄 河', x: 505, y: 546, fontSize: 23, letterSpacing: 9, rotate: 5 },
    { text: '长 江', x: 935, y: 768, fontSize: 25, letterSpacing: 10, rotate: -6 },
    { text: '淮 河', x: 1035, y: 632, fontSize: 18, letterSpacing: 6, opacity: 0.84 },
    { text: '鄱阳湖', x: 978, y: 892, fontSize: 16, letterSpacing: 3, opacity: 0.82 },
    { text: '洞庭湖', x: 648, y: 882, fontSize: 16, letterSpacing: 3, opacity: 0.82 },
    { text: '渤 海', x: 1472, y: 348, fontSize: 26, letterSpacing: 10, opacity: 0.84 },
    { text: '东 海', x: 1742, y: 695, fontSize: 30, letterSpacing: 12, opacity: 0.8 },
  ],
  cities: {
    beiping: {
      id: 'beiping',
      name: '北平',
      subTag: '燕王朱棣封地',
      x: 1265,
      y: 368,
      type: 'capital',
      owner: 'zhang',
    },
    datong: {
      id: 'datong',
      name: '大同',
      subTag: '代王朱桂',
      x: 575,
      y: 336,
      type: 'fort',
      owner: 'yuan',
    },
    qingzhou: {
      id: 'qingzhou',
      name: '青州',
      subTag: '齐王朱榑',
      x: 1375,
      y: 492,
      type: 'city',
      owner: 'yuan',
    },
    kaifeng: {
      id: 'kaifeng',
      name: '开封',
      subTag: '周王朱橚',
      x: 840,
      y: 588,
      type: 'city',
      owner: 'yuan',
    },
    jingzhou: {
      id: 'jingzhou',
      name: '荆州',
      subTag: '湘王朱柏',
      x: 605,
      y: 748,
      type: 'city',
      owner: 'yuan',
    },
    wugang: {
      id: 'wugang',
      name: '武冈',
      subTag: '岷王朱楩',
      x: 345,
      y: 778,
      type: 'city',
      owner: 'yuan',
    },
    baigouhe: {
      id: 'baigouhe',
      name: '白沟河',
      subTag: '建文二年大败',
      x: 1030,
      y: 458,
      type: 'fort',
      owner: 'ming',
    },
    jiahe: {
      id: 'jiahe',
      name: '夹河',
      subTag: '盛庸合围燕王',
      x: 845,
      y: 462,
      type: 'fort',
      owner: 'ming',
    },
    nanjing: {
      id: 'nanjing',
      name: '南京',
      subTag: '大明京师',
      x: 1185,
      y: 756,
      type: 'capital',
      owner: 'ming',
    },
  },
  legendItems: [
    { label: '建文朝廷', color: '#C92B1E' },
    { label: '燕王靖难军', color: '#4B366B' },
    { label: '黄河（泥沙浊流）', color: '#C48F3A' },
    { label: '长江水系', color: '#36768A' },
  ],
};

/**
 * 战区 7：正统十四年（1449年）宣大防线、内外双长城与土木堡之变青绿千里江山舆图（史实经纬度精校版）
 * 1) 真实内外双长城：外长城护大同—宣府；内长城沿燕山军都山（居庸关）—太行山北段（紫荆关）弧形兜护北京
 * 2) 真实1449水系：桑干河（大同南—蔚州北）与洋河（宣府南—土木堡南）在怀来旧城河谷汇合为永定河经北京西南卢沟桥入渤海；严禁出现1954年官厅水库！
 * 3) 真实方位与腹地：宣府在大同东北、蔚州在大同东南去紫荆关廊道上、怀来旧城在土木堡东南20里、居庸关在军都山山口远离河道、北京东留天津/蓟州平原腹地
 */
export const TUMU_CRISIS_QINGLV_MAP: QinglvMapDataset = {
  id: 'tumu-crisis-1449',
  seaPath:
    'M 1785 415 ' +
    'C 1758 505, 1742 595, 1768 705 ' +
    'C 1795 810, 1825 935, 1805 1100 ' +
    'L 1960 1100 L 1960 415 Z',
  mainRiverPaths: [
    // 桑干河（自大同盆地南缘东流经蔚州北）汇合洋河于怀来旧城河谷成永定河，经北京西南（卢沟桥）曲折入渤海
    'M 55 572 ' +
      'C 195 574, 345 568, 505 565 ' +
      'C 695 562, 925 568, 1170 595 ' +
      'C 1275 612, 1360 668, 1445 712 ' +
      'C 1545 762, 1655 776, 1780 762',
  ],
  secondaryRiverPaths: [
    // 洋河（经宣府南、土木堡南河注入怀来汇合口，形成土木堡“南河”地理实体）
    'M 495 385 C 625 405, 765 445, 920 492 C 1030 524, 1110 558, 1170 595',
    // 拒马河（发源太行紫荆关南侧，横贯华北平原注入渤海）
    'M 725 812 C 915 824, 1145 836, 1385 836 C 1545 835, 1675 812, 1785 792',
  ],
  // 1449年明代绝无1954年兴建的官厅水库！保持真实河谷平地
  lakePaths: [],
  borderPaths: [
    // ① 外长城（大同—宣府—蓟镇一线御敌于塞外）
    'M -20 412 C 165 385, 340 342, 510 302 C 685 264, 865 276, 1065 308 C 1275 342, 1515 362, 1815 352',
    // ② 内长城（内三关防线：自燕山军都山穿居庸关，沿太行山北段穿紫荆关，弧形兜护北京京师）
    'M 1515 360 C 1435 402, 1385 435, 1345 465 C 1255 538, 1135 632, 985 702 C 908 738, 862 752, 825 765 C 745 802, 665 852, 585 925',
  ],
  territories: [
    {
      id: 'oirat_steppe',
      name: '瓦剌太师 · 漠南',
      leader: '也先骑兵主力南下',
      sealChar: '瓦',
      path:
        'M -20 -20 L 1960 -20 L 1960 355 ' +
        'C 1620 365, 1320 348, 1065 308 ' +
        'C 865 276, 685 264, 510 302 ' +
        'C 340 342, 165 385, -20 412 Z',
      labelX: 350,
      labelY: 205,
      fill: 'rgba(72, 102, 130, 0.26)',
      stroke: '#3D5B75',
      textColor: '#233B52',
    },
    {
      id: 'xuanda_outer_zone',
      name: '宣大外边防区',
      leader: '外长城与内长城之间',
      sealChar: '边',
      path:
        'M -20 412 C 165 385, 340 342, 510 302 ' +
        'C 685 264, 865 276, 1065 308 ' +
        'C 1275 342, 1420 355, 1515 360 ' +
        'C 1435 402, 1385 435, 1345 465 ' +
        'C 1255 538, 1135 632, 985 702 ' +
        'C 908 738, 862 752, 825 765 ' +
        'C 745 802, 665 852, 585 925 L 545 1100 L -20 1100 Z',
      labelX: 365,
      labelY: 795,
      fill: 'rgba(176, 124, 58, 0.16)',
      stroke: '#8C6232',
      textColor: '#66431D',
    },
    {
      id: 'ming_xuanda_capital',
      name: '大明京畿 · 内长城内',
      leader: '紫荆关 · 居庸关拱卫京师',
      sealChar: '明',
      path:
        'M 1515 360 L 1815 352 L 1785 415 ' +
        'C 1758 505, 1742 595, 1768 705 ' +
        'C 1795 810, 1825 935, 1805 1100 L 545 1100 L 585 925 ' +
        'C 665 852, 745 802, 825 765 ' +
        'C 862 752, 908 738, 985 702 ' +
        'C 1135 632, 1255 538, 1345 465 ' +
        'C 1385 435, 1435 402, 1515 360 Z',
      labelX: 1275,
      labelY: 775,
      fill: 'rgba(184, 46, 32, 0.21)',
      stroke: '#A62418',
      textColor: '#8C1C12',
    },
  ],
  mountains: [
    {
      name: '阴山余脉',
      labelX: 295,
      labelY: 342,
      peaks: [
        { x: 235, y: 318, scale: 0.85 },
        { x: 295, y: 302, scale: 1.08 },
        { x: 355, y: 318, scale: 0.84 },
      ],
    },
    {
      // 连绵纵贯蔚州东侧、托起紫荆关的太行山北段（内长城依托天险！）
      name: '太行山北段',
      labelX: 995,
      labelY: 782,
      peaks: [
        { x: 705, y: 822, scale: 0.94 },
        { x: 765, y: 785, scale: 1.08 },
        { x: 878, y: 728, scale: 1.12 },
        { x: 942, y: 696, scale: 1.18 },
        { x: 1008, y: 664, scale: 1.04 },
        { x: 1072, y: 632, scale: 0.92 },
      ],
    },
    {
      // 燕山·军都山连绵山脉（牢牢扼守居庸关关沟！）
      name: '燕山 · 军都山',
      labelX: 1510,
      labelY: 458,
      peaks: [
        { x: 1235, y: 428, scale: 0.88 },
        { x: 1295, y: 410, scale: 1.05 },
        { x: 1398, y: 416, scale: 1.16 },
        { x: 1468, y: 404, scale: 1.08 },
        { x: 1540, y: 412, scale: 0.95 },
      ],
    },
  ],
  waterLabels: [
    { text: '桑 干 河', x: 425, y: 556, fontSize: 18, letterSpacing: 5, rotate: -1, opacity: 0.88 },
    { text: '洋河（南河）', x: 938, y: 526, fontSize: 16, letterSpacing: 3, rotate: 16, opacity: 0.9 },
    { text: '永 定 河', x: 1382, y: 702, fontSize: 18, letterSpacing: 5, rotate: 24, opacity: 0.88 },
    { text: '渤 海', x: 1858, y: 650, fontSize: 28, letterSpacing: 10, opacity: 0.84 },
  ],
  cities: {
    datong: {
      id: 'datong',
      name: '大同',
      subTag: '阳和口前锋覆没',
      x: 275,
      y: 515,
      type: 'fort',
      owner: 'ming',
    },
    weizhou: {
      id: 'weizhou',
      name: '蔚州',
      subTag: '王振老家 · 怕踩庄稼',
      x: 545,
      y: 635,
      type: 'city',
      owner: 'ming',
    },
    zijingguan: {
      id: 'zijingguan',
      name: '紫荆关',
      subTag: '太行隘口 · 内长城',
      x: 825,
      y: 765,
      type: 'fort',
      owner: 'ming',
    },
    xuanfu: {
      id: 'xuanfu',
      name: '宣府',
      subTag: '外边重镇 · 折返东溃',
      x: 675,
      y: 345,
      type: 'fort',
      owner: 'ming',
    },
    yaoerling: {
      id: 'yaoerling',
      name: '鹞儿岭',
      subTag: '朱勇五万骑覆没',
      x: 870,
      y: 395,
      type: 'fort',
      owner: 'yuan',
    },
    tumu: {
      id: 'tumu',
      name: '土木堡',
      subTag: '无水高岗绝境',
      x: 1055,
      y: 462,
      type: 'fort',
      owner: 'yuan',
    },
    huailai: {
      id: 'huailai',
      name: '怀来城',
      subTag: '土木东南二十里',
      x: 1215,
      y: 585,
      type: 'city',
      owner: 'ming',
    },
    juyongguan: {
      id: 'juyongguan',
      name: '居庸关',
      subTag: '军都山隘 · 内长城',
      x: 1345,
      y: 465,
      type: 'fort',
      owner: 'ming',
    },
    beijing: {
      id: 'beijing',
      name: '北京',
      subTag: '大明京师',
      x: 1495,
      y: 625,
      type: 'capital',
      owner: 'ming',
    },
  },
  legendItems: [
    { label: '大明京畿（内长城）', color: '#C92B1E' },
    { label: '宣大外边防区', color: '#A87434' },
    { label: '瓦剌铁骑', color: '#3D5B75' },
    { label: '桑干/洋/永定河', color: '#4A7B8C' },
  ],
};

/**
 * 战区 8：成化三年 & 十五年「成化犁庭」辽东与建州三卫青绿千里江山舆图（Ep07【明宪宗朱见深】专属，纯增量追加）
 * 涵盖大明辽东都司（广宁/开原/抚顺关）、辽东边墙、辽河/鸭绿江/婆猪江水系、建州三卫腹地（费阿拉/婆猪江寨）与朝鲜北境（满浦）两面铁钳夹击
 */
export const LIAODONG_LITING_QINGLV_MAP: QinglvMapDataset = {
  id: 'liaodong-liting-1467',
  seaPath:
    'M -20 760 ' +
    'C 115 742, 238 748, 345 790 ' +
    'C 425 824, 488 868, 545 924 ' +
    'C 628 848, 725 835, 818 908 ' +
    'C 886 962, 978 965, 1085 935 ' +
    'C 1215 896, 1345 908, 1465 968 ' +
    'L 1560 1100 L -20 1100 Z',
  estuaryBlendPath: 'M 475 765 C 505 805, 528 845, 545 892',
  mainRiverPaths: [
    // 辽河（自西北科尔沁南下经开原西、广宁东注入辽东湾）
    'M 420 -20 C 465 135, 548 258, 578 395 C 598 492, 545 612, 515 725 C 504 776, 518 825, 535 882',
    // 鸭绿江（发源长白山西南流，成明朝辽东与朝鲜天然界江，西南注入黄海北岸）
    'M 1645 270 C 1555 395, 1465 515, 1385 628 C 1305 740, 1215 838, 1118 932',
  ],
  secondaryRiverPaths: [
    // 浑河 / 苏子河（流经抚顺关东入建州费阿拉老巢）
    'M 575 492 C 715 486, 868 474, 1025 452 C 1118 438, 1205 426, 1295 408',
    // 婆猪江（今浑江，贯穿建州李满住核心巢穴南汇鸭绿江）
    'M 1225 322 C 1185 435, 1148 548, 1142 662 C 1140 738, 1182 805, 1236 832',
  ],
  lakePaths: [],
  borderPaths: [
    // 明代辽东边墙（环护广宁—开原—抚顺关—辽阳）
    'M 185 520 C 318 412, 478 325, 655 298 C 742 288, 795 362, 792 482 C 788 592, 818 692, 895 772',
  ],
  territories: [
    {
      id: 'ming_liaodong',
      name: '大明辽东都司',
      leader: '广宁 · 开原 · 抚顺关',
      sealChar: '明',
      path:
        'M -20 -20 L 665 -20 L 655 298 ' +
        'C 742 288, 795 362, 792 482 ' +
        'C 788 592, 818 692, 895 772 L 855 918 ' +
        'C 725 835, 628 848, 545 924 ' +
        'C 488 868, 425 824, 345 790 ' +
        'C 238 748, 115 742, -20 760 Z',
      labelX: 425,
      labelY: 350,
      fill: 'rgba(186, 46, 32, 0.21)',
      stroke: '#A62418',
      textColor: '#8C1C12',
    },
    {
      id: 'jianzhou_tribes',
      name: '建州三卫腹地',
      leader: '董山 · 李满住老巢',
      sealChar: '建',
      path:
        'M 665 -20 L 1960 -20 L 1960 285 L 1645 270 ' +
        'C 1555 395, 1465 515, 1385 628 ' +
        'C 1305 740, 1215 838, 1118 932 ' +
        'L 855 918 L 895 772 ' +
        'C 818 692, 788 592, 792 482 ' +
        'C 795 362, 742 288, 655 298 Z',
      labelX: 1425,
      labelY: 315,
      fill: 'rgba(72, 100, 124, 0.26)',
      stroke: '#3D5B75',
      textColor: '#233B52',
    },
    {
      id: 'joseon_ally',
      name: '朝鲜北境 · 协同出兵',
      leader: '跨鸭绿江北上夹击',
      sealChar: '朝',
      path:
        'M 1960 285 L 1960 1100 L 1560 1100 L 1465 968 ' +
        'C 1345 908, 1215 896, 1118 932 ' +
        'C 1215 838, 1305 740, 1385 628 ' +
        'C 1465 515, 1555 395, 1645 270 Z',
      labelX: 1590,
      labelY: 642,
      fill: 'rgba(46, 118, 86, 0.21)',
      stroke: '#266B4C',
      textColor: '#194D36',
    },
  ],
  mountains: [
    {
      name: '长白山',
      labelX: 1655,
      labelY: 365,
      peaks: [
        { x: 1585, y: 315, scale: 1.0 },
        { x: 1655, y: 292, scale: 1.28 },
        { x: 1725, y: 320, scale: 1.02 },
      ],
    },
    {
      name: '建州密林老山',
      labelX: 985,
      labelY: 572,
      peaks: [
        { x: 928, y: 536, scale: 0.88 },
        { x: 985, y: 518, scale: 1.12 },
        { x: 1042, y: 538, scale: 0.86 },
      ],
    },
    {
      name: '医巫闾山',
      labelX: 255,
      labelY: 668,
      peaks: [
        { x: 215, y: 632, scale: 0.82 },
        { x: 258, y: 616, scale: 1.02 },
        { x: 302, y: 636, scale: 0.82 },
      ],
    },
  ],
  waterLabels: [
    { text: '辽 河', x: 540, y: 668, fontSize: 20, letterSpacing: 6, rotate: -72, opacity: 0.88 },
    { text: '婆猪江', x: 1175, y: 535, fontSize: 17, letterSpacing: 4, rotate: -78, opacity: 0.9 },
    { text: '鸭 绿 江', x: 1418, y: 612, fontSize: 21, letterSpacing: 6, rotate: -52, opacity: 0.9 },
    { text: '辽 东 湾', x: 278, y: 865, fontSize: 26, letterSpacing: 10, opacity: 0.84 },
  ],
  cities: {
    guangning: {
      id: 'guangning',
      name: '广宁',
      subTag: '诱诛首领董山',
      x: 345,
      y: 538,
      type: 'fort',
      owner: 'ming',
    },
    kaiyuan: {
      id: 'kaiyuan',
      name: '开原',
      subTag: '北翼重镇',
      x: 682,
      y: 326,
      type: 'fort',
      owner: 'ming',
    },
    fushun: {
      id: 'fushun',
      name: '抚顺关',
      subTag: '五万明军出关',
      x: 748,
      y: 492,
      type: 'capital',
      owner: 'ming',
    },
    feiala: {
      id: 'feiala',
      name: '费阿拉',
      subTag: '建州王庭老巢',
      x: 1218,
      y: 416,
      type: 'capital',
      owner: 'yuan',
    },
    pozhujian: {
      id: 'pozhujian',
      name: '婆猪江寨',
      subTag: '李满住巢穴',
      x: 1125,
      y: 668,
      type: 'fort',
      owner: 'yuan',
    },
    manpu: {
      id: 'manpu',
      name: '满浦',
      subTag: '朝鲜万余劲旅',
      x: 1445,
      y: 742,
      type: 'fort',
      owner: 'chen',
    },
  },
  legendItems: [
    { label: '大明辽东出击', color: '#C92B1E' },
    { label: '建州三卫老巢', color: '#3D5B75' },
    { label: '朝鲜北上夹击', color: '#266B4C' },
    { label: '辽河/婆猪/鸭绿江', color: '#4A7B8C' },
  ],
};

/**
 * 战区 9：弘治六年「张秋决口」与黄淮运河漕运咽喉青绿千里江山舆图（Ep08【明孝宗朱祐樘】专属，纯增量追加）
 * 涵盖北直隶（北京）、山东漕运咽喉（临清/张秋/济宁）、河南黄淮泛区（胙城/黄陵冈）及徐州—淮河—黄海格局
 */
export const ZHANGQIU_YELLOW_RIVER_QINGLV_MAP: QinglvMapDataset = {
  id: 'zhangqiu-yellow-river-1493',
  seaPath:
    'M 1490 -20 ' +
    'C 1465 95, 1420 198, 1388 268 ' +
    'C 1445 322, 1525 348, 1618 392 ' +
    'C 1672 420, 1675 495, 1575 548 ' +
    'C 1492 595, 1472 678, 1520 792 ' +
    'C 1560 885, 1595 975, 1585 1100 ' +
    'L 1960 1100 L 1960 -20 Z',
  yellowRiverPaths: [
    // 黄河主干（自西向东经胙城南、黄陵冈，再东北泛冲张秋决口）
    'M -20 582 C 165 595, 345 602, 515 600 C 598 598, 645 602, 680 605 ' +
      'C 775 606, 865 572, 945 532 C 982 512, 1004 500, 1020 495',
    // 张秋溃流夺运东北入海支流（弘治六年断漕险情）
    'M 1020 495 C 1125 462, 1235 438, 1368 418 C 1425 408, 1475 402, 1515 398',
  ],
  yellowRiverEstuaryPath: 'M 1390 416 C 1445 408, 1485 402, 1522 396',
  riverSandbars: [
    { x: 382, y: 599, rx: 28, ry: 7, rotate: 2, river: 'yellow' },
    { x: 590, y: 601, rx: 22, ry: 6, rotate: -3, river: 'yellow' },
    { x: 842, y: 572, rx: 26, ry: 7, rotate: -22, river: 'yellow' },
  ],
  canalPaths: [
    // 京杭大运河：北京 -> 临清 -> 张秋 -> 济宁 -> 徐州 -> 江南
    'M 1060 210 C 1038 265, 1012 315, 995 365 ' +
      'C 988 408, 1002 452, 1020 495 ' +
      'C 1042 542, 1054 588, 1065 635 ' +
      'C 1082 695, 1102 742, 1120 785 ' +
      'C 1148 852, 1168 955, 1192 1095',
  ],
  mainRiverPaths: [],
  secondaryRiverPaths: [
    // 贾鲁河分流南导（刘大夏疏浚导黄入淮关键）
    'M 680 605 C 785 655, 905 712, 1025 758 C 1068 774, 1096 782, 1120 785',
    // 淮河主脉（自西南向东汇洪泽湖入黄海）
    'M 520 858 C 740 852, 955 846, 1160 842 C 1315 838, 1435 836, 1545 834',
  ],
  lakePaths: [
    // 微山湖
    'M 1110 694 C 1138 684, 1164 698, 1158 724 C 1150 742, 1118 746, 1102 730 C 1094 718, 1098 702, 1110 694 Z',
    // 洪泽湖
    'M 1228 824 C 1270 806, 1314 820, 1308 852 C 1300 878, 1252 886, 1222 868 C 1206 856, 1210 834, 1228 824 Z',
  ],
  borderPaths: [
    'M -20 355 C 245 348, 520 342, 795 335 C 975 332, 1175 336, 1412 318',
    'M 795 335 C 765 445, 745 555, 760 685 C 772 785, 798 925, 815 1100',
  ],
  territories: [
    {
      id: 'north_zhili',
      name: '北直隶',
      leader: '京师漕粮终点',
      sealChar: '京',
      path:
        'M -20 -20 L 1490 -20 ' +
        'C 1465 95, 1420 198, 1388 268 ' +
        'L 1412 318 C 1175 336, 975 332, 795 335 ' +
        'C 520 342, 245 348, -20 355 Z',
      labelX: 355,
      labelY: 256,
      fill: 'rgba(186, 46, 32, 0.21)',
      stroke: '#A62418',
      textColor: '#8C1C12',
    },
    {
      id: 'shandong_canal',
      name: '山东 · 漕运咽喉',
      leader: '张秋一断 · 京师告急',
      sealChar: '鲁',
      path:
        'M 795 335 C 975 332, 1175 336, 1412 318 ' +
        'C 1468 352, 1545 362, 1618 392 ' +
        'C 1672 420, 1675 495, 1575 548 ' +
        'C 1492 595, 1472 678, 1520 792 ' +
        'L 1585 1100 L 815 1100 ' +
        'C 798 925, 772 785, 760 685 ' +
        'C 745 555, 765 445, 795 335 Z',
      labelX: 1378,
      labelY: 642,
      fill: 'rgba(42, 123, 155, 0.18)',
      stroke: '#2A7B9B',
      textColor: '#1B536B',
    },
    {
      id: 'henan_flood',
      name: '河南 · 黄淮泛区',
      leader: '疏浚贾鲁 · 筑堤遏北',
      sealChar: '豫',
      path:
        'M -20 355 C 245 348, 520 342, 795 335 ' +
        'C 765 445, 745 555, 760 685 ' +
        'C 772 785, 798 925, 815 1100 ' +
        'L -20 1100 Z',
      labelX: 280,
      labelY: 735,
      fill: 'rgba(196, 143, 58, 0.21)',
      stroke: '#9B6C24',
      textColor: '#6F4A14',
    },
  ],
  mountains: [
    {
      name: '泰山',
      labelX: 1255,
      labelY: 538,
      peaks: [
        { x: 1198, y: 502, scale: 0.92 },
        { x: 1245, y: 484, scale: 1.24 },
        { x: 1295, y: 506, scale: 0.94 },
      ],
    },
    {
      name: '太行余脉',
      labelX: 540,
      labelY: 422,
      peaks: [
        { x: 472, y: 392, scale: 0.92 },
        { x: 528, y: 374, scale: 1.18 },
        { x: 586, y: 394, scale: 0.95 },
        { x: 632, y: 412, scale: 0.8 },
      ],
    },
  ],
  waterLabels: [
    { text: '黄 河', x: 325, y: 565, fontSize: 23, letterSpacing: 10, rotate: 1, opacity: 0.9 },
    { text: '贾鲁河', x: 855, y: 716, fontSize: 17, letterSpacing: 3, rotate: 24, opacity: 0.88 },
    { text: '京杭大运河', x: 1094, y: 658, fontSize: 17, letterSpacing: 4, rotate: 76, opacity: 0.92 },
    { text: '淮 河', x: 960, y: 882, fontSize: 20, letterSpacing: 8, opacity: 0.86 },
    { text: '渤 海 · 黄 海', x: 1775, y: 642, fontSize: 28, letterSpacing: 10, opacity: 0.84 },
  ],
  cities: {
    beijing: {
      id: 'beijing',
      name: '北京',
      subTag: '漕粮终点',
      x: 1060,
      y: 210,
      type: 'capital',
      owner: 'ming',
    },
    linqing: {
      id: 'linqing',
      name: '临清',
      subTag: '运河钞关',
      x: 995,
      y: 365,
      type: 'city',
      owner: 'ming',
    },
    zhangqiu: {
      id: 'zhangqiu',
      name: '张秋',
      subTag: '决口断漕',
      x: 1020,
      y: 495,
      type: 'fort',
      owner: 'yuan',
    },
    zuocheng: {
      id: 'zuocheng',
      name: '胙城',
      subTag: '长堤起点',
      x: 472,
      y: 590,
      type: 'fort',
      owner: 'ming',
    },
    huanglinggang: {
      id: 'huanglinggang',
      name: '黄陵冈',
      subTag: '筑堤塞口',
      x: 680,
      y: 605,
      type: 'fort',
      owner: 'ming',
    },
    xuzhou: {
      id: 'xuzhou',
      name: '徐州',
      subTag: '长堤终点',
      x: 1120,
      y: 785,
      type: 'capital',
      owner: 'ming',
    },
  },
  legendItems: [
    { label: '大明漕运命脉', color: '#2A7B9B' },
    { label: '黄河决口浊流', color: '#C48F3A' },
    { label: '太行长堤360里', color: '#D94426' },
    { label: '京畿与州府', color: '#A62418' },
  ],
};


