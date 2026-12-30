export interface HexTile {
  q: number;
  r: number;
  region: 'huaibei' | 'huainan' | 'jiangnan' | 'jiangxi' | 'zhedong' | 'river';
}

export interface MapLandmarkNode {
  id: string;
  q: number;
  r: number;
  name: string;
  subLabel?: string;
  ownerTag?: string;
  type: 'city' | 'temple' | 'capital' | 'fort';
}

export const REGION_STYLE: Record<
  HexTile['region'],
  { fill: string; stroke: string; label?: string; labelQ?: number; labelR?: number }
> = {
  huaibei: {
    fill: '#666370', // 复刻参考图1左上方苍灰紫州域色
    stroke: '#4A4652',
    label: '河南江北行省',
    labelQ: -3,
    labelR: -2,
  },
  huainan: {
    fill: '#8E6746', // 复刻参考图1中部赭石黄褐州域色（淮西核心发家地）
    stroke: '#63452C',
    label: '淮西·濠泗',
    labelQ: 0.6,
    labelR: 0.3,
  },
  river: {
    fill: '#475D6B', // 长江天堑深青水道
    stroke: '#334652',
    label: '大 江',
    labelQ: -1.6,
    labelR: 2,
  },
  jiangnan: {
    fill: '#6B7D57', // 复刻参考图1下方苍翠绿江南富庶州域色
    stroke: '#4B593B',
    label: '江浙行省',
    labelQ: 3.2,
    labelR: 2.5,
  },
  jiangxi: {
    fill: '#755843',
    stroke: '#523B2B',
    label: '湖广·江西',
    labelQ: -4,
    labelR: 3,
  },
  zhedong: {
    fill: '#5D6E5E',
    stroke: '#3F4D40',
  },
};

// 生成覆盖全屏 1920x1080 视野的元末江淮六边形战棋网格
export const JIANGHUAI_HEX_TILES: HexTile[] = (() => {
  const tiles: HexTile[] = [];
  for (let r = -5; r <= 6; r++) {
    for (let q = -9; q <= 9; q++) {
      let region: HexTile['region'] = 'huainan';

      // 长江斜贯水道 (r === 2 或局部蜿蜒)
      if (
        (r === 2 && q >= -5 && q <= 3) ||
        (r === 1 && q >= 3 && q <= 7) ||
        (r === 3 && q >= -8 && q <= -5)
      ) {
        region = 'river';
      } else if (r < 0 && q <= 0) {
        region = 'huaibei';
      } else if (r <= 1 && (q > 0 || (r >= 0 && q >= -3))) {
        region = 'huainan';
      } else if (r >= 2 && q <= -3) {
        region = 'jiangxi';
      } else if (r >= 2 && q >= 4) {
        region = 'zhedong';
      } else if (r >= 2) {
        region = 'jiangnan';
      } else {
        region = 'huaibei';
      }

      tiles.push({ q, r, region });
    }
  }
  return tiles;
})();

export const JIANGHUAI_LANDMARKS: Record<string, MapLandmarkNode> = {
  zhongli: {
    id: 'zhongli',
    q: -1,
    r: -1,
    name: '濠州·钟离',
    ownerTag: '朱氏故里',
    type: 'city',
  },
  huangjuesi: {
    id: 'huangjuesi',
    q: 0.2,
    r: -1.6,
    name: '皇觉寺',
    ownerTag: '剃度行脚',
    type: 'temple',
  },
  dingyuan: {
    id: 'dingyuan',
    q: 0,
    r: 0,
    name: '定远·滁州',
    ownerTag: '南略淮西',
    type: 'fort',
  },
  hezhou: {
    id: 'hezhou',
    q: 0,
    r: 1,
    name: '和州渡口',
    type: 'fort',
  },
  jiqing: {
    id: 'jiqing',
    q: 1,
    r: 3,
    name: '集庆路',
    ownerTag: '元廷江南重镇',
    type: 'capital',
  },
  yingtian: {
    id: 'yingtian',
    q: 1,
    r: 3,
    name: '应天府',
    ownerTag: '朱元璋·吴国公',
    type: 'capital',
  },
  pingjiang: {
    id: 'pingjiang',
    q: 4,
    r: 3,
    name: '平江·张士诚',
    type: 'city',
  },
  wuchang: {
    id: 'wuchang',
    q: -4,
    r: 3,
    name: '武昌·陈友谅',
    type: 'city',
  },
  poyanghu: {
    id: 'poyanghu',
    q: -2.2,
    r: 3.2,
    name: '鄱阳湖',
    ownerTag: '陈友谅大战',
    type: 'fort',
  },
};

// Pointy-top 六边形轴向坐标转像素坐标
export const hexToPixel = (q: number, r: number, size: number) => {
  const x = size * Math.sqrt(3) * (q + r / 2);
  const y = size * (3 / 2) * r;
  return { x, y };
};
