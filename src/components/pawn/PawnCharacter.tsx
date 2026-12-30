import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { resolveCharacterAppearance } from '../../data/characters';
import { FONT_FAMILIES } from '../../styles/fonts';
import {
  BeardType,
  CharacterAppearance,
  CostumeType,
  ExpressionType,
  HeadgearType,
  PropType,
  THEME_PALETTE,
} from '../../types/schema';

export type PawnGesture =
  | 'idle_alive'
  | 'heroic_pose'
  | 'beckon_wave'
  | 'salute_fist'
  | 'welcome_open';

export interface PawnMoveSegment {
  fromX: number;
  toX: number;
  startFrame: number;
  endFrame: number;
  hops?: number;
}

export interface SpeechBubbleCue {
  text: string;
  startFrame: number;
  endFrame: number;
  side?: 'left' | 'right';
  tone?: 'warm' | 'imperial' | 'ink';
  topOffset?: number;
  offsetX?: number;
}

export interface PawnCharacterProps {
  charId: string;
  skinName?: string;
  overrides?: Partial<CharacterAppearance>;
  expressionOverride?: ExpressionType;
  customBadgeName?: string;
  groupTag?: string;
  showBadge?: boolean;
  enterFrame?: number;
  isFocused?: boolean;
  dimUnfocused?: boolean;
  focusBlend?: number; // -1=压暗退后, 0=中性正常, +1=焦点放大提亮（逐帧连续插值，彻底消除跳变）
  propRevealFrame?: number;
  upgradeFlashFrame?: number;
  grayOutAtFrame?: number;
  scale?: number;

  // === 「明史闻」活态人物微动效与角色交互扩展槽（100% 向下兼容） ===
  blinkFrames?: number[];
  disableBlink?: boolean;
  lookX?: number;
  lookY?: number;
  headTiltDeg?: number;
  nodFrames?: number[];
  isSpeaking?: boolean;
  gesture?: PawnGesture;
  gestureStartFrame?: number;
  tallBoost?: number;
  auraGlow?: number;
  moveSegment?: PawnMoveSegment;
  speechBubble?: SpeechBubbleCue | SpeechBubbleCue[];
}

/**
 * 颜色明暗派生辅助：将任意十六进制色优雅派生为国风绘本高光色与暗部阴影色
 */
function shadeHex(hex: string, factor: number, addLift = 0): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor + addLift)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor + addLift * 0.85)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor + addLift * 0.65)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * 确定性 7 帧平滑眨眼曲线：0 = 完全睁眼, 1 = 完全闭眼
 */
function computeBlinkClosure(
  frame: number,
  enterFrame: number,
  seed: number,
  customBlinkFrames?: number[]
): number {
  if (customBlinkFrames && customBlinkFrames.length > 0) {
    let maxClosure = 0;
    for (const bf of customBlinkFrames) {
      const dt = frame - bf;
      if (dt >= 0 && dt <= 7) {
        const c = interpolate(dt, [0, 2, 4, 7], [0, 1, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        if (c > maxClosure) maxClosure = c;
      }
    }
    return maxClosure;
  }

  const elapsed = frame - enterFrame;
  if (elapsed < 14) return 0;
  const cycle = 136;
  const phase = (elapsed + (seed % 43)) % cycle;
  let maxClosure = 0;
  for (const beat of [26, 88, 99]) {
    const dt = phase - beat;
    if (dt >= 0 && dt <= 7) {
      const c = interpolate(dt, [0, 2, 4, 7], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      if (c > maxClosure) maxClosure = c;
    }
  }
  return maxClosure;
}

/**
 * 确定性优雅双点头位移与倾角
 */
function computeNodOffset(frame: number, nodFrames: number[]): { y: number; rot: number } {
  let y = 0;
  let rot = 0;
  for (const nf of nodFrames) {
    const dt = frame - nf;
    if (dt >= 0 && dt <= 22) {
      const pulse =
        Math.sin(Math.min(1, dt / 11) * Math.PI) * 1.0 +
        (dt > 10 ? Math.sin(Math.min(1, (dt - 10) / 12) * Math.PI) * 0.68 : 0);
      y += pulse * 5.2;
      rot += pulse * 4.5;
    }
  }
  return { y, rot };
}

/**
 * 道具精细绘本绘制（立体鎏金将印/玉玺、象牙笏板、谋士羽扇、线装古籍、破碗、敕书、竹简）
 */
const HandPropArt: React.FC<{
  prop: PropType;
  label?: string;
  windWave: number;
  revealScale: number;
}> = ({ prop, label, windWave, revealScale }) => {
  if (prop === 'none' || revealScale <= 0.02) return null;

  return (
    <g transform={`scale(${(0.35 + 0.65 * revealScale).toFixed(3)})`}>
      {prop === 'command_seal' && (
        <g transform="translate(2, -32) rotate(-5)">
          {/* 立体鎏金印匣 + 红金流苏（告别平面硬纸板卡片！） */}
          <rect x="-23" y="-22" width="46" height="44" rx="6" fill="#A62116" stroke="#F4CE74" strokeWidth="2.8" />
          <rect x="-17" y="-16" width="34" height="32" rx="3" fill="none" stroke="#F7DCA0" strokeWidth="1.4" opacity="0.88" />
          {(label || '将印').length >= 3 ? (
            <text
              x="0"
              y="-3"
              textAnchor="middle"
              fill="#FFF5D8"
              fontFamily={FONT_FAMILIES.lishu}
              fontSize="13.5"
              fontWeight="bold"
            >
              <tspan x="0" dy="0">{(label || '将印').slice(0, 2)}</tspan>
              <tspan x="0" dy="16">{(label || '将印').slice(2)}</tspan>
            </text>
          ) : (
            <text
              x="0"
              y="6"
              textAnchor="middle"
              fill="#FFF5D8"
              fontFamily={FONT_FAMILIES.lishu}
              fontSize="19"
              fontWeight="bold"
            >
              {label || '将印'}
            </text>
          )}
          <path
            d={`M 0 22 Q ${windWave * 4} 37 ${windWave * 6} 48`}
            fill="none"
            stroke="#E8BC5E"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx={windWave * 6} cy="49" r="3" fill="#D42A1E" />
        </g>
      )}

      {prop === 'ivory_tablet' && (
        /* 明代文臣上朝象牙笏板（李善长专属识别道具） */
        <g transform="translate(-4, -30) rotate(-14)">
          <path
            d="M -6 24 L -9 -46 Q 0 -54 9 -46 L 6 24 Z"
            fill="#F6EEDC"
            stroke="#7A6548"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <line x1="0" y1="-44" x2="0" y2="18" stroke="rgba(168, 144, 108, 0.45)" strokeWidth="1.4" />
        </g>
      )}

      {prop === 'feather_fan' && (
        /* 青田谋士鹅毛羽扇（刘伯温专属识别道具） */
        <g transform={`translate(4, -22) rotate(${(12 + windWave * 4.5).toFixed(1)})`}>
          <line x1="0" y1="22" x2="0" y2="-8" stroke="#5C3B1E" strokeWidth="4.2" strokeLinecap="round" />
          <path
            d="M 0 -4 C -28 -8, -38 -36, -24 -58 C -10 -64, 10 -64, 24 -58 C 38 -36, 28 -8, 0 -4 Z"
            fill="#FAF6EC"
            stroke="#6E6659"
            strokeWidth="2.2"
          />
          <path d="M 0 -6 L -16 -52 M 0 -6 L 0 -58 M 0 -6 L 16 -52" stroke="#C4BAA8" strokeWidth="1.6" />
          <path d="M -26 -30 Q -12 -32 0 -22 Q 12 -32 26 -30" fill="none" stroke="#D9D0BE" strokeWidth="1.4" />
        </g>
      )}

      {prop === 'qing_book' && (
        /* 清代史家摊开线装古籍（赵翼考据专属道具） */
        <g transform="translate(-8, -14) rotate(8)">
          {/* 左右摊开宣纸书页 */}
          <path
            d="M 0 -20 L -34 -26 L -38 20 L 0 24 Z"
            fill="#F4E8CE"
            stroke="#3B2B1C"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M 0 -20 L 34 -26 L 38 20 L 0 24 Z"
            fill="#EBDAB8"
            stroke="#3B2B1C"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* 藏青蓝书皮边缘 */}
          <path d="M -34 -26 L -39 -24 L -43 22 L -38 20 Z" fill="#23384D" stroke="#152230" strokeWidth="1.4" />
          <path d="M 34 -26 L 39 -24 L 43 22 L 38 20 Z" fill="#23384D" stroke="#152230" strokeWidth="1.4" />
          {/* 竖排木刻朱栏行格 */}
          {[-24, -14, 14, 24].map((lx) => (
            <line key={lx} x1={lx} y1="-19" x2={lx * 1.06} y2="17" stroke="#A84A38" strokeWidth="1.3" opacity="0.72" />
          ))}
          {/* 中缝线装订线 */}
          <line x1="0" y1="-20" x2="0" y2="24" stroke="#5C442E" strokeWidth="2.2" />
        </g>
      )}

      {prop === 'cracked_bowl' && (
        <g transform="translate(2, -6) rotate(10)">
          <path d="M -25 -6 A 25 21 0 0 0 25 -6 L 18 -6 L 13 2 L 8 -6 Z" fill="#C9BA9E" stroke="#4A3E31" strokeWidth="2.4" />
          <ellipse cx="0" cy="-6" rx="25" ry="6" fill="#7D705D" stroke="#4A3E31" strokeWidth="2" />
          <path d="M -6 -2 L -2 7 L -7 12" stroke="#3B3025" strokeWidth="2" fill="none" />
          <rect x="-11" y="14" width="22" height="5" rx="2" fill="#8C7B65" />
        </g>
      )}

      {prop === 'secret_letter' && (
        <g transform="translate(4, -22) rotate(12)">
          <rect x="-18" y="-26" width="36" height="46" rx="4" fill="#F2E4C4" stroke="#594128" strokeWidth="2.4" />
          <rect x="-21" y="-28" width="42" height="6" rx="3" fill="#7A522B" stroke="#2E1C0E" strokeWidth="1.6" />
          <rect x="-21" y="18" width="42" height="6" rx="3" fill="#7A522B" stroke="#2E1C0E" strokeWidth="1.6" />
          <circle cx="0" cy="-6" r="7" fill="#B8291E" stroke="#F4D388" strokeWidth="1.4" />
          <text x="0" y="13" textAnchor="middle" fill="#3B2818" fontFamily={FONT_FAMILIES.kaiti} fontSize="13" fontWeight="bold">
            {label || '密信'}
          </text>
        </g>
      )}

      {prop === 'bamboo_book' && (
        <g transform="translate(-14, -10) rotate(18)">
          <rect x="-26" y="-14" width="52" height="28" rx="3" fill="#DEC89B" stroke="#5C4424" strokeWidth="2.2" />
          {[-15, -5, 5, 15].map((lx) => (
            <line key={lx} x1={lx} y1="-13" x2={lx} y2="13" stroke="#7A5C34" strokeWidth="1.8" />
          ))}
          <line x1="-26" y1="-5" x2="26" y2="-5" stroke="#8F2E22" strokeWidth="1.8" />
          <line x1="-26" y1="6" x2="26" y2="6" stroke="#8F2E22" strokeWidth="1.8" />
        </g>
      )}

      {prop === 'gold_gift_box' && (
        /* 江南首富沈秀专属：鎏金朱漆金帛礼盒（堆叠金元宝与锦缎） */
        <g transform="translate(2, -16) rotate(-5)">
          <rect x="-26" y="-12" width="52" height="32" rx="4" fill="#8C2217" stroke="#EBC369" strokeWidth="2.4" />
          <rect x="-28" y="-18" width="56" height="9" rx="3" fill="#B52B1E" stroke="#F4D382" strokeWidth="2" />
          {/* 露出的灿灿金锭与锦帛 */}
          <path d="M -16 -18 Q -8 -29 0 -18" fill="#F7D57E" stroke="#754912" strokeWidth="1.8" />
          <path d="M -2 -18 Q 8 -30 18 -18" fill="#F2C65C" stroke="#754912" strokeWidth="1.8" />
          <rect x="-8" y="-9" width="16" height="12" rx="2" fill="#F0C76B" stroke="#59320B" strokeWidth="1.6" />
          <text x="0" y="13" textAnchor="middle" fill="#FFF3D2" fontFamily={FONT_FAMILIES.kaiti} fontSize="12.5" fontWeight="bold">
            {label || '金帛'}
          </text>
        </g>
      )}

      {prop === 'hot_cake' && (
        /* 濠州怀饼焦胸专属：粗布裹滚烫炊饼 + 暖红热光与袅袅热气 */
        <g transform="translate(0, -14)">
          <circle cx="0" cy="-2" r="28" fill="rgba(255, 136, 56, 0.34)" />
          {/* 粗布帕子包裹底部 */}
          <path d="M -24 2 Q 0 22 24 2 L 18 -6 L -18 -6 Z" fill="#D8C9AE" stroke="#5E4A34" strokeWidth="2.2" />
          {/* 金黄滚烫芝麻炊饼 */}
          <ellipse cx="0" cy="-6" rx="20" ry="13" fill="#D48B3B" stroke="#592E0C" strokeWidth="2.4" />
          <ellipse cx="-2" cy="-9" rx="13" ry="7" fill="#EDAE58" opacity="0.82" />
          <circle cx="-7" cy="-8" r="1.4" fill="#FFF2D2" />
          <circle cx="2" cy="-11" r="1.4" fill="#FFF2D2" />
          <circle cx="8" cy="-7" r="1.4" fill="#FFF2D2" />
          {/* 袅袅热气 */}
          <path
            d={`M -9 -22 Q ${-12 + windWave * 3} -34 -7 -46`}
            fill="none"
            stroke="#FFF4DE"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.82"
          />
          <path
            d={`M 4 -24 Q ${8 - windWave * 3} -37 3 -50`}
            fill="none"
            stroke="#FFE5B8"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.78"
          />
        </g>
      )}

      {prop === 'sea_chart' && (
        /* 大明航海海图卷轴（郑和下西洋专属，替代违和小方牌！） */
        <g transform="translate(4, -24) rotate(14)">
          <rect x="-15" y="-30" width="30" height="54" rx="4" fill="#EFE4C8" stroke="#244B5E" strokeWidth="2.4" />
          {/* 紫檀鎏金双轴头 */}
          <rect x="-21" y="-33" width="42" height="7" rx="3" fill="#4D2D18" stroke="#E8BE66" strokeWidth="1.5" />
          <rect x="-21" y="21" width="42" height="7" rx="3" fill="#4D2D18" stroke="#E8BE66" strokeWidth="1.5" />
          {/* 卷面海浪航线与罗盘星纹 */}
          <path d="M -10 -12 Q 0 -17 10 -12 M -10 2 Q 0 -3 10 2" fill="none" stroke="#2B6780" strokeWidth="1.8" opacity="0.82" />
          <circle cx="0" cy="-4" r="6.5" fill="none" stroke="#B82B1E" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M -9 13 Q 0 8 9 13" fill="none" stroke="#B82B1E" strokeWidth="1.8" strokeDasharray="3 2" />
          <rect x="-16" y="-2" width="32" height="4" fill="#A62116" opacity="0.75" />
        </g>
      )}

      {prop === 'horsehair_whisk' && (
        /* 明代司礼监内官白毫拂尘（王振专属辨识道具） */
        <g transform={`translate(2, -16) rotate(${(18 + windWave * 4.2).toFixed(1)})`}>
          <line x1="0" y1="24" x2="0" y2="-16" stroke="#6E391E" strokeWidth="5.2" strokeLinecap="round" />
          <rect x="-5" y="-20" width="10" height="7" rx="2" fill="#E6BE68" stroke="#4D2C0C" strokeWidth="1.4" />
          <path
            d={`M -4 -20 C -22 -36, -24 -64, ${-10 + windWave * 5} -76 Q ${windWave * 4} -62 0 -46 Q ${4 + windWave * 4} -64 ${14 + windWave * 6} -74 C 24 -56, 20 -34, 4 -20 Z`}
            fill="#F7F2E8"
            stroke="#9E9588"
            strokeWidth="1.8"
          />
          <path d={`M -2 -22 Q ${-10 + windWave * 3} -46 ${-6 + windWave * 4} -68`} fill="none" stroke="#D1C7B7" strokeWidth="1.5" />
          <path d={`M 2 -22 Q ${10 + windWave * 3} -46 ${8 + windWave * 4} -66`} fill="none" stroke="#D1C7B7" strokeWidth="1.5" />
        </g>
      )}

      {prop === 'war_flag' && (
        /* 大明北京保卫战朱红守城令旗（于谦专属辨识道具） */
        <g transform="translate(2, -26) rotate(8)">
          <line x1="-10" y1="36" x2="-10" y2="-46" stroke="#593318" strokeWidth="4.6" strokeLinecap="round" />
          <circle cx="-10" cy="-49" r="4.5" fill="#F2CA6C" stroke="#4D2A0C" strokeWidth="1.5" />
          <path
            d={`M -8 -44 Q ${16} ${-40 + windWave * 4} ${42} ${-36 + windWave * 5} L ${30} ${-20 + windWave * 4} L ${42} ${-4 + windWave * 5} Q ${16} ${-8 + windWave * 3} -8 -4 Z`}
            fill="#B82216"
            stroke="#F4CE74"
            strokeWidth="2.2"
          />
          <text
            x="13"
            y={-18 + windWave * 2.5}
            textAnchor="middle"
            fill="#FFF5DC"
            fontFamily={FONT_FAMILIES.lishu}
            fontSize="17"
            fontWeight="bold"
          >
            {label || '守'}
          </text>
        </g>
      )}

      {prop === 'depot_tally' && (
        /* 明代西厂/东厂猩红鎏金八角侦缉腰牌（汪直/厂卫专属辨识道具） */
        <g transform="translate(4, -26) rotate(-8)">
          <circle cx="0" cy="-38" r="5.5" fill="none" stroke="#F4CE74" strokeWidth="2.6" />
          <path
            d="M -16 -32 L 16 -32 L 22 -22 L 22 20 L 14 28 L -14 28 L -22 20 L -22 -22 Z"
            fill="#8F181D"
            stroke="#F4CE74"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M -12 -25 L 12 -25 L 16 -18 L 16 16 L 10 22 L -10 22 L -16 16 L -16 -18 Z"
            fill="none"
            stroke="#FCE1A2"
            strokeWidth="1.4"
            opacity="0.88"
          />
          <text
            x="0"
            y="-4"
            textAnchor="middle"
            fill="#FFF6DE"
            fontFamily={FONT_FAMILIES.lishu}
            fontSize="16"
            fontWeight="bold"
          >
            <tspan x="0" dy="0">{(label || '西厂').slice(0, 1)}</tspan>
            <tspan x="0" dy="18">{(label || '西厂').slice(1, 2) || '令'}</tspan>
          </text>
          <path
            d={`M 0 28 Q ${windWave * 4.5} 44 ${windWave * 7} 56`}
            fill="none"
            stroke="#D92B20"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <circle cx="0" cy="31" r="3.4" fill="#F4CE74" />
        </g>
      )}

      {prop === 'taoist_talisman' && (
        /* 妖道方士朱砂五雷法黄符（李孜省/李子龙专属辨识道具） */
        <g transform={`translate(4, -26) rotate(${(10 + windWave * 3.5).toFixed(1)})`}>
          <rect x="-15" y="-38" width="30" height="64" rx="2" fill="#F2CC5C" stroke="#7A4414" strokeWidth="2.2" />
          <rect x="-11" y="-33" width="22" height="54" fill="none" stroke="#B82418" strokeWidth="1.4" opacity="0.82" />
          {/* 符头三勾与朱砂雷纹 */}
          <path d="M -6 -27 L 0 -22 L 6 -27 M 0 -22 L 0 -10" fill="none" stroke="#B82418" strokeWidth="2.2" strokeLinecap="round" />
          <text
            x="0"
            y="8"
            textAnchor="middle"
            fill="#9E1B12"
            fontFamily={FONT_FAMILIES.calligraphy}
            fontSize="15"
            fontWeight="bold"
          >
            {label || '五雷'}
          </text>
          <path d="M -7 14 Q 0 18 7 14 M -5 19 L 5 19" fill="none" stroke="#B82418" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/**
 * 13 种历史考据级精雕国风冠冕头饰（含正统明代折翅翼善冠、丞相展脚乌纱帽、道家东坡巾、清代红缨暖帽、北元蒙古毛缘铁笠盔！）
 */
const IllustratedHeadgear: React.FC<{
  headgear: HeadgearType;
  windWave: number;
  aliveFactor: number;
  hairRibbonColor?: string;
}> = ({ headgear, windWave, aliveFactor, hairRibbonColor }) => {
  const w = windWave * aliveFactor;

  switch (headgear) {
    case 'monk_tonsure':
      return (
        <g fill="#8C6245" opacity="0.88">
          <circle cx="-10" cy="-54" r="2.3" />
          <circle cx="0" cy="-54" r="2.3" />
          <circle cx="10" cy="-54" r="2.3" />
          <circle cx="-10" cy="-46" r="2.3" />
          <circle cx="0" cy="-46" r="2.3" />
          <circle cx="10" cy="-46" r="2.3" />
        </g>
      );

    case 'straw_cloth':
      return (
        <g>
          <path d="M -58 -42 Q 0 -54 58 -42 L 26 -72 Q 0 -84 -26 -72 Z" fill="#C9A86A" stroke="#4D391D" strokeWidth="2.6" />
          <path d="M -52 -42 Q 0 -35 52 -42" fill="none" stroke="#8C6B38" strokeWidth="2.4" />
        </g>
      );

    case 'rebel_turban':
      return (
        <g>
          <path
            d="M -43 -42 C -46 -78, 46 -78, 43 -42 C 26 -52, -26 -52, -43 -42 Z"
            fill="#1D1714"
            stroke="#100C0A"
            strokeWidth="2.6"
          />
          <path d="M -16 -70 C -14 -88, 14 -88, 16 -70 Z" fill="#1D1714" stroke="#100C0A" strokeWidth="2.4" />
          <path
            d={`M 36 -52 Q ${58 + w * 5} ${-48 + w * 4} ${74 + w * 7} ${-28 + w * 5}`}
            fill="none"
            stroke="#B82518"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M -45 -44 Q 0 -56 45 -44 L 44 -56 Q 0 -68 -44 -56 Z"
            fill="#C22A1C"
            stroke="#4A0E08"
            strokeWidth="2.4"
          />
          <circle cx="0" cy="-54" r="6" fill="#E8BE66" stroke="#4A0E08" strokeWidth="2" />
        </g>
      );

    case 'ming_helmet':
      return (
        <g>
          {/* 顿项护耳甲 */}
          <path d="M -45 -38 L -52 -6 L -38 -4 L -36 -32 Z" fill="#3B4854" stroke="#141A20" strokeWidth="2.4" />
          <path d="M 45 -38 L 52 -6 L 38 -4 L 36 -32 Z" fill="#2A3540" stroke="#141A20" strokeWidth="2.4" />
          {/* 精钢兜鍪主体 */}
          <path d="M -46 -42 C -44 -86, 44 -86, 46 -42 Z" fill="#3E4E5E" stroke="#141B22" strokeWidth="3" />
          {/* 鎏金凤翅盔翼 */}
          <path d="M -44 -48 C -64 -62, -62 -82, -40 -76 L -34 -56 Z" fill="#E6BC62" stroke="#3B240C" strokeWidth="2.4" />
          <path d="M 44 -48 C 64 -62, 62 -82, 40 -76 L 34 -56 Z" fill="#D4A64A" stroke="#3B240C" strokeWidth="2.4" />
          {/* 眉庇金檐与盔顶枪尖 */}
          <path d="M -49 -42 Q 0 -52 49 -42 L 47 -34 Q 0 -44 -47 -34 Z" fill="#E8BE64" stroke="#361E0A" strokeWidth="2.4" />
          <polygon points="0,-102 -6,-82 6,-82" fill="#F4D078" stroke="#361E0A" strokeWidth="2" />
          {/* 飘逸朱红盔缨 */}
          <path
            d={`M 0 -98 Q ${-22 + w * 4} ${-116 + w * 3} ${-48 + w * 6} ${-96 + w * 4} Q -28 -86 -8 -90 Z`}
            fill="#CC2518"
            stroke="#590D07"
            strokeWidth="2.2"
          />
        </g>
      );

    case 'commander_crown':
      return (
        <g>
          <path d="M -45 -42 C -46 -82, 46 -82, 45 -42 Z" fill="#241D1A" stroke="#120D0B" strokeWidth="2.8" />
          <path d="M -26 -72 L -20 -96 Q 0 -104 20 -96 L 26 -72 Z" fill="#2F2621" stroke="#E0B65E" strokeWidth="2.4" />
          <path d="M -47 -44 Q 0 -55 47 -44 L 46 -56 Q 0 -67 -46 -56 Z" fill="#B82518" stroke="#4D0E08" strokeWidth="2.4" />
          <rect x="-12" y="-61" width="24" height="14" rx="4" fill="#F0C76B" stroke="#4A260A" strokeWidth="2.2" />
          <circle cx="0" cy="-102" r="6.5" fill="#D42A1D" stroke="#4A0E08" strokeWidth="1.8" />
        </g>
      );

    case 'scholar_jin':
      return (
        <g>
          <path d="M -43 -42 C -42 -70, 42 -70, 43 -42 Z" fill="#231F1D" stroke="#120F0E" strokeWidth="2.6" />
          <path
            d="M -28 -64 L -24 -94 Q 0 -102 24 -94 L 28 -64 Z"
            fill="#2B2624"
            stroke="#120F0E"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M -25 -68 Q 0 -74 25 -68" fill="none" stroke="#C7A974" strokeWidth="3.2" />
          <line x1="-38" y1="-78" x2="38" y2="-78" stroke="#D8C49A" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="38" cy="-78" r="4.5" fill="#F0DFB8" stroke="#52422E" strokeWidth="1.6" />
        </g>
      );

    case 'minister_wusha':
      /* 明代丞相正统「展脚乌纱帽」（横向修长双纱翅，一眼与刘伯温区隔！） */
      return (
        <g>
          {/* 乌纱帽双侧平展纱翅 */}
          <path
            d="M -38 -64 L -94 -69 C -102 -69, -102 -54, -94 -54 L -38 -56 Z"
            fill="#1D1A1C"
            stroke="#4A4246"
            strokeWidth="2.2"
          />
          <path
            d="M 38 -64 L 94 -69 C 102 -69, 102 -54, 94 -54 L 38 -56 Z"
            fill="#1D1A1C"
            stroke="#4A4246"
            strokeWidth="2.2"
          />
          {/* 乌纱前屋与高耸后山 */}
          <path d="M -44 -42 C -44 -74, 44 -74, 44 -42 Z" fill="#201C1E" stroke="#100D0E" strokeWidth="2.8" />
          <path d="M -30 -66 C -30 -96, 30 -96, 30 -66 Z" fill="#181517" stroke="#3D363A" strokeWidth="2.4" />
          {/* 鎏金玉饰帽箍 */}
          <path d="M -43 -46 Q 0 -54 43 -46" fill="none" stroke="#DFB968" strokeWidth="3.2" />
        </g>
      );

    case 'taoist_jin':
      /* 青田谋士刘伯温专属「东坡巾 / 诸葛纶巾」（层叠软檐 + 额心白玉帽正 + 飘带） */
      return (
        <g>
          {/* 脑后飘逸纶巾双带 */}
          <path
            d={`M -34 -50 Q ${-56 + w * 4} ${-30 + w * 3} ${-62 + w * 6} ${-4 + w * 4}`}
            fill="none"
            stroke="#22434E"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d={`M 34 -50 Q ${56 + w * 4} ${-30 - w * 3} ${62 + w * 6} ${-6 - w * 4}`}
            fill="none"
            stroke="#1B353E"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* 褶皱软巾主体 */}
          <path
            d="M -45 -42 C -46 -78, -26 -96, 0 -98 C 26 -96, 46 -78, 45 -42 Z"
            fill="#1E3C47"
            stroke="#0F2026"
            strokeWidth="2.8"
          />
          {/* 东坡巾标志性多层叠褶 */}
          <path d="M -38 -62 Q 0 -74 38 -62" fill="none" stroke="#89B4BC" strokeWidth="2.2" opacity="0.6" />
          <path d="M -32 -76 Q 0 -86 32 -76" fill="none" stroke="#89B4BC" strokeWidth="2" opacity="0.5" />
          {/* 额心青白玉帽正 */}
          <rect x="-8" y="-60" width="16" height="16" rx="3" fill="#E6EFEA" stroke="#C9A860" strokeWidth="2.2" />
          <circle cx="0" cy="-52" r="3" fill="#5D9988" />
        </g>
      );

    case 'qing_scholar_hat':
      /* 清代史家赵翼专属「红缨暖帽」（上翻绒檐 + 圆顶 + 满覆朱红丝缨 + 顶珠，绝不穿帮成明官！） */
      return (
        <g>
          {/* 上翻玄黑海龙绒帽檐 */}
          <path
            d="M -50 -46 C -52 -60, -34 -62, 0 -62 C 34 -62, 52 -60, 50 -46 C 36 -38, -36 -38, -50 -46 Z"
            fill="#181B22"
            stroke="#0B0D12"
            strokeWidth="2.8"
          />
          {/* 圆顶黑缎帽胎 */}
          <path
            d="M -36 -58 C -34 -88, 34 -88, 36 -58 Z"
            fill="#222833"
            stroke="#11141A"
            strokeWidth="2.6"
          />
          {/* 覆顶蓬松清代朱红帽纬（红缨） */}
          <path
            d="M 0 -86 C -18 -82, -32 -66, -34 -54 Q 0 -60 34 -54 C 32 -66, 18 -82, 0 -86 Z"
            fill="#B8251C"
            stroke="#5E100A"
            strokeWidth="2"
          />
          {[-18, -9, 0, 9, 18].map((rx) => (
            <path key={rx} d={`M 0 -84 Q ${rx * 0.7} -72 ${rx} -56`} stroke="#E85A4A" strokeWidth="1.4" opacity="0.65" fill="none" />
          ))}
          {/* 铜鎏金顶座与文官素白/水晶顶珠 */}
          <rect x="-7" y="-89" width="14" height="5" rx="2" fill="#E6BE64" stroke="#4D2E0A" strokeWidth="1.4" />
          <circle cx="0" cy="-95" r="5.5" fill="#DCE8F0" stroke="#788E9E" strokeWidth="1.8" />
        </g>
      );

    case 'empress_hair':
      /* 柔美明代妇人垂鬓发髻 + 八字柔刘海 + 鎏金点翠花簪（极具女性轮廓辨识度！） */
      return (
        <g>
          {/* 乌黑柔美高发髻与弧形刘海 */}
          <path
            d="M -38 -36 C -42 -74, 42 -74, 38 -36 C 28 -48, 12 -52, 0 -46 C -12 -52, -28 -48, -38 -36 Z"
            fill="#1D1513"
            stroke="#0D0908"
            strokeWidth="2.2"
          />
          {/* 两侧纤柔垂鬓发丝 */}
          <path d="M -36 -38 C -42 -22, -40 -6, -34 8 C -32 -4, -32 -20, -32 -34 Z" fill="#1D1513" />
          <path d="M 36 -38 C 42 -22, 40 -6, 34 8 C 32 -4, 32 -20, 32 -34 Z" fill="#1D1513" />
          {/* 饱满高圆云髻 */}
          <ellipse cx="0" cy="-76" rx="22" ry="13" fill="#1D1513" stroke="#0D0908" strokeWidth="2.2" />
          {/* 鎏金花簪与垂珠步摇 */}
          <line x1="-34" y1="-81" x2="34" y2="-70" stroke="#F4CD72" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="-34" cy="-81" r="4.8" fill="#D93829" stroke="#F7DCA0" strokeWidth="1.4" />
          <circle cx="0" cy="-76" r="6" fill="#F4CD72" stroke="#7A4C14" strokeWidth="1.5" />
          <circle cx="0" cy="-76" r="2.4" fill="#FFF7E2" />
          <path d={`M -34 -76 Q ${-38 + w * 2.5} -64 ${-34 + w * 3.5} -54`} fill="none" stroke="#F4CD72" strokeWidth="1.5" />
          <circle cx={-34 + w * 3.5} cy="-53" r="2.6" fill="#FFF7E8" />
        </g>
      );

    case 'empress_phoenix_crown':
      /* 大明开国皇后正统「九龙四凤冠」（高耸展翅金凤 + 孔雀点翠珠花 + 八字柔刘海垂鬓 + 摇曳珍珠流苏博鬓，一眼震场！） */
      return (
        <g>
          {/* 乌黑秀发底衬与柔美八字刘海 */}
          <path
            d="M -39 -36 C -42 -74, 42 -74, 39 -36 C 28 -47, 11 -51, 0 -45 C -11 -51, -28 -47, -39 -36 Z"
            fill="#1A1311"
            stroke="#0C0807"
            strokeWidth="2.2"
          />
          {/* 纤柔垂鬓发丝 */}
          <path d="M -37 -38 C -43 -22, -41 -6, -34 8 C -32 -4, -33 -20, -33 -34 Z" fill="#1A1311" />
          <path d="M 37 -38 C 43 -22, 41 -6, 34 8 C 32 -4, 33 -20, 33 -34 Z" fill="#1A1311" />
          {/* 左右摇曳珍珠红宝步摇流苏 */}
          <g transform={`translate(-44, -44) rotate(${(w * 3.2).toFixed(1)})`}>
            <path d="M 0 0 C -14 10, -16 32, -8 48" fill="none" stroke="#F4CE74" strokeWidth="2.2" />
            <circle cx="-7" cy="14" r="3.2" fill="#FFFDF5" stroke="#D9AE56" strokeWidth="0.8" />
            <circle cx="-11" cy="28" r="3.2" fill="#FFFDF5" stroke="#D9AE56" strokeWidth="0.8" />
            <circle cx="-8" cy="45" r="4.2" fill="#D92B1E" stroke="#FFE096" strokeWidth="1.2" />
          </g>
          <g transform={`translate(44, -44) rotate(${(-w * 3.2).toFixed(1)})`}>
            <path d="M 0 0 C 14 10, 16 32, 8 48" fill="none" stroke="#F4CE74" strokeWidth="2.2" />
            <circle cx="7" cy="14" r="3.2" fill="#FFFDF5" stroke="#D9AE56" strokeWidth="0.8" />
            <circle cx="11" cy="28" r="3.2" fill="#FFFDF5" stroke="#D9AE56" strokeWidth="0.8" />
            <circle cx="8" cy="45" r="4.2" fill="#D92B1E" stroke="#FFE096" strokeWidth="1.2" />
          </g>
          {/* 两侧展翼鎏金博鬓凤翅 */}
          <path d="M -42 -58 C -68 -68, -74 -92, -40 -86 L -34 -64 Z" fill="#F2CA6C" stroke="#59320B" strokeWidth="2" />
          <path d="M 42 -58 C 68 -68, 74 -92, 40 -86 L 34 -64 Z" fill="#E3B552" stroke="#59320B" strokeWidth="2" />
          {/* 璀璨孔雀点翠冠胎 */}
          <path
            d="M -45 -48 C -46 -92, -22 -106, 0 -110 C 22 -106, 46 -92, 45 -48 Q 0 -58 -45 -48 Z"
            fill="#165C75"
            stroke="#F5D178"
            strokeWidth="2.8"
          />
          {/* 点翠云纹金丝 */}
          <path d="M -32 -66 Q -16 -76 0 -68 Q 16 -76 32 -66" fill="none" stroke="#45A9BA" strokeWidth="3" opacity="0.8" />
          {/* 冠顶展翅鎏金凤凰冠饰（高贵辨识轮廓） */}
          <path
            d="M -32 -88 Q -16 -120 0 -106 Q 16 -120 32 -88 Q 15 -76 0 -80 Q -15 -76 -32 -88 Z"
            fill="#F7D57E"
            stroke="#5E330B"
            strokeWidth="2.2"
          />
          <circle cx="0" cy="-114" r="5" fill="#FFE69E" stroke="#5E330B" strokeWidth="1.6" />
          {/* 冠心硕大红宝石 + 珍珠翠花 */}
          <circle cx="0" cy="-70" r="9.5" fill="#CF2418" stroke="#FFE599" strokeWidth="2.4" />
          <circle cx="-3" cy="-73" r="2.6" fill="#FF9E8A" opacity="0.8" />
          <circle cx="-22" cy="-65" r="4.8" fill="#FFFDF6" stroke="#C99B42" strokeWidth="1.3" />
          <circle cx="22" cy="-65" r="4.8" fill="#FFFDF6" stroke="#C99B42" strokeWidth="1.3" />
          {/* 额前鎏金珍珠钿箍 */}
          <path d="M -43 -48 Q 0 -58 43 -48" fill="none" stroke="#F7D888" strokeWidth="3.8" />
          {[-28, -14, 0, 14, 28].map((px) => (
            <circle key={px} cx={px} cy={-51 - (px === 0 ? 2.5 : 0)} r="2.8" fill="#FFFFFF" />
          ))}
        </g>
      );

    case 'empress_plain_hair':
      /* 洪武十五年晚年病榻清雅素发髻（柔美垂鬓 + 霜丝微染 + 青玉素簪） */
      return (
        <g>
          <path
            d="M -38 -36 C -41 -72, 41 -72, 38 -36 C 27 -47, 11 -50, 0 -45 C -11 -50, -27 -47, -38 -36 Z"
            fill="#2E2A29"
            stroke="#151211"
            strokeWidth="2.2"
          />
          <path d="M -36 -38 C -41 -22, -39 -6, -33 6 C -31 -4, -32 -20, -32 -34 Z" fill="#2E2A29" />
          <path d="M 36 -38 C 41 -22, 39 -6, 33 6 C 31 -4, 32 -20, 32 -34 Z" fill="#2E2A29" />
          {/* 两鬓淡淡霜丝 */}
          <path d="M -35 -42 Q -22 -53 -10 -49" fill="none" stroke="#B8B3AC" strokeWidth="2.3" opacity="0.82" />
          <path d="M 35 -42 Q 22 -53 10 -49" fill="none" stroke="#B8B3AC" strokeWidth="2.3" opacity="0.82" />
          <ellipse cx="0" cy="-73" rx="21" ry="12" fill="#2E2A29" stroke="#151211" strokeWidth="2.2" />
          {/* 清雅青玉素簪 */}
          <line x1="-32" y1="-76" x2="32" y2="-70" stroke="#A6CFC2" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="-32" cy="-76" r="4.5" fill="#73A896" stroke="#314E44" strokeWidth="1.4" />
        </g>
      );

    case 'merchant_jin':
      /* 明代江南富商沈秀专属「员外绸巾」（棕金织锦软巾 + 额心暖玉帽正） */
      return (
        <g>
          <path
            d="M -45 -42 C -46 -80, -24 -94, 0 -94 C 24 -94, 46 -80, 45 -42 Z"
            fill="#4A321F"
            stroke="#1F130A"
            strokeWidth="2.8"
          />
          <path d="M -38 -62 Q 0 -72 38 -62" fill="none" stroke="#D9B05C" strokeWidth="2.2" opacity="0.75" />
          <path d="M -44 -45 Q 0 -55 44 -45" fill="none" stroke="#E8C26E" strokeWidth="3.6" />
          <rect x="-9" y="-64" width="18" height="16" rx="4" fill="#6BB592" stroke="#F0CC78" strokeWidth="2.2" />
          <circle cx="0" cy="-56" r="3" fill="#E6FAF0" />
        </g>
      );

    case 'emperor_yishan':
      /* 明太祖御容正统「翼善冠」（饱满前屋 + 隆起后山 + 低伏圆润贴冠折翅，端庄威严绝非兔耳！） */
      return (
        <g>
          {/* 贴冠后侧低伏平折圆润双善翅 */}
          <path
            d="M -32 -66 C -58 -68, -66 -82, -54 -96 C -44 -102, -32 -96, -28 -80 Z"
            fill="#1D1715"
            stroke="#E8BF68"
            strokeWidth="2.4"
          />
          <path
            d="M 32 -66 C 58 -68, 66 -82, 54 -96 C 44 -102, 32 -96, 28 -80 Z"
            fill="#1D1715"
            stroke="#E8BF68"
            strokeWidth="2.4"
          />
          {/* 冠后隆起后山 */}
          <path
            d="M -32 -70 C -30 -96, -15 -108, 0 -110 C 15 -108, 30 -96, 32 -70 Z"
            fill="#1A1412"
            stroke="#E8BF68"
            strokeWidth="2.4"
          />
          {/* 冠前乌纱前屋主体 */}
          <path
            d="M -45 -42 C -45 -78, -24 -94, 0 -96 C 24 -94, 45 -78, 45 -42 Z"
            fill="#241C19"
            stroke="#EBC46E"
            strokeWidth="2.8"
          />
          {/* 鎏金二龙戏珠冠饰 */}
          <path d="M -42 -46 Q 0 -55 42 -46" fill="none" stroke="#F2CD74" strokeWidth="3.5" />
          <circle cx="0" cy="-68" r="8.5" fill="#F2CD74" stroke="#6E3B0C" strokeWidth="2" />
          <circle cx="0" cy="-68" r="3.5" fill="#C9281A" />
        </g>
      );

    case 'yuan_helmet':
      return (
        <g>
          <path d="M -52 -46 Q 0 -56 52 -46 L 40 -36 Q 0 -46 -40 -36 Z" fill="#2A3E52" stroke="#E0C078" strokeWidth="2.2" />
          <path d="M -36 -46 C -32 -84, 32 -84, 36 -46 Z" fill="#324B63" stroke="#E0C078" strokeWidth="2.4" />
          <circle cx="0" cy="-82" r="6.5" fill="#F0C76B" stroke="#4D2E0C" strokeWidth="1.8" />
          <path
            d={`M 0 -88 Q ${-16 + w * 4} ${-98 + w * 3} ${-30 + w * 5} ${-76 + w * 4}`}
            fill="none"
            stroke="#C9281C"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      );

    case 'mongol_warlord_helmet':
      /* 北元第一战将王保保专属「蒙古毛缘尖顶铁笠盔 + 狂舞赤红马尾缨」（彻底告别常遇春双胞胎！） */
      return (
        <g>
          {/* 侧颊冷铁护耳皮甲 */}
          <path d="M -46 -36 L -54 2 L -38 6 L -36 -30 Z" fill="#293B4D" stroke="#121C26" strokeWidth="2.4" />
          <path d="M 46 -36 L 54 2 L 38 6 L 36 -30 Z" fill="#1F2E3D" stroke="#121C26" strokeWidth="2.4" />
          {/* 尖顶蒙古铁盔主体 */}
          <path
            d="M -44 -48 C -38 -82, -16 -98, 0 -106 C 16 -98, 38 -82, 44 -48 Z"
            fill="#344B61"
            stroke="#131E29"
            strokeWidth="3"
          />
          {/* 盔脊鎏金卷草纹 */}
          <line x1="0" y1="-104" x2="0" y2="-48" stroke="#E5C170" strokeWidth="3.2" />
          {/* 塞外标志性厚实狼皮绒毛盔檐 */}
          <path
            d="M -54 -44 C -54 -56, -32 -60, 0 -60 C 32 -60, 54 -56, 54 -44 C 36 -34, -36 -34, -54 -44 Z"
            fill="#5C4939"
            stroke="#241911"
            strokeWidth="2.8"
          />
          <path d="M -42 -48 Q -24 -53 -6 -48 M 6 -48 Q 24 -53 42 -48" stroke="#8C745D" strokeWidth="2.2" fill="none" />
          {/* 铁盔顶针与飘扬长赤红马尾缨 */}
          <polygon points="0,-122 -4,-104 4,-104" fill="#E8C268" stroke="#2E1C0A" strokeWidth="1.8" />
          <path
            d={`M 0 -116 Q ${-28 + w * 5} ${-128 + w * 4} ${-64 + w * 8} ${-96 + w * 5} Q -38 -94 -10 -104 Z`}
            fill="#C92418"
            stroke="#590D07"
            strokeWidth="2.2"
          />
        </g>
      );

    case 'eunuch_cap':
      /* 明代内官/司礼监太监专属「三山帽/高顶内官帽」（高拱帽顶 + 向上短收翼 + 鎏金帽正，一眼区分文官长翅乌纱！） */
      return (
        <g>
          {/* 两侧短巧微翘内官帽耳（非文官长平翅） */}
          <path
            d="M -36 -60 C -50 -64, -56 -78, -46 -84 C -38 -86, -32 -76, -32 -62 Z"
            fill="#1D171E"
            stroke="#C99D54"
            strokeWidth="2.1"
          />
          <path
            d="M 36 -60 C 50 -64, 56 -78, 46 -84 C 38 -86, 32 -76, 32 -62 Z"
            fill="#1D171E"
            stroke="#C99D54"
            strokeWidth="2.1"
          />
          {/* 三山起伏乌纱帽冠主体 */}
          <path
            d="M -44 -42 C -45 -72, -32 -88, -16 -84 C -8 -102, 8 -102, 16 -84 C 32 -88, 45 -72, 44 -42 Z"
            fill="#221924"
            stroke="#100B12"
            strokeWidth="2.8"
          />
          {/* 额心朱红鎏金内官帽正 */}
          <path d="M -42 -46 Q 0 -54 42 -46" fill="none" stroke="#E0B660" strokeWidth="3.2" />
          <polygon points="0,-78 9,-64 0,-52 -9,-64" fill="#B82420" stroke="#F4CE74" strokeWidth="2" />
          <circle cx="0" cy="-65" r="2.8" fill="#FFF3D2" />
        </g>
      );

    case 'eunuch_feiyu_hat':
      /* 明代西厂/厂卫提督专属「漆黑鎏金大檐笠帽」（宽平酷飒大檐 + 尖拱金顶 + 暗紫垂缨，与三山帽彻底拉出剪影差！） */
      return (
        <g>
          {/* 宽大平展漆黑鎏金帽檐 */}
          <path
            d="M -78 -46 Q 0 -60 78 -46 L 68 -36 Q 0 -48 -68 -36 Z"
            fill="#1B1324"
            stroke="#EBC46E"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* 高耸微尖玄紫帽冠主体 */}
          <path
            d="M -38 -50 C -34 -82, -16 -96, 0 -100 C 16 -96, 34 -82, 38 -50 Z"
            fill="#271A36"
            stroke="#110A18"
            strokeWidth="2.8"
          />
          {/* 鎏金莲纹帽箍与赤金宝顶 */}
          <path d="M -39 -52 Q 0 -60 39 -52" fill="none" stroke="#F4CE74" strokeWidth="3.2" />
          <polygon points="0,-112 -6,-98 6,-98" fill="#F4CE74" stroke="#4D290A" strokeWidth="1.8" />
          {/* 侧边垂落暗红鎏金帽带 */}
          <path
            d={`M -48 -42 Q ${-56 + w * 4} -20 ${-50 + w * 6} 6`}
            fill="none"
            stroke="#B82230"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <circle cx={-50 + w * 6} cy="8" r="3.2" fill="#F4CE74" />
        </g>
      );

    case 'jurchen_fur_hat':
      /* 建州女真首领专属「厚实黑貂毛皮尖顶盔帽 + 侧垂双辫 + 鹰羽」（董山专属，强烈东北渔猎异族辨识度！） */
      return (
        <g>
          {/* 两侧女真垂辫 */}
          <path
            d={`M -38 -28 Q ${-46 + w * 2} -4 ${-40 + w * 4} 20`}
            fill="none"
            stroke="#1C1714"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d={`M 38 -28 Q ${46 - w * 2} -4 ${40 - w * 4} 20`}
            fill="none"
            stroke="#1C1714"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx={-40 + w * 4} cy="20" r="4" fill="#C9A256" />
          <circle cx={40 - w * 4} cy="20" r="4" fill="#C9A256" />
          {/* 尖顶冷铁/褐革帽胎 */}
          <path
            d="M -42 -48 C -36 -80, -14 -96, 0 -104 C 14 -96, 36 -80, 42 -48 Z"
            fill="#3B312B"
            stroke="#17120F"
            strokeWidth="2.8"
          />
          {/* 蓬松厚实黑貂绒毛帽檐 */}
          <path
            d="M -56 -42 C -58 -60, -34 -66, 0 -66 C 34 -66, 58 -60, 56 -42 C 38 -32, -38 -32, -56 -42 Z"
            fill="#2B211A"
            stroke="#140F0B"
            strokeWidth="2.8"
          />
          <path d="M -44 -50 Q -22 -58 0 -52 Q 22 -58 44 -50" fill="none" stroke="#6E5947" strokeWidth="2.6" opacity="0.72" />
          {/* 额心青铜狼头钉饰与斜插白鹰羽 */}
          <circle cx="0" cy="-54" r="7" fill="#C9A256" stroke="#2E1E0C" strokeWidth="2" />
          <path
            d={`M 8 -98 C 28 -118, ${48 + w * 4} -124, ${58 + w * 6} -112 C 42 -100, 26 -96, 6 -92 Z`}
            fill="#EDE6D6"
            stroke="#595045"
            strokeWidth="2"
          />
        </g>
      );

    case 'daoist_topknot_crown':
      /* 明代方士妖道专属「青玉混元莲花道冠 + 贯木簪 + 披散长发」（李孜省/李子龙专属，彻底区别于朝臣乌纱与太监帽！） */
      return (
        <g>
          {/* 披散至肩的阴鸷长发 */}
          <path
            d="M -42 -42 C -50 -20, -52 6, -42 26 L -32 22 C -38 4, -36 -18, -36 -38 Z"
            fill="#1D1A1C"
            stroke="#0C0A0C"
            strokeWidth="1.8"
          />
          <path
            d="M 42 -42 C 50 -20, 52 6, 42 26 L 32 22 C 38 4, 36 -18, 36 -38 Z"
            fill="#1D1A1C"
            stroke="#0C0A0C"
            strokeWidth="1.8"
          />
          {/* 乌黑额发轮廓 */}
          <path
            d="M -42 -42 C -42 -74, 42 -74, 42 -42 C 24 -52, -24 -52, -42 -42 Z"
            fill="#1D1A1C"
            stroke="#0D0B0C"
            strokeWidth="2.4"
          />
          {/* 高耸混元发髻 + 青玉莲花小冠（控制高度在 -96 以内，与铭牌保持利落间距！） */}
          <path
            d="M -16 -64 L -12 -92 Q 0 -99 12 -92 L 16 -64 Z"
            fill="#2B5B5E"
            stroke="#D4E6DF"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* 莲花冠瓣刻纹 */}
          <path d="M -12 -67 Q -5 -86 0 -92 Q 5 -86 12 -67" fill="none" stroke="#B8E0D4" strokeWidth="1.8" />
          {/* 横贯发冠的古木道簪 */}
          <line x1="-42" y1="-77" x2="42" y2="-77" stroke="#C99B58" strokeWidth="4.0" strokeLinecap="round" />
          <circle cx="-42" cy="-77" r="4.2" fill="#EBD094" stroke="#4D3314" strokeWidth="1.5" />
          <circle cx="42" cy="-77" r="4.2" fill="#EBD094" stroke="#4D3314" strokeWidth="1.5" />
        </g>
      );

    case 'consort_phoenix_hairpin':
      /* 盛宠万贵妃专属「高耸鎏金累丝步摇凤钗大髻 + 珠翠红宝耳坠」（华丽张扬，与素雅纪氏彻底分野！） */
      return (
        <g>
          {/* 高耸云髻与华美曲发 */}
          <path
            d="M -40 -36 C -44 -76, 44 -76, 40 -36 C 29 -48, 12 -52, 0 -46 C -12 -52, -29 -48, -40 -36 Z"
            fill="#1A1212"
            stroke="#0A0707"
            strokeWidth="2.2"
          />
          <path d="M -38 -38 C -44 -20, -42 -4, -35 10 C -33 -4, -34 -20, -34 -34 Z" fill="#1A1212" />
          <path d="M 38 -38 C 44 -20, 42 -4, 35 10 C 33 -4, 34 -20, 34 -34 Z" fill="#1A1212" />
          {/* 顶层高贵牡丹云髻 */}
          <ellipse cx="0" cy="-82" rx="28" ry="17" fill="#1C1313" stroke="#0C0808" strokeWidth="2.4" />
          {/* 中央高耸展翅鎏金凤钗 */}
          <path
            d="M -26 -86 Q -12 -118 0 -104 Q 12 -118 26 -86 Q 12 -78 0 -82 Q -12 -78 -26 -86 Z"
            fill="#F7D57E"
            stroke="#6E350C"
            strokeWidth="2"
          />
          <circle cx="0" cy="-90" r="6.5" fill="#D92424" stroke="#FFE599" strokeWidth="2" />
          {/* 双侧长鎏金步摇珠钗（随呼吸轻晃） */}
          <line x1="-46" y1="-88" x2="46" y2="-74" stroke="#F7D57E" strokeWidth="3.6" strokeLinecap="round" />
          <line x1="-44" y1="-74" x2="44" y2="-88" stroke="#F2C65C" strokeWidth="3.2" strokeLinecap="round" />
          <g transform={`translate(-46, -86) rotate(${(w * 3.8).toFixed(1)})`}>
            <line x1="0" y1="0" x2="-4" y2="34" stroke="#F4CE74" strokeWidth="2" />
            <circle cx="-2" cy="14" r="3.2" fill="#FFFDF5" />
            <circle cx="-4" cy="32" r="4.5" fill="#D92424" stroke="#FFE394" strokeWidth="1.2" />
          </g>
          <g transform={`translate(46, -86) rotate(${(-w * 3.8).toFixed(1)})`}>
            <line x1="0" y1="0" x2="4" y2="34" stroke="#F4CE74" strokeWidth="2" />
            <circle cx="2" cy="14" r="3.2" fill="#FFFDF5" />
            <circle cx="4" cy="32" r="4.5" fill="#D92424" stroke="#FFE394" strokeWidth="1.2" />
          </g>
          {/* 额前红宝石金花钿 */}
          <path d="M -34 -52 Q 0 -62 34 -52" fill="none" stroke="#F7D682" strokeWidth="3" />
          <circle cx="-18" cy="-56" r="3.4" fill="#FFFDF5" />
          <circle cx="0" cy="-58" r="4.5" fill="#D92424" stroke="#FFE599" strokeWidth="1.4" />
          <circle cx="18" cy="-56" r="3.4" fill="#FFFDF5" />
        </g>
      );

    case 'child_topknot': {
      /* 明代幼童专属「双丫总角束发 + 柔齐刘海」（五岁冷宫朱见深 / 六岁安乐堂朱祐樘专属，一眼认出孩童！） */
      const ribbon = hairRibbonColor || '#C93222';
      return (
        <g>
          {/* 两侧可爱小发包（总角） */}
          <circle cx="-34" cy="-64" r="14" fill="#1E1715" stroke="#0E0A09" strokeWidth="2.4" />
          <circle cx="34" cy="-64" r="14" fill="#1E1715" stroke="#0E0A09" strokeWidth="2.4" />
          {/* 束发彩绳与小飘带 */}
          <ellipse cx="-30" cy="-58" rx="9" ry="4" transform="rotate(-32 -30 -58)" fill={ribbon} stroke="#FFF0D4" strokeWidth="1.2" />
          <ellipse cx="30" cy="-58" rx="9" ry="4" transform="rotate(32 30 -58)" fill={ribbon} stroke="#FFF0D4" strokeWidth="1.2" />
          <path
            d={`M -38 -52 Q ${-46 + w * 2.5} -40 ${-42 + w * 4} -28`}
            fill="none"
            stroke={ribbon}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d={`M 38 -52 Q ${46 - w * 2.5} -40 ${42 - w * 4} -28`}
            fill="none"
            stroke={ribbon}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* 孩童圆润乌发与额前齐碎刘海 */}
          <path
            d="M -40 -40 C -42 -74, 42 -74, 40 -40 C 26 -50, 12 -46, 0 -49 C -12 -46, -26 -50, -40 -40 Z"
            fill="#1E1715"
            stroke="#0E0A09"
            strokeWidth="2.4"
          />
        </g>
      );
    }
  }
};

/**
 * 精致胡须绘本绘制（按身份区分青年无须 / 精悍短须 / 儒将长髯 / 猛将络腮）
 */
const IllustratedBeard: React.FC<{ beard: BeardType; isElderlySick?: boolean }> = ({
  beard,
  isElderlySick = false,
}) => {
  switch (beard) {
    case 'none':
      return null;
    case 'stubble':
      return (
        <path
          d="M -14 3 Q 0 -1 14 3 M -10 18 Q 0 22 10 18"
          stroke="#3A2F28"
          strokeWidth="2.6"
          fill="none"
          opacity="0.72"
          strokeLinecap="round"
        />
      );
    case 'short_mustache':
      return (
        <g>
          <path d="M -17 3 Q -6 -2 0 3 Q 6 -2 17 3" fill="none" stroke="#1E1815" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M -9 14 Q 0 29 9 14 Q 0 19 -9 14 Z" fill="#1E1815" />
        </g>
      );
    case 'long_three':
      return (
        <g>
          <path d="M -18 2 Q -7 -3 0 2 Q 7 -3 18 2" fill="none" stroke="#241F1C" strokeWidth="4" strokeLinecap="round" />
          <path d="M -14 14 Q -10 38 0 49 Q 10 38 14 14 Q 0 22 -14 14 Z" fill="#282320" stroke="#14100E" strokeWidth="1.8" />
          {isElderlySick && (
            <path d="M -4 20 L -2 38 M 4 20 L 3 37" stroke="#A6A099" strokeWidth="1.8" opacity="0.65" />
          )}
        </g>
      );
    case 'long_white':
      /* 高龄太师宋濂专属：儒雅雪白长髯 */
      return (
        <g>
          <path d="M -19 2 Q -7 -3 0 2 Q 7 -3 19 2" fill="none" stroke="#EAE4DA" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M -15 14 Q -11 40 0 54 Q 11 40 15 14 Q 0 23 -15 14 Z" fill="#EFEAE0" stroke="#8C8378" strokeWidth="1.8" />
          <path d="M -6 20 Q -4 34 -2 46 M 5 20 Q 4 34 2 46" fill="none" stroke="#B5ADA2" strokeWidth="1.4" opacity="0.75" />
        </g>
      );
    case 'full_warrior':
      return (
        <g>
          <path
            d="M -36 -4 C -38 24, -18 38, 0 42 C 18 38, 38 24, 36 -4 C 28 12, 16 18, 0 18 C -16 18, -28 12, -36 -4 Z"
            fill="#1D1714"
            stroke="#0F0C0A"
            strokeWidth="2"
          />
          <path d="M -18 2 Q -7 -3 0 2 Q 7 -3 18 2" fill="none" stroke="#120E0C" strokeWidth="4.4" strokeLinecap="round" />
        </g>
      );
  }
};

/**
 * 「明史闻」P2 全新国风绘本级公共人物引擎（完全向后兼容 Ep01 & StageFormation 280×360 坐标契约）
 */
export const PawnCharacter: React.FC<PawnCharacterProps> = ({
  charId,
  skinName,
  overrides,
  expressionOverride,
  customBadgeName,
  groupTag,
  showBadge = true,
  enterFrame = 0,
  isFocused = false,
  dimUnfocused = false,
  focusBlend,
  propRevealFrame,
  upgradeFlashFrame,
  grayOutAtFrame,
  scale = 1,
  blinkFrames,
  disableBlink = false,
  lookX = 0,
  lookY = 0,
  headTiltDeg = 0,
  nodFrames = [],
  isSpeaking = false,
  gesture = 'idle_alive',
  gestureStartFrame = 0,
  tallBoost = 1,
  auraGlow = 0,
  moveSegment,
  speechBubble,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { profile, appearance: baseAppearance } = resolveCharacterAppearance(charId, skinName, overrides);
  const appearance = expressionOverride ? { ...baseAppearance, expression: expressionOverride } : baseAppearance;
  const palette = THEME_PALETTE[appearance.faction];
  const displayName = customBadgeName ?? profile.name;
  const seed = charId.split('').reduce((a, c) => a + c.charCodeAt(0) * 7, 13);

  // 1. 物理弹簧入场动画（低阻尼弹性过冲 + Q 弹落地挤压回弹！）
  const localFrame = Math.max(0, frame - enterFrame);
  const dropSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 9.2, stiffness: 215, mass: 0.72 },
  });
  const opacity = frame < enterFrame ? 0 : Math.min(1, localFrame / 3.5);
  const translateY = interpolate(dropSpring, [0, 1], [-88, 0]);
  const squashX = interpolate(dropSpring, [0, 0.65, 1.0, 1.14], [0.89, 1.08, 1.0, 0.95], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const squashY = interpolate(dropSpring, [0, 0.65, 1.0, 1.14], [1.13, 0.92, 1.0, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 2. 步态跃步位移（趋前拜见/驰援）
  let walkOffsetX = 0;
  let walkHopY = 0;
  let walkLeanDeg = 0;
  let dustBurst = 0;
  if (moveSegment) {
    const { fromX, toX, startFrame, endFrame, hops = 3 } = moveSegment;
    const moveT = interpolate(frame, [startFrame, Math.max(startFrame + 1, endFrame)], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const smoothT = moveT * moveT * (3 - 2 * moveT);
    walkOffsetX = interpolate(smoothT, [0, 1], [0, toX - fromX]);
    if (frame >= startFrame && frame <= endFrame) {
      const hopWave = Math.abs(Math.sin(moveT * Math.PI * hops));
      walkHopY = -hopWave * 17;
      const dir = toX >= fromX ? 1 : -1;
      walkLeanDeg = dir * (4.0 + hopWave * 3.0);
      dustBurst = hopWave < 0.25 ? 1 - hopWave / 0.25 : 0;
    }
  }

  // 3. 战败/逝世灰暗下沉状态
  const isGrayedOut = grayOutAtFrame !== undefined && frame >= grayOutAtFrame;
  const graySinkY = isGrayedOut ? Math.min(8, ((frame - grayOutAtFrame) / 10) * 8) : 0;

  // 4. 活态呼吸、衣袂飘动、眨眼、眼神追踪与口型
  const aliveFactor = isGrayedOut ? 0.14 : 1;
  const breathCycle = (frame + (seed % 37)) * 0.088;
  const breathY = Math.sin(breathCycle) * 2.2 * aliveFactor;
  const windWave = Math.sin(frame * 0.12 + seed * 0.17);
  const cloakWave = Math.sin(frame * 0.14 + seed * 0.23) * 8.5 * aliveFactor;

  const blinkClosure =
    disableBlink || isGrayedOut ? 0 : computeBlinkClosure(frame, enterFrame, seed, blinkFrames);
  const nod = computeNodOffset(frame, nodFrames);
  const headRot = headTiltDeg + Math.sin(breathCycle * 0.65) * 1.1 * aliveFactor + nod.rot * (lookX < 0 ? -0.55 : 0.55);

  const talkOpen =
    isSpeaking && !isGrayedOut
      ? Math.max(0, 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.62 + seed) * Math.cos(frame * 0.29)))
      : 0;

  // 5. C1 连续逐帧焦点亮度与缩放（绝不用 CSS transition）
  const resolvedFocusBlend =
    focusBlend !== undefined ? focusBlend : isFocused ? 1 : dimUnfocused ? -1 : 0;

  const focusScale =
    resolvedFocusBlend >= 0
      ? interpolate(resolvedFocusBlend, [0, 1], [1, 1.075], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : interpolate(resolvedFocusBlend, [-1, 0], [0.96, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const focusBrightness =
    resolvedFocusBlend >= 0
      ? interpolate(resolvedFocusBlend, [0, 1], [1.01, 1.06], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : interpolate(resolvedFocusBlend, [-1, 0], [0.72, 1.01], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const focusSaturate =
    resolvedFocusBlend >= 0
      ? 1.0
      : interpolate(resolvedFocusBlend, [-1, 0], [0.82, 1.0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  // 6. 姿态弹簧与道具揭示（弹性回弹手感）
  const gestureT =
    gestureStartFrame > 0
      ? spring({
          frame: Math.max(0, frame - gestureStartFrame),
          fps,
          config: { damping: 9.2, stiffness: 205 },
        })
      : 1;

  const propReveal =
    propRevealFrame !== undefined
      ? spring({
          frame: Math.max(0, frame - propRevealFrame),
          fps,
          config: { damping: 8.8, stiffness: 235 },
        })
      : 1;

  const hasLeftProp = Boolean(
    appearance.leftProp &&
      appearance.leftProp !== 'none' &&
      (propRevealFrame === undefined || frame >= propRevealFrame)
  );

  // 躬身礼倾角（克制优雅，双靴稳稳接地）
  const isSolemnFolded =
    gesture === 'idle_alive' &&
    appearance.expression === 'sad_grief' &&
    !hasLeftProp &&
    appearance.rightProp !== 'spear';

  const bodyBowDeg =
    gesture === 'salute_fist'
      ? 4.2 * gestureT
      : isSolemnFolded
        ? 2.2
        : gesture === 'welcome_open'
          ? -2.2 * gestureT
          : 0;

  // 原地换装晋升金光冲击波
  const flashProgress =
    upgradeFlashFrame !== undefined && frame >= upgradeFlashFrame
      ? Math.min(1, (frame - upgradeFlashFrame) / 18)
      : 0;

  // 7. 对话气泡（低阻尼弹性弹出 + 轻盈微倾回弹）
  const bubbleList = !speechBubble ? [] : Array.isArray(speechBubble) ? speechBubble : [speechBubble];
  const activeBubble = bubbleList.find((b) => frame >= b.startFrame && frame <= b.endFrame);
  let bubbleOpacity = 0;
  let bubbleScale = 0.7;
  let bubbleTilt = 0;
  if (activeBubble) {
    const bIn = spring({
      frame: frame - activeBubble.startFrame,
      fps,
      config: { damping: 8.2, stiffness: 265, mass: 0.75 },
    });
    const bOut = interpolate(frame, [activeBubble.endFrame - 7, activeBubble.endFrame], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    bubbleOpacity = Math.min(Math.min(1, bIn * 1.4), bOut);
    bubbleScale = interpolate(bIn, [0, 1], [0.48, 1]);
    bubbleTilt = interpolate(bIn, [0, 1], [activeBubble.side === 'left' ? 7 : -7, 0]);
  }

  const bubbleBg =
    activeBubble?.tone === 'imperial'
      ? 'linear-gradient(135deg, #982117 0%, #63120B 100%)'
      : activeBubble?.tone === 'warm'
        ? 'linear-gradient(135deg, #FBF2DE 0%, #ECDCBC 100%)'
        : 'linear-gradient(135deg, rgba(36, 28, 22, 0.95) 0%, rgba(20, 15, 11, 0.96) 100%)';
  const bubbleColor = activeBubble?.tone === 'warm' ? '#2B1C11' : '#FFF8EA';
  const bubbleBorder = activeBubble?.tone === 'warm' ? '#9C7644' : '#F0C978';

  // 8. 派生国风绘本多级光影色系
  const robeMain = appearance.robePrimaryColor;
  const robeLight = shadeHex(robeMain, 1.24, 14);
  const robeDark = shadeHex(robeMain, 0.56, 0);
  const trimColor = appearance.robeAccentColor;
  const skinMain = appearance.skinTone ?? '#E0B48E';
  const skinLight = shadeHex(skinMain, 1.07, 8);
  const skinShade = shadeHex(skinMain, 0.85, 0);
  const cloakMain = appearance.cloakColor ?? shadeHex(robeMain, 0.85, 0);
  const cloakDark = shadeHex(cloakMain, 0.52, 0);
  const collarInner = appearance.costume === 'patched_monk' ? '#CFC4B0' : '#F3E8D2';
  const isArmor = appearance.costume === 'ming_armor';
  const isQingMagua = appearance.costume === 'qing_magua';
  const isDragonRobe = appearance.costume === 'dragon_robe';
  const isYellowDragon = appearance.costume === 'ming_emperor_yellow_dragon';
  const isFurMantleEmperor = appearance.costume === 'ming_emperor_fur_mantle';
  const isOfficialRoundCollar = appearance.costume === 'ming_official_roundcollar';
  const isRoundCollar = isYellowDragon || isFurMantleEmperor || isOfficialRoundCollar;
  const isDaoistRobe = appearance.costume === 'daoist_robe';
  const isPatchedMonk = appearance.costume === 'patched_monk';
  const isEmpressCeremonial = appearance.costume === 'empress_ceremonial_robe';
  const isFemale = appearance.costume === 'female_ruqun' || isEmpressCeremonial;
  const isMongolArmor =
    appearance.headgear === 'mongol_warlord_helmet' || appearance.headgear === 'jurchen_fur_hat';

  const gradSuffix = `${charId}-${skinName || 'def'}-${appearance.costume}`;
  const finalScale = scale * (appearance.baseScale ?? 1) * focusScale;
  const filterStyle = isGrayedOut
    ? 'grayscale(0.95) brightness(0.56)'
    : `brightness(${focusBrightness.toFixed(3)}) saturate(${focusSaturate.toFixed(3)})`;

  const subtleSwing = Math.sin(breathCycle) * 3.2 * aliveFactor;

  return (
    <div
      style={{
        position: 'relative',
        width: 280,
        height: 360,
        opacity,
        transform: `translate(${walkOffsetX.toFixed(2)}px, ${(translateY + walkHopY + graySinkY).toFixed(2)}px) scale(${(finalScale * squashX).toFixed(4)}, ${(finalScale * squashY).toFixed(4)})`,
        transformOrigin: '140px 340px',
        filter: filterStyle,
        userSelect: 'none',
      }}
    >
      {/* 角色古风对话气泡（精准指向人物脸侧，绝不遮挡铭牌与身体） */}
      {activeBubble && bubbleOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 84 + (activeBubble.topOffset ?? 0),
            ...(activeBubble.side === 'left'
              ? { right: 222 - (activeBubble.offsetX ?? 0) }
              : { left: 222 + (activeBubble.offsetX ?? 0) }),
            padding: '8px 20px',
            borderRadius: 14,
            background: bubbleBg,
            border: `2.4px solid ${bubbleBorder}`,
            boxShadow: '0 10px 24px rgba(0,0,0,0.46)',
            color: bubbleColor,
            fontFamily: FONT_FAMILIES.kaiti,
            fontSize: 23,
            fontWeight: 700,
            letterSpacing: '0.09em',
            whiteSpace: 'nowrap',
            opacity: bubbleOpacity,
            transform: `scale(${bubbleScale.toFixed(3)}) rotate(${bubbleTilt.toFixed(2)}deg)`,
            transformOrigin: activeBubble.side === 'left' ? 'right center' : 'left center',
            zIndex: 20,
          }}
        >
          {activeBubble.text}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              ...(activeBubble.side === 'left' ? { right: -9 } : { left: -9 }),
              width: 14,
              height: 14,
              background:
                activeBubble.tone === 'warm'
                  ? '#EFE1C4'
                  : activeBubble.tone === 'imperial'
                    ? '#7B1810'
                    : '#201712',
              borderRight: activeBubble.side === 'left' ? `2.4px solid ${bubbleBorder}` : 'none',
              borderTop: activeBubble.side === 'left' ? `2.4px solid ${bubbleBorder}` : 'none',
              borderLeft: activeBubble.side !== 'left' ? `2.4px solid ${bubbleBorder}` : 'none',
              borderBottom: activeBubble.side !== 'left' ? `2.4px solid ${bubbleBorder}` : 'none',
              transform: 'translateY(-50%) rotate(45deg)',
            }}
          />
        </div>
      )}

      {/* 群体派系悬浮签（Ep01 兼容） */}
      {groupTag && (
        <div
          style={{
            position: 'absolute',
            top: -54,
            right: -36,
            padding: '5px 18px',
            borderRadius: 999,
            background: 'linear-gradient(180deg, rgba(65,78,108,0.94), rgba(36,45,68,0.96))',
            border: '2px solid rgba(225,232,245,0.85)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
            color: '#F5F7FA',
            fontFamily: FONT_FAMILIES.sans,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 2,
            whiteSpace: 'nowrap',
            zIndex: 10,
          }}
        >
          {groupTag}
        </div>
      )}

      {/* 精致国风角色铭牌（紧贴冠冕正上方，干净利落绝无大圆球穿帮！） */}
      {showBadge && (
        <div
          style={{
            position: 'absolute',
            top: -12,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '6px 20px',
            borderRadius: 999,
            background: `linear-gradient(180deg, ${palette.plaqueBgStart}F2 0%, ${palette.plaqueBgEnd}F8 100%)`,
            border: `2px solid ${palette.plaqueBorder}`,
            boxShadow: '0 7px 18px rgba(0,0,0,0.48)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            whiteSpace: 'nowrap',
            zIndex: 9,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: palette.plaqueBorder,
              boxShadow: `0 0 8px ${palette.plaqueBorder}`,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              color: '#FFF9EC',
              fontFamily: FONT_FAMILIES.sans,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: '0.06em',
            }}
          >
            {displayName}
          </span>
        </div>
      )}

      {/* 英雄/名将金光气韵背光（严格居中于躯干背后） */}
      {auraGlow > 0.02 && !isGrayedOut && (
        <svg
          width="360"
          height="360"
          viewBox="-180 -180 360 360"
          style={{
            position: 'absolute',
            left: -40,
            top: 22,
            overflow: 'visible',
            opacity: auraGlow,
            pointerEvents: 'none',
          }}
        >
          <defs>
            <radialGradient id={`aura-${gradSuffix}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255, 224, 152, 0.52)" />
              <stop offset="52%" stopColor="rgba(232, 174, 88, 0.20)" />
              <stop offset="100%" stopColor="rgba(232, 174, 88, 0)" />
            </radialGradient>
          </defs>
          <ellipse cx="0" cy="0" rx="142" ry="158" fill={`url(#aura-${gradSuffix})`} />
          <circle
            cx="0"
            cy="0"
            r={118 + Math.sin(frame * 0.12) * 5}
            fill="none"
            stroke="rgba(250, 220, 148, 0.48)"
            strokeWidth="2.1"
            strokeDasharray="14 12"
            transform={`rotate(${(frame * 0.75).toFixed(1)})`}
          />
        </svg>
      )}

      {/* 原地晋升换装金光冲击波 */}
      {flashProgress > 0 && flashProgress < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 140,
            top: 200,
            width: 250,
            height: 250,
            borderRadius: '50%',
            transform: `translate(-50%, -50%) scale(${(0.4 + flashProgress * 1.45).toFixed(3)})`,
            border: `5px solid rgba(255, 220, 128, ${(1 - flashProgress).toFixed(3)})`,
            background: `radial-gradient(circle, rgba(255,228,148,${(0.62 * (1 - flashProgress)).toFixed(3)}) 0%, transparent 70%)`,
            pointerEvents: 'none',
            zIndex: 12,
          }}
        />
      )}

      {/* ==================== P2 国风绘本级主体立绘 SVG（(0,0) 精准锚定脚底 (actor.x, actor.y)） ==================== */}
      <svg
        width="280"
        height="360"
        viewBox="-140 -340 280 360"
        style={{ display: 'block', overflow: 'visible' }}
      >
        <defs>
          <linearGradient id={`robe-${gradSuffix}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={robeLight} />
            <stop offset="56%" stopColor={robeMain} />
            <stop offset="100%" stopColor={robeDark} />
          </linearGradient>
          <linearGradient id={`skin-${gradSuffix}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={skinLight} />
            <stop offset="68%" stopColor={skinMain} />
            <stop offset="100%" stopColor={skinShade} />
          </linearGradient>
          <linearGradient id={`cloak-${gradSuffix}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={cloakMain} />
            <stop offset="100%" stopColor={cloakDark} />
          </linearGradient>
        </defs>

        {/* 落步微尘波纹 */}
        {dustBurst > 0.05 && (
          <ellipse
            cx="0"
            cy="4"
            rx={64 + (1 - dustBurst) * 26}
            ry={14 + (1 - dustBurst) * 6}
            fill="none"
            stroke="#E5CCA0"
            strokeWidth="2.4"
            opacity={dustBurst * 0.6}
          />
        )}

        {/* 1. 柔和真实双层水墨接地影（告别廉价塑料大饼底座！） */}
        <ellipse
          cx="0"
          cy={4 - walkHopY * 0.72}
          rx={Math.max(46, 68 + walkHopY * 0.5)}
          ry={Math.max(10, 16 + walkHopY * 0.16)}
          fill="rgba(16, 10, 6, 0.44)"
        />
        <ellipse
          cx="0"
          cy={3 - walkHopY * 0.72}
          rx={Math.max(32, 48 + walkHopY * 0.35)}
          ry={Math.max(7, 10 + walkHopY * 0.1)}
          fill="rgba(12, 7, 4, 0.48)"
        />

        {/* 统一比例缩放组（scale 0.88 保证人物头顶在 -304px 以内，与铭牌和顶部 UI 零碰撞！） */}
        <g transform={`scale(0.88) translate(0, ${breathY.toFixed(2)}) scale(1, ${tallBoost.toFixed(3)}) rotate(${(walkLeanDeg + bodyBowDeg).toFixed(2)} 0 -36)`}>
          {/* 2. 武将/帝王飘逸身后大氅 & 皇后/女性垂发飘逸披帛 */}
          {appearance.hasCloak && (
            <path
              d={`M -52 -215 C -96 ${-150 + cloakWave * 0.4}, -114 ${-74 + cloakWave * 0.7}, -104 ${-6 + cloakWave * 0.5} Q -48 12 0 4 Q 52 12 106 ${-8 - cloakWave * 0.4} C 112 ${-76 - cloakWave * 0.5}, 94 ${-152 - cloakWave * 0.3}, 52 -215 Z`}
              fill={`url(#cloak-${gradSuffix})`}
              stroke="#1E0B07"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          )}
          {isFemale && (
            <g>
              {/* 颈后柔美长发垂影，衬托女性清瘦肩线 */}
              <path
                d="M -32 -236 C -42 -218, -42 -194, -30 -184 L 30 -184 C 42 -194, 42 -218, 32 -236 Z"
                fill="#1D1513"
                opacity="0.9"
              />
              {/* 盛装皇后专属：飘逸鎏金朱红宫廷披帛（随风曼舞，一眼区分所有男角！） */}
              {isEmpressCeremonial && (
                <g opacity="0.94">
                  <path
                    d={`M -44 -205 C -88 ${-200 + cloakWave * 0.6}, -116 ${-146 + cloakWave}, -94 ${-62 + cloakWave * 0.7} C -82 ${-28 + cloakWave * 0.5}, -98 ${-8 + cloakWave * 0.6}, -112 ${-2 + cloakWave * 0.5}`}
                    fill="none"
                    stroke="#D93524"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M -44 -205 C -88 ${-200 + cloakWave * 0.6}, -116 ${-146 + cloakWave}, -94 ${-62 + cloakWave * 0.7} C -82 ${-28 + cloakWave * 0.5}, -98 ${-8 + cloakWave * 0.6}, -112 ${-2 + cloakWave * 0.5}`}
                    fill="none"
                    stroke="#F7D684"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M 44 -205 C 88 ${-200 - cloakWave * 0.6}, 116 ${-146 - cloakWave}, 94 ${-62 - cloakWave * 0.7} C 82 ${-28 - cloakWave * 0.5}, 98 ${-8 - cloakWave * 0.6}, 112 ${-2 - cloakWave * 0.5}`}
                    fill="none"
                    stroke="#C22B1C"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M 44 -205 C 88 ${-200 - cloakWave * 0.6}, 116 ${-146 - cloakWave}, 94 ${-62 - cloakWave * 0.7} C 82 ${-28 - cloakWave * 0.5}, 98 ${-8 - cloakWave * 0.6}, 112 ${-2 - cloakWave * 0.5}`}
                    fill="none"
                    stroke="#F7D684"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>
          )}

          {/* 3. 沙场红缨长枪（仅沙场武将皮肤持有，垂直稳立身侧后方） */}
          {appearance.rightProp === 'spear' && (
            <g transform="translate(-82, -296) rotate(-7)">
              <rect x="-3.5" y="34" width="7" height="275" rx="3.5" fill="#593A21" stroke="#26170B" strokeWidth="1.8" />
              {/* 飘扬红缨 */}
              <path
                d={`M -11 38 Q 0 24 11 38 Q 8 56 0 50 Q -8 56 -11 38 Z`}
                fill="#CC261A"
                stroke="#590E08"
                strokeWidth="1.6"
              />
              {/* 寒光钢枪头 */}
              <polygon points="0,-16 -9,34 9,34" fill="#E3EAEF" stroke="#4D5C66" strokeWidth="2" strokeLinejoin="round" />
              <line x1="0" y1="-12" x2="0" y2="32" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.7" />
            </g>
          )}

          {/* 3B. 出鞘明代寒光长剑（战将/靖难披甲皮肤持有，利落斜举身侧绝不额外增手） */}
          {appearance.rightProp === 'iron_sword' && (
            <g transform="translate(-82, -162) rotate(-22)">
              {/* 寒光双刃剑身 */}
              <polygon
                points="0,-128 -7,-100 -6,6 6,6 7,-100"
                fill="#E6EEF5"
                stroke="#364654"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <line x1="0" y1="-118" x2="0" y2="4" stroke="#FFFFFF" strokeWidth="2" opacity="0.82" />
              {/* 鎏金如意护手与红穗剑柄 */}
              <path d="M -18 6 Q 0 -3 18 6 L 13 13 Q 0 8 -13 13 Z" fill="#E6BE68" stroke="#361E0A" strokeWidth="2" />
              <rect x="-4.5" y="12" width="9" height="28" rx="3" fill="#6E1E16" stroke="#24120C" strokeWidth="2" />
              <circle cx="0" cy="43" r="6" fill="#F2CC74" stroke="#361E0A" strokeWidth="1.8" />
            </g>
          )}

          {/* 3C. 建州女真/塞外弧形弯刀（董山专属，宽弧刀背一目了然！） */}
          {appearance.rightProp === 'curved_saber' && (
            <g transform="translate(-86, -158) rotate(-26)">
              <path
                d="M -4 8 C -10 -34, -18 -78, 12 -128 C 20 -110, 12 -74, 8 -30 L 6 8 Z"
                fill="#D8E2EA"
                stroke="#2E3B46"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path d="M 0 -4 C -5 -40, -10 -78, 9 -118" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.78" />
              <path d="M -15 8 Q 0 1 15 8 L 12 14 L -12 14 Z" fill="#C9A254" stroke="#2B1A0A" strokeWidth="2" />
              <rect x="-4.5" y="13" width="9" height="26" rx="3" fill="#4A2E1A" stroke="#1E1109" strokeWidth="2" />
              <circle cx="0" cy="42" r="5.5" fill="#D9B15E" stroke="#2B1A0A" strokeWidth="1.8" />
            </g>
          )}

          {/* 4. 靴履下摆接地层 */}
          <path d="M -38 -16 L -44 2 Q -24 8 -10 2 L -14 -16 Z" fill="#231B16" stroke="#120C09" strokeWidth="2.4" />
          <path d="M 14 -16 L 10 2 Q 24 8 44 2 L 38 -16 Z" fill="#231B16" stroke="#120C09" strokeWidth="2.4" />

          {/* 5. 侧佩长剑剑鞘（自然斜垂身侧腰后，绝不贴在肚皮中央！） */}
          {appearance.waistSword && (
            <g transform="translate(-54, -98) rotate(22)">
              <rect x="-5" y="0" width="10" height="86" rx="4" fill="#2D241E" stroke="#140E0A" strokeWidth="2.4" />
              <rect x="-6" y="18" width="12" height="6" fill="#DFB664" />
              <rect x="-6" y="74" width="12" height="8" rx="2" fill="#DFB664" />
              <path d="M -14 0 Q 0 -6 14 0 L 10 5 L -10 5 Z" fill="#E6BE6A" stroke="#24160A" strokeWidth="2" />
              <rect x="-4" y="-26" width="8" height="24" rx="2" fill="#6E2218" stroke="#1E120C" strokeWidth="2" />
              <circle cx="0" cy="-28" r="5" fill="#F0CC7A" stroke="#24160A" strokeWidth="1.8" />
            </g>
          )}

          {/* 6. 核心多层次国风衣袍躯干（按 CostumeType 差异化定制明甲/团龙袍/朝服补子/清代马褂/袄裙/补丁僧衣） */}
          <g>
            {/* 袍摆主体轮廓（女性收窄溜肩 + 束腰舒展大摆马面裙轮廓） */}
            <path
              d={
                isFemale
                  ? 'M -40 -212 C -46 -170, -48 -136, -54 -106 C -68 -74, -84 -40, -84 -10 Q 0 6 84 -10 C 84 -40, 68 -74, 54 -106 C 48 -136, 46 -170, 40 -212 Q 0 -224 -40 -212 Z'
                  : 'M -54 -216 C -68 -160, -76 -84, -74 -14 Q 0 2 74 -14 C 76 -84, 68 -160, 54 -216 Q 0 -232 -54 -216 Z'
              }
              fill={`url(#robe-${gradSuffix})`}
              stroke="#1E140E"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* 明制女性两截式「交领上袄 + 撞色褶皱马面裙」（仅 female_ruqun，色彩层次对比拉满！） */}
            {appearance.costume === 'female_ruqun' && (
              <g>
                <path
                  d="M -54 -106 C -68 -74, -84 -40, -84 -10 Q 0 6 84 -10 C 84 -40, 68 -74, 54 -106 Q 0 -96 -54 -106 Z"
                  fill={appearance.skirtColor ?? shadeHex(robeMain, 0.72, 0)}
                  stroke="#1E140E"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                {/* 精致马面裙竖向褶纹与裙门滚边 */}
                <path d="M -24 -101 L -30 -6 M 24 -101 L 30 -6" stroke={trimColor} strokeWidth="2.2" opacity="0.72" />
                <path d="M -44 -96 L -60 -10 M 44 -96 L 60 -10" stroke="rgba(16, 10, 6, 0.28)" strokeWidth="2" />
                <path d="M -82 -22 Q 0 -8 82 -22 L 84 -10 Q 0 6 -84 -10 Z" fill={trimColor} opacity="0.88" />
              </g>
            )}
            {/* 右侧暗部立体光影 */}
            <path
              d={
                isFemale
                  ? 'M 18 -216 C 32 -164, 46 -86, 48 -10 L 84 -10 C 84 -40, 68 -74, 54 -106 C 48 -136, 46 -170, 40 -212 Z'
                  : 'M 18 -220 C 36 -160, 44 -86, 42 -11 L 74 -14 C 76 -84, 68 -160, 54 -216 Z'
              }
              fill="rgba(16, 8, 4, 0.18)"
            />

            {/* 清代对襟马褂长袍（清代史家赵翼专属：深蓝马褂 + 一字盘扣 + 浅青长袍下摆） */}
            {isQingMagua ? (
              <g>
                {/* 下方露出浅青灰绸长袍下摆 */}
                <path
                  d="M -71 -82 L -74 -14 Q 0 2 74 -14 L 71 -82 Q 0 -74 -71 -82 Z"
                  fill="#445C73"
                  stroke="#1A2633"
                  strokeWidth="2.6"
                />
                {/* 上身深黛对襟马褂底边 */}
                <path
                  d="M -68 -86 Q 0 -78 68 -86 L 69 -78 Q 0 -70 -69 -78 Z"
                  fill={trimColor}
                  opacity="0.82"
                />
                {/* 立领与中央对襟直线 */}
                <path d="M -22 -220 Q 0 -206 22 -220" fill="none" stroke="#E8DEC8" strokeWidth="7" strokeLinecap="round" />
                <line x1="0" y1="-210" x2="0" y2="-82" stroke="#101822" strokeWidth="3" />
                {/* 五对精致清代一字盘扣 */}
                {[-192, -168, -144, -120, -98].map((py) => (
                  <g key={py}>
                    <line x1="-15" y1={py} x2="15" y2={py} stroke={trimColor} strokeWidth="2.6" strokeLinecap="round" />
                    <circle cx="0" cy={py} r="3.4" fill="#F0D28C" stroke="#2E2012" strokeWidth="1.2" />
                  </g>
                ))}
              </g>
            ) : (
              <>
                {/* 传统明代/元代交领右衽 vs 正统明代盘领（圆领）区分！ */}
                {!isPatchedMonk && (
                  <path
                    d="M -73 -24 Q 0 -10 73 -24 L 74 -14 Q 0 2 -74 -14 Z"
                    fill={trimColor}
                    opacity="0.88"
                  />
                )}
                {isRoundCollar ? (
                  /* 明代正统盘领/圆领（白玉中单弧领 + 外缘滚边 + 右侧盘扣系纽，彻底区隔 V 领！） */
                  <g>
                    <path
                      d="M -27 -220 Q 0 -184 27 -220"
                      fill="none"
                      stroke="#F6F0E4"
                      strokeWidth="12.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M -29 -218 Q 0 -180 29 -218"
                      fill="none"
                      stroke={isYellowDragon ? '#B82518' : trimColor}
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                    {/* 右肩侧明代盘领纽扣暗线 */}
                    <path d="M 22 -208 Q 36 -196 42 -176" fill="none" stroke="#1E140E" strokeWidth="2.2" opacity="0.58" />
                    <circle cx="33" cy="-196" r="3.4" fill={trimColor} stroke="#24160E" strokeWidth="1.2" />
                  </g>
                ) : (
                  <>
                    {/* 交领右衽内领 + 外缘 */}
                    <path
                      d="M -28 -222 L 10 -164 L 28 -222"
                      fill="none"
                      stroke={collarInner}
                      strokeWidth="11.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M -26 -222 L 8 -166 L 26 -222"
                      fill="none"
                      stroke={appearance.headgear === 'taoist_jin' ? '#122229' : trimColor}
                      strokeWidth="4.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 8 -166 C 24 -144, 34 -120, 36 -96"
                      fill="none"
                      stroke="#1E140E"
                      strokeWidth="2.4"
                      opacity="0.65"
                    />
                  </>
                )}
              </>
            )}

            {/* 补丁僧袍细节（Ep01 开局一个碗） */}
            {isPatchedMonk && (
              <g>
                <rect x="-46" y="-82" width="26" height="22" rx="3" fill="#786D5F" stroke="#362E26" strokeWidth="1.8" strokeDasharray="4 2" />
                <rect x="20" y="-128" width="22" height="19" rx="3" fill="#473F36" stroke="#26201A" strokeWidth="1.8" strokeDasharray="4 2" />
              </g>
            )}

            {/* 明甲/北元战甲细节（云肩 + 护心镜 + 战裙甲片） */}
            {isArmor && (
              <g>
                <path
                  d="M -60 -208 Q -32 -184 0 -192 Q 32 -184 60 -208 Q 48 -226 0 -228 Q -48 -226 -60 -208 Z"
                  fill={isMongolArmor ? '#5C4939' : shadeHex(robeMain, 1.15, 8)}
                  stroke="#2B180B"
                  strokeWidth="2.8"
                />
                <path d="M -42 -152 Q 0 -144 42 -152" stroke={trimColor} strokeWidth="2.8" opacity="0.84" fill="none" />
                <path d="M -44 -132 Q 0 -124 44 -132" stroke={trimColor} strokeWidth="2.4" opacity="0.72" fill="none" />
                <circle cx="0" cy="-164" r="14" fill="#D9AC54" stroke="#361E0C" strokeWidth="2.6" />
                <circle cx="0" cy="-164" r="7.5" fill="#F5D98E" opacity="0.88" />
                <path
                  d="M -48 -92 L -56 -28 Q 0 -16 56 -28 L 48 -92 Z"
                  fill="rgba(26, 14, 10, 0.24)"
                  stroke={trimColor}
                  strokeWidth="2"
                />
                <line x1="0" y1="-92" x2="0" y2="-22" stroke={trimColor} strokeWidth="2.2" opacity="0.7" />
              </g>
            )}

            {/* 帝王团龙袍胸前金团龙纹 + 海水江崖纹 */}
            {isDragonRobe && (
              <g>
                <circle cx="0" cy="-148" r="22" fill="rgba(244, 204, 104, 0.22)" stroke="#F4CE74" strokeWidth="2.6" />
                <path
                  d="M -11 -148 C -11 -160, 11 -160, 11 -148 C 11 -136, -6 -136, -2 -146"
                  fill="none"
                  stroke="#FFE294"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx="4" cy="-152" r="2.2" fill="#FFF8DD" />
                {/* 袍脚海水江崖波纹 */}
                <path
                  d="M -68 -36 Q -48 -46 -28 -36 T 12 -36 T 52 -36 T 70 -36"
                  fill="none"
                  stroke="#F4CE74"
                  strokeWidth="2.4"
                  opacity="0.85"
                />
              </g>
            )}

            {/* 方士妖道专属玄青八卦鹤氅道袍纹样（李孜省/李子龙专属，一眼区分朝臣与太监！） */}
            {isDaoistRobe && (
              <g>
                <circle cx="0" cy="-146" r="20" fill="rgba(16, 32, 36, 0.72)" stroke="#DCEAE4" strokeWidth="2.4" />
                {/* 太极阴阳鱼 */}
                <path d="M 0 -166 A 20 20 0 0 1 0 -126 A 10 10 0 0 1 0 -146 A 10 10 0 0 0 0 -166 Z" fill="#EDF5F2" opacity="0.88" />
                <circle cx="0" cy="-156" r="3" fill="#183238" />
                <circle cx="0" cy="-136" r="3" fill="#EDF5F2" />
                {/* 下摆云鹤暗纹 */}
                <path d="M -56 -42 Q -36 -56 -16 -42 M 16 -42 Q 36 -56 56 -42" fill="none" stroke="#B6D4CC" strokeWidth="2.2" opacity="0.65" />
              </g>
            )}

            {/* 明代正统帝王「明黄/赤金盘领四团龙衮服」（胸前大团龙 + 双肩日/月团龙肩章 + 彩织海水江崖，一眼认出成化天子！） */}
            {isYellowDragon && (
              <g>
                {/* 双肩金色小团龙肩章 */}
                <circle cx="-41" cy="-190" r="13.5" fill="rgba(184, 36, 24, 0.25)" stroke="#FFF2B8" strokeWidth="2.2" />
                <path d="M -46 -190 C -46 -197, -36 -197, -36 -190 C -36 -184, -44 -184, -42 -189" fill="none" stroke="#FFF4C2" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="41" cy="-190" r="13.5" fill="rgba(184, 36, 24, 0.25)" stroke="#FFF2B8" strokeWidth="2.2" />
                <path d="M 36 -190 C 36 -197, 46 -197, 46 -190 C 46 -184, 38 -184, 40 -189" fill="none" stroke="#FFF4C2" strokeWidth="2.2" strokeLinecap="round" />
                {/* 胸前巨幅五爪金盘龙圆章（朱红金边高对比底托！） */}
                <circle cx="0" cy="-144" r="27" fill="rgba(156, 28, 18, 0.78)" stroke="#FFF0A8" strokeWidth="3" />
                <circle cx="0" cy="-144" r="21" fill="none" stroke="#F5CA5C" strokeWidth="1.4" strokeDasharray="5 3" />
                <path
                  d="M -13 -144 C -13 -160, 13 -160, 13 -144 C 13 -129, -8 -129, -3 -142 C 1 -148, 7 -146, 5 -140"
                  fill="none"
                  stroke="#FFE694"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <circle cx="5" cy="-150" r="2.6" fill="#FFFFFF" />
                {/* 袍摆彩织海水江崖纹（石青+朱红+亮金三色宫廷滚边） */}
                <path d="M -70 -44 Q -46 -56 -22 -44 T 26 -44 T 70 -44 L 72 -26 Q 0 -14 -72 -26 Z" fill="#1F566E" opacity="0.82" />
                <path d="M -69 -40 Q -48 -50 -28 -40 T 12 -40 T 52 -40 T 70 -40" fill="none" stroke="#FFE494" strokeWidth="2.6" />
                <path d="M -68 -31 Q -46 -40 -24 -31 T 20 -31 T 68 -31" fill="none" stroke="#D93626" strokeWidth="2.4" />
              </g>
            )}

            {/* 明英宗沧桑「深绛龙袍 + 厚实玄黑貂毛滚边披肩」（在 1A/2C 与明黄朱见深、红袍蓝补于谦彻底割裂！） */}
            {isFurMantleEmperor && (
              <g>
                {/* 胸前暗金盘龙纹 */}
                <circle cx="0" cy="-142" r="21" fill="rgba(224, 182, 92, 0.16)" stroke="#DFB664" strokeWidth="2.4" />
                <path d="M -10 -142 C -10 -153, 10 -153, 10 -142 C 10 -132, -6 -132, -2 -140" fill="none" stroke="#EBC46E" strokeWidth="3" strokeLinecap="round" />
                {/* 宽厚玄黑貂毛御寒披肩（环绕双肩，一眼辨识历经北狩风雪的明英宗！） */}
                <path
                  d="M -62 -208 Q -34 -172 0 -178 Q 34 -172 62 -208 Q 52 -228 0 -230 Q -52 -228 -62 -208 Z"
                  fill="#241C1A"
                  stroke="#0F0B0A"
                  strokeWidth="3"
                />
                <path d="M -52 -198 Q -28 -182 0 -188 Q 28 -182 52 -198" fill="none" stroke="#5E4D44" strokeWidth="2.6" strokeDasharray="6 4" />
                {/* 鎏金双龙搭扣 */}
                <rect x="-14" y="-190" width="28" height="10" rx="4" fill="#DFB664" stroke="#361E0A" strokeWidth="1.8" />
                <path d="M -68 -34 Q -46 -44 -24 -34 T 20 -34 T 68 -34" fill="none" stroke="#C9A258" strokeWidth="2.2" opacity="0.72" />
              </g>
            )}

            {/* 明代正统文官「盘领大袖补服」（超大撞色刺绣方补 + 仙鹤/獬豸/锦鸡纹 + 素白宽袖边，一眼认出明代大臣！） */}
            {isOfficialRoundCollar && (
              <g>
                {/* 超大撞色绣片方补（明代文官身份核心标志！） */}
                <g transform="translate(0, -144)">
                  <rect
                    x="-33"
                    y="-27"
                    width="66"
                    height="54"
                    rx="4"
                    fill={appearance.buziBgColor ?? '#173A63'}
                    stroke="#F4CE74"
                    strokeWidth="3.2"
                  />
                  <rect x="-27" y="-21" width="54" height="42" rx="2" fill="none" stroke="rgba(255, 234, 182, 0.72)" strokeWidth="1.4" />
                  {/* 补子祥云底纹 */}
                  <path d="M -22 14 Q -11 8 0 14 Q 11 8 22 14" fill="none" stroke="#EBC46E" strokeWidth="1.8" opacity="0.82" />
                  {appearance.buziMotif === 'xiezhi' ? (
                    /* 御史专属独角獬豸神兽简笔金绣 */
                    <g>
                      <path d="M -14 4 Q -6 -10 6 -8 Q 16 -6 14 6 L 4 8 L -8 8 Z" fill="#E8EEF5" stroke="#F4CE74" strokeWidth="1.4" />
                      <line x1="8" y1="-10" x2="15" y2="-18" stroke="#FFE69E" strokeWidth="2.4" strokeLinecap="round" />
                    </g>
                  ) : appearance.buziMotif === 'peacock' ? (
                    /* 巡抚锦鸡/孔雀展尾金绣 */
                    <g>
                      <path d="M -18 4 Q 0 -16 18 4 Q 0 -2 -18 4 Z" fill="#F2CA68" />
                      <circle cx="-10" cy="-4" r="2.2" fill="#4DD2B8" />
                      <circle cx="0" cy="-10" r="2.4" fill="#4DD2B8" />
                      <circle cx="10" cy="-4" r="2.2" fill="#4DD2B8" />
                    </g>
                  ) : (
                    /* 一品文官展翅白金仙鹤（于谦/商辂/万安） */
                    <g>
                      <path d="M -21 -4 Q -8 -16 0 -4 Q 8 -16 21 -4 Q 9 2 0 -1 Q -9 2 -21 -4 Z" fill="#FFF8E8" stroke="#E8BC5E" strokeWidth="1.2" />
                      <circle cx="0" cy="-11" r="3.4" fill="#FFFDF6" />
                      <circle cx="0" cy="-12.5" r="1.4" fill="#D9261C" />
                    </g>
                  )}
                </g>
                {/* 袍下摆暗纹褶皱与素白中单衬边 */}
                <path d="M -73 -22 Q 0 -8 73 -22" fill="none" stroke="#F3EBD8" strokeWidth="3.5" opacity="0.72" />
              </g>
            )}

            {/* 丞相李善长/太师宋濂专属胸前明代文官「补子」绣片（旧剧集兼容，新盘领补服不再重复叠加！） */}
            {appearance.headgear === 'minister_wusha' && !isOfficialRoundCollar && (
              <g transform="translate(0, -148)">
                <rect x="-24" y="-20" width="48" height="38" rx="3" fill="#8C1E16" stroke="#E8C26E" strokeWidth="2.4" />
                <path d="M -14 4 Q 0 -12 14 4 M -10 -4 Q 0 -14 10 -4" fill="none" stroke="#F6DC9E" strokeWidth="2" strokeLinecap="round" />
                <circle cx="0" cy="-10" r="3" fill="#FFF0C2" />
              </g>
            )}

            {/* 大明开国皇后正统盛装「深石青翟衣云肩 + 朱红金绣霞帔 + 胸前金凤团纹 + 翟纹裙摆」（马皇后专属！） */}
            {isEmpressCeremonial && (
              <g>
                {/* 华丽朱红鎏金如意云肩（与深石青翟衣强烈撞色！） */}
                <path
                  d="M -50 -204 Q -24 -178 0 -187 Q 24 -178 50 -204 Q 40 -222 0 -224 Q -40 -222 -50 -204 Z"
                  fill="#9E1E16"
                  stroke="#F7D57E"
                  strokeWidth="2.8"
                />
                {/* 裙摆璀璨金织翟凤星点纹样 */}
                {[-48, -24, 24, 48].map((dx, i) => (
                  <g key={dx} transform={`translate(${dx}, ${-46 - (i % 2) * 18})`} opacity="0.88">
                    <path d="M -8 0 Q 0 -9 8 0 Q 0 5 -8 0 Z" fill="#F5D178" />
                    <circle cx="0" cy="-2" r="2.2" fill="#FFF7DF" />
                  </g>
                ))}
                {/* 袍脚金绣江崖锦边 */}
                <path d="M -82 -24 Q 0 -10 82 -24 L 84 -10 Q 0 6 -84 -10 Z" fill="#F2CA6C" opacity="0.92" />
                <path d="M -80 -28 Q 0 -14 80 -28" fill="none" stroke="#B8251A" strokeWidth="3.2" />
                {/* 明制礼服标志性双垂大红金绣霞帔 + 金玉霞帔坠 */}
                <path
                  d="M -21 -202 L -13 -50 L 0 -28 L 13 -50 L 21 -202"
                  fill="none"
                  stroke="#F7D682"
                  strokeWidth="4.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M -18 -200 L -11 -52 L 0 -32 L 11 -52 L 18 -200 Z"
                  fill="#B52218"
                  stroke="#FFE6A3"
                  strokeWidth="1.6"
                />
                {/* 胸前鎏金凤纹圆章 */}
                <circle cx="0" cy="-148" r="21" fill="rgba(26, 70, 102, 0.85)" stroke="#F7D682" strokeWidth="2.6" />
                <path
                  d="M -12 -146 Q -5 -161 0 -150 Q 5 -161 12 -146 Q 5 -137 0 -142 Q -5 -137 -12 -146 Z"
                  fill="#FFE699"
                />
                {/* 霞帔底部垂金坠 */}
                <circle cx="0" cy="-26" r="6.2" fill="#F7D682" stroke="#6E3B0C" strokeWidth="1.8" />
                <line x1="0" y1="-20" x2="0" y2="-8" stroke="#F7D682" strokeWidth="2.6" />
              </g>
            )}

            {/* 非甲胄素袍柔和纵褶 */}
            {!isArmor && !isQingMagua && (
              <g opacity="0.32" stroke="#18100A" strokeWidth="2.2" fill="none" strokeLinecap="round">
                <path d="M -28 -86 Q -32 -52 -36 -22" />
                <path d="M 14 -84 Q 18 -50 22 -20" />
                <path d="M -4 -82 L -6 -20" />
              </g>
            )}

            {/* 腰带 + 玉带扣（明代正统盘领官服/黄龙袍采用标志性宽阔「白玉銙革带」，一眼区分普通束带！） */}
            {!isQingMagua && (
              <g>
                {isOfficialRoundCollar || isYellowDragon ? (
                  <g>
                    <path
                      d="M -68 -106 Q 0 -89 68 -106 L 70 -87 Q 0 -70 -70 -87 Z"
                      fill={isYellowDragon ? '#9E1E16' : '#2E1B12'}
                      stroke={trimColor}
                      strokeWidth="2.6"
                    />
                    {[-44, -22, 0, 22, 44].map((bx) => (
                      <rect
                        key={bx}
                        x={bx - 7.5}
                        y={-99 + Math.abs(bx) * 0.08}
                        width="15"
                        height="12"
                        rx="2.5"
                        fill="#F5EFE2"
                        stroke="#B8924C"
                        strokeWidth="1.6"
                      />
                    ))}
                  </g>
                ) : (
                  <>
                    <path
                      d="M -60 -106 Q 0 -94 60 -106 L 62 -90 Q 0 -78 -62 -90 Z"
                      fill={isPatchedMonk ? '#4D3D2E' : '#2D1C14'}
                      stroke="#1A110A"
                      strokeWidth="2.6"
                    />
                    <rect x="-12" y="-104" width="24" height="16" rx="4" fill={trimColor} stroke="#2B180B" strokeWidth="2.2" />
                  </>
                )}
                {!isPatchedMonk && (
                  <g transform={`translate(-22, -88) rotate(${(windWave * 3.2 * aliveFactor).toFixed(2)})`}>
                    <path d="M 0 0 L -4 44 L 6 50 L 10 0 Z" fill={shadeHex(robeMain, 1.1, 10)} stroke="#1F140C" strokeWidth="2" />
                    <circle cx="2" cy="23" r="6.8" fill="#4E9478" stroke="#1E382C" strokeWidth="2" />
                    <circle cx="2" cy="23" r="2.4" fill="#D4F0E2" />
                  </g>
                )}
              </g>
            )}
          </g>

          {/* 7. 自然两段式弯曲双臂与古风广袖（彻底根除 45° 稻草人木偶臂！） */}
          {gesture === 'salute_fist' ? (
            /* 抱拳深揖礼：双广袖合拢胸前 */
            <g transform={`translate(0, ${interpolate(gestureT, [0, 1], [14, 0]).toFixed(1)})`}>
              <path
                d="M -52 -206 C -76 -174, -62 -136, -16 -138 L -10 -162 C -38 -164, -46 -178, -40 -196 Z"
                fill={robeMain}
                stroke="#1E140E"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path
                d="M 52 -206 C 76 -174, 62 -136, 16 -138 L 10 -162 C 38 -164, 46 -178, 40 -196 Z"
                fill={robeDark}
                stroke="#1E140E"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <circle cx="-6" cy="-150" r="10.5" fill={skinMain} stroke="#24160E" strokeWidth="2.6" />
              <path
                d="M 0 -162 C 16 -160, 18 -142, 4 -139 C -6 -138, -8 -156, 0 -162 Z"
                fill={skinLight}
                stroke="#24160E"
                strokeWidth="2.6"
              />
            </g>
          ) : isSolemnFolded ? (
            /* 病容/哀悼素袍：双袖沉郁微敛于腹前 */
            <g>
              <path
                d="M -52 -208 C -72 -170, -68 -132, -26 -118 L -18 -144 C -42 -152, -46 -174, -40 -196 Z"
                fill={robeMain}
                stroke="#1E140E"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M 52 -208 C 72 -170, 68 -132, 26 -118 L 18 -144 C 42 -152, 46 -174, 40 -196 Z"
                fill={robeDark}
                stroke="#1E140E"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <ellipse cx="-16" cy="-130" rx="10.5" ry="8.5" fill={skinMain} stroke="#24160E" strokeWidth="2.4" />
              <ellipse cx="14" cy="-130" rx="10.5" ry="8.5" fill={skinShade} stroke="#24160E" strokeWidth="2.4" />
            </g>
          ) : gesture === 'heroic_pose' ? (
            /* 豪情立志 / 大将持印威严立姿 */
            <g>
              <path
                d="M -52 -208 C -78 -174, -80 -132, -52 -106 L -40 -122 C -58 -138, -58 -166, -42 -192 Z"
                fill={robeMain}
                stroke="#1E140E"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <circle cx="-46" cy="-112" r="10.5" fill={skinMain} stroke="#24160E" strokeWidth="2.6" />
              <g
                transform={`translate(0, ${interpolate(gestureT, [0, 1], [18, 0]).toFixed(1)}) rotate(${(-4 + subtleSwing * 0.6).toFixed(1)} 52 -204)`}
              >
                <path
                  d="M 50 -208 C 78 -194, 96 -172, 102 -198 L 116 -192 C 110 -150, 78 -160, 46 -184 Z"
                  fill={robeLight}
                  stroke="#1E140E"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <circle cx="109" cy="-198" r="10.8" fill={skinLight} stroke="#24160E" strokeWidth="2.6" />
                {hasLeftProp && appearance.leftProp && (
                  <g transform="translate(110, -200)">
                    <HandPropArt
                      prop={appearance.leftProp}
                      label={appearance.leftPropLabel}
                      windWave={windWave * aliveFactor}
                      revealScale={propReveal}
                    />
                  </g>
                )}
              </g>
            </g>
          ) : gesture === 'welcome_open' ? (
            /* 双臂大度相迎（自然广袖微张） */
            <g>
              <g transform={`rotate(${(18 * (1 - gestureT) + subtleSwing * 0.5).toFixed(1)} -50 -204)`}>
                <path
                  d="M -50 -208 C -82 -196, -104 -180, -112 -164 L -98 -150 C -84 -164, -68 -174, -44 -182 Z"
                  fill={robeLight}
                  stroke="#1E140E"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <ellipse cx="-110" cy="-156" rx="10.8" ry="9" fill={skinLight} stroke="#24160E" strokeWidth="2.6" />
              </g>
              <g transform={`rotate(${(-18 * (1 - gestureT) - subtleSwing * 0.5).toFixed(1)} 50 -204)`}>
                <path
                  d="M 50 -208 C 82 -196, 104 -180, 112 -164 L 98 -150 C 84 -164, 68 -174, 44 -182 Z"
                  fill={robeMain}
                  stroke="#1E140E"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <ellipse cx="110" cy="-156" rx="10.8" ry="9" fill={skinMain} stroke="#24160E" strokeWidth="2.6" />
              </g>
            </g>
          ) : gesture === 'beckon_wave' ? (
            /* 热情招手引荐（保住持物手道具不凭空消失！） */
            <g>
              <path
                d="M 50 -208 C 72 -172, 74 -128, 56 -96 L 44 -108 C 56 -134, 54 -166, 42 -192 Z"
                fill={robeDark}
                stroke="#1E140E"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <circle cx="50" cy="-102" r="10" fill={skinShade} stroke="#24160E" strokeWidth="2.5" />
              {hasLeftProp && appearance.leftProp && (
                <g transform="translate(56, -104) scale(0.92)">
                  <HandPropArt
                    prop={appearance.leftProp}
                    label={appearance.leftPropLabel}
                    windWave={windWave * aliveFactor}
                    revealScale={propReveal}
                  />
                </g>
              )}
              <g transform={`rotate(${(Math.sin(frame * 0.34) * 12).toFixed(1)} -50 -204)`}>
                <path
                  d="M -50 -208 C -80 -198, -96 -212, -104 -232 L -90 -240 C -80 -224, -68 -216, -44 -200 Z"
                  fill={robeLight}
                  stroke="#1E140E"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <circle cx="-100" cy="-240" r="10.5" fill={skinLight} stroke="#24160E" strokeWidth="2.5" />
              </g>
            </g>
          ) : (
            /* 常态 idle_alive：自然微曲垂手；若持有道具（羽扇/笏板/古籍/帅印/破碗）则右臂优雅屈肘托持 */
            <g>
              <g transform={`rotate(${(subtleSwing * 0.4).toFixed(1)} -50 -206)`}>
                <path
                  d="M -52 -208 C -74 -172, -76 -124, -60 -92 L -46 -102 C -58 -128, -56 -166, -42 -192 Z"
                  fill={robeMain}
                  stroke="#1E140E"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <circle cx="-54" cy="-96" r="10.2" fill={skinMain} stroke="#24160E" strokeWidth="2.6" />
              </g>
              {hasLeftProp && appearance.leftProp ? (
                <g transform={`rotate(${(-subtleSwing * 0.45).toFixed(1)} 50 -206)`}>
                  <path
                    d="M 50 -208 C 76 -178, 84 -146, 94 -162 L 106 -152 C 94 -124, 66 -138, 44 -184 Z"
                    fill={robeDark}
                    stroke="#1E140E"
                    strokeWidth="3.2"
                    strokeLinejoin="round"
                  />
                  <circle cx="100" cy="-158" r="10.4" fill={skinLight} stroke="#24160E" strokeWidth="2.6" />
                  <g transform="translate(101, -160)">
                    <HandPropArt
                      prop={appearance.leftProp}
                      label={appearance.leftPropLabel}
                      windWave={windWave * aliveFactor}
                      revealScale={propReveal}
                    />
                  </g>
                </g>
              ) : (
                <g transform={`rotate(${(-subtleSwing * 0.4).toFixed(1)} 50 -206)`}>
                  <path
                    d="M 52 -208 C 74 -172, 76 -124, 60 -92 L 46 -102 C 58 -128, 56 -166, 42 -192 Z"
                    fill={robeDark}
                    stroke="#1E140E"
                    strokeWidth="3.2"
                    strokeLinejoin="round"
                  />
                  <circle cx="54" cy="-96" r="10.2" fill={skinShade} stroke="#24160E" strokeWidth="2.6" />
                </g>
              )}
            </g>
          )}

          {/* 8. 精致国风绘本头部（雕塑感骨相 + 灵动五官 + 哀恸/坚毅/温和/威猛精准神情 + 13 种历史冠冕） */}
          <g transform={`translate(${(lookX * 3.0).toFixed(2)}, ${(-242 + nod.y + lookY * 2.0).toFixed(2)}) rotate(${headRot.toFixed(2)} 0 18)`}>
            {/* 颈部与双耳（女性纤细修长脖颈 + 珍珠耳坠） */}
            <rect
              x={isFemale ? -11 : -15}
              y="10"
              width={isFemale ? 22 : 30}
              height="24"
              rx="8"
              fill={skinShade}
              stroke="#24160E"
              strokeWidth="2.2"
            />
            <ellipse cx={isFemale ? -37 : -43} cy="-16" rx={isFemale ? 6.5 : 8.5} ry={isFemale ? 10 : 12.5} fill={skinMain} stroke="#24160E" strokeWidth="2.4" />
            <ellipse cx={isFemale ? 37 : 43} cy="-16" rx={isFemale ? 6.5 : 8.5} ry={isFemale ? 10 : 12.5} fill={skinShade} stroke="#24160E" strokeWidth="2.4" />
            {isFemale && (
              <g>
                <circle cx="-38" cy="-4" r="3.4" fill="#FFF9EC" stroke="#D9A84E" strokeWidth="1.3" />
                <circle cx="38" cy="-4" r="3.4" fill="#FFF9EC" stroke="#D9A84E" strokeWidth="1.3" />
              </g>
            )}

            {/* 骨相面庞轮廓（区分女性柔美瓜子鹅蛋脸 / 帝王方颌 / 瘦削锐脸 / 圆润老臣脸 / 清隽文武长颊） */}
            <path
              d={
                isFemale
                  ? 'M -36 -43 C -38 -74, 38 -74, 36 -43 C 35 -10, 21 20, 0 24 C -21 20, -35 -10, -36 -43 Z'
                  : appearance.faceShape === 'square_imperial'
                    ? 'M -43 -42 C -45 -76, 45 -76, 43 -42 C 44 -4, 34 22, 0 26 C -34 22, -44 -4, -43 -42 Z'
                    : appearance.faceShape === 'sharp_lean'
                      ? 'M -37 -44 C -39 -76, 39 -76, 37 -44 C 35 -10, 20 22, 0 28 C -20 22, -35 -10, -37 -44 Z'
                      : appearance.faceShape === 'round_elder'
                        ? 'M -45 -40 C -46 -74, 46 -74, 45 -40 C 47 -2, 36 25, 0 28 C -36 25, -47 -2, -45 -40 Z'
                        : 'M -41 -44 C -43 -78, 43 -78, 41 -44 C 41 -8, 28 24, 0 28 C -28 24, -41 -8, -41 -44 Z'
              }
              fill={`url(#skin-${gradSuffix})`}
              stroke="#24160E"
              strokeWidth={isFemale ? '2.8' : '3.2'}
            />
            {/* 年长/倦怠人物专属细微法令纹与眼袋笔触（区分壮年与老臣/晚年帝王） */}
            {appearance.ageLines && (
              <g opacity="0.46" stroke="#7A4C32" strokeWidth="1.6" fill="none" strokeLinecap="round">
                <path d="M -24 -12 Q -17 -9 -11 -12" />
                <path d="M 11 -12 Q 17 -9 24 -12" />
                <path d="M -14 -2 Q -20 6 -16 14" />
                <path d="M 14 -2 Q 20 6 16 14" />
              </g>
            )}
            {/* 侧颊立体阴翳（女性柔和桃红腮红代替硬朗阴影） */}
            {isFemale ? (
              <g>
                <ellipse cx="-21" cy="-6" rx="8.5" ry="4.2" fill="#E87C74" opacity={appearance.expression === 'sad_grief' ? 0.16 : 0.30} />
                <ellipse cx="21" cy="-6" rx="8.5" ry="4.2" fill="#E87C74" opacity={appearance.expression === 'sad_grief' ? 0.16 : 0.30} />
              </g>
            ) : (
              <path d="M 24 -38 C 36 -20, 34 8, 12 22 C 26 12, 34 -8, 32 -32 Z" fill="rgba(128, 72, 42, 0.22)" />
            )}
            {/* 徐达专属「长身高颧」微高光骨相 */}
            {appearance.highCheekbone && (
              <>
                <path d="M -32 -14 Q -24 -19 -17 -14" fill="none" stroke="rgba(255, 240, 220, 0.56)" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M 17 -14 Q 24 -19 32 -14" fill="none" stroke="rgba(255, 240, 220, 0.46)" strokeWidth="2.6" strokeLinecap="round" />
              </>
            )}

            {/* 盛宠万贵妃专属额心鎏金朱砂花钿（高贵明艳人设点睛！） */}
            {appearance.foreheadHuadian && (
              <g transform="translate(0, -35)">
                <path d="M 0 -5 L 3.5 0 L 0 5 L -3.5 0 Z" fill="#D92228" stroke="#F7D57E" strokeWidth="1" />
                <circle cx="-5.5" cy="1" r="1.4" fill="#F7D57E" />
                <circle cx="5.5" cy="1" r="1.4" fill="#F7D57E" />
              </g>
            )}

            {/* 鼻梁精简水墨笔触（女性纤巧秀气小鼻） */}
            <path
              d={isFemale ? 'M 0 -17 Q 2 -9 -2 -7' : 'M 1 -22 L 4 -6 Q 0 -2 -5 -5'}
              fill="none"
              stroke={isFemale ? '#A87658' : '#8B5838'}
              strokeWidth={isFemale ? '1.8' : '2.3'}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* 活态五官眼神与眨眼层 */}
            <g transform={`translate(${(lookX * 2.4).toFixed(1)}, ${(lookY * 1.4).toFixed(1)})`}>
              {/* 眉型（女性专属纤细柳叶弯眉 vs 男性刚毅浓眉！） */}
              <g transform={`translate(0, ${(blinkClosure * 1.6).toFixed(2)})`}>
                {isFemale ? (
                  appearance.expression === 'sad_grief' || appearance.expression === 'sad_hungry' ? (
                    <>
                      <path d="M -25 -29 Q -16 -34 -7 -34" fill="none" stroke="#261C18" strokeWidth="2.3" strokeLinecap="round" />
                      <path d="M 7 -34 Q 16 -34 25 -29" fill="none" stroke="#261C18" strokeWidth="2.3" strokeLinecap="round" />
                    </>
                  ) : appearance.expression === 'warm_smile' ? (
                    <>
                      <path d="M -25 -32 Q -16 -38 -7 -33" fill="none" stroke="#261C18" strokeWidth="2.2" strokeLinecap="round" />
                      <path d="M 7 -33 Q 16 -38 25 -32" fill="none" stroke="#261C18" strokeWidth="2.2" strokeLinecap="round" />
                    </>
                  ) : (
                    <>
                      <path d="M -26 -33 Q -16 -38 -6 -31" fill="none" stroke="#241916" strokeWidth="2.4" strokeLinecap="round" />
                      <path d="M 6 -31 Q 16 -38 26 -33" fill="none" stroke="#241916" strokeWidth="2.4" strokeLinecap="round" />
                    </>
                  )
                ) : appearance.expression === 'sad_grief' || appearance.expression === 'sad_hungry' ? (
                  <>
                    <path d="M -30 -30 Q -19 -36 -8 -37" fill="none" stroke="#1E1713" strokeWidth="4.0" strokeLinecap="round" />
                    <path d="M 8 -37 Q 19 -36 30 -30" fill="none" stroke="#1E1713" strokeWidth="4.0" strokeLinecap="round" />
                    <path d="M -2.5 -35 L -2.5 -27 M 2.5 -35 L 2.5 -27" stroke="#8C593B" strokeWidth="1.6" strokeLinecap="round" opacity="0.72" />
                  </>
                ) : appearance.expression === 'warm_smile' ? (
                  <>
                    <path d="M -30 -34 Q -19 -41 -8 -35" fill="none" stroke="#1E1713" strokeWidth="3.8" strokeLinecap="round" />
                    <path d="M 8 -35 Q 19 -41 30 -34" fill="none" stroke="#1E1713" strokeWidth="3.8" strokeLinecap="round" />
                  </>
                ) : appearance.expression === 'scheming_squint' ? (
                  <>
                    <path d="M -31 -35 Q -19 -33 -7 -27" fill="none" stroke="#18120F" strokeWidth="4.4" strokeLinecap="round" />
                    <path d="M 31 -35 Q 19 -33 7 -27" fill="none" stroke="#18120F" strokeWidth="4.4" strokeLinecap="round" />
                  </>
                ) : appearance.expression === 'fierce_general' ? (
                  <>
                    <path d="M -32 -39 L -7 -27" fill="none" stroke="#18120F" strokeWidth="5.0" strokeLinecap="round" />
                    <path d="M 32 -39 L 7 -27" fill="none" stroke="#18120F" strokeWidth="5.0" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <path d="M -31 -36 L -8 -30" fill="none" stroke="#1C1511" strokeWidth="4.5" strokeLinecap="round" />
                    <path d="M 31 -36 L 8 -30" fill="none" stroke="#1C1511" strokeWidth="4.5" strokeLinecap="round" />
                  </>
                )}
              </g>

              {/* 双眼（女性杏仁明眸 + 阴鸷半睁鹰眼 + 双星高光！） */}
              {appearance.expression === 'scheming_squint' && blinkClosure <= 0.65 ? (
                /* 阴鸷锐利半睁鹰眼（窄条眼白 + 深黑凝视瞳仁 + 压低斜睑，彻底根除“闭眼睡觉”感！） */
                <g>
                  {/* 左鹰眼 */}
                  <path
                    d={`M -27 -21.5 Q -18 -24.8 -9 -20.2 Q -18 ${(-16.2 + blinkClosure * 3.8).toFixed(2)} -27 -21.5 Z`}
                    fill="#FBF7EE"
                    stroke="#1C1410"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                  />
                  <circle cx={-17.8 + lookX * 3.0} cy={-20.4 + lookY * 0.9} r="3.1" fill="#140D0A" />
                  <circle cx={-16.7 + lookX * 3.0} cy={-21.3 + lookY * 0.9} r="1.05" fill="#FFFFFF" opacity="0.92" />
                  <path d="M -28 -22.2 Q -18 -25.4 -8 -20.0" fill="none" stroke="#140E0B" strokeWidth="3.1" strokeLinecap="round" />
                  <path d="M -25 -16.8 Q -17 -15.2 -10 -17.4" fill="none" stroke="#6B442B" strokeWidth="1.3" opacity="0.55" strokeLinecap="round" />

                  {/* 右鹰眼 */}
                  <path
                    d={`M 9 -20.2 Q 18 -24.8 27 -21.5 Q 18 ${(-16.2 + blinkClosure * 3.8).toFixed(2)} 9 -20.2 Z`}
                    fill="#FBF7EE"
                    stroke="#1C1410"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                  />
                  <circle cx={17.8 + lookX * 3.0} cy={-20.4 + lookY * 0.9} r="3.1" fill="#140D0A" />
                  <circle cx={18.9 + lookX * 3.0} cy={-21.3 + lookY * 0.9} r="1.05" fill="#FFFFFF" opacity="0.92" />
                  <path d="M 8 -20.0 Q 18 -25.4 28 -22.2" fill="none" stroke="#140E0B" strokeWidth="3.1" strokeLinecap="round" />
                  <path d="M 10 -17.4 Q 17 -15.2 25 -16.8" fill="none" stroke="#6B442B" strokeWidth="1.3" opacity="0.55" strokeLinecap="round" />
                </g>
              ) : appearance.expression === 'warm_smile' && blinkClosure < 0.5 ? (
                <g>
                  <path d="M -24 -19 Q -16 -26 -8 -19" fill="none" stroke="#1C1410" strokeWidth={isFemale ? '3.0' : '3.6'} strokeLinecap="round" />
                  <path d="M 8 -19 Q 16 -26 24 -19" fill="none" stroke="#1C1410" strokeWidth={isFemale ? '3.0' : '3.6'} strokeLinecap="round" />
                  {isFemale && (
                    <>
                      <path d="M -24 -19 L -28 -22 M 24 -19 L 28 -22" stroke="#1C1410" strokeWidth="2.2" strokeLinecap="round" />
                    </>
                  )}
                  <ellipse cx="-24" cy="-11" rx="6" ry="3" fill="#D96E5B" opacity="0.24" />
                  <ellipse cx="24" cy="-11" rx="6" ry="3" fill="#D96E5B" opacity="0.24" />
                </g>
              ) : blinkClosure > 0.65 ? (
                <g>
                  <path d="M -24 -20 Q -16 -16 -8 -20" fill="none" stroke="#1C1410" strokeWidth={isFemale ? '2.6' : '3.2'} strokeLinecap="round" />
                  <path d="M 8 -20 Q 16 -16 24 -20" fill="none" stroke="#1C1410" strokeWidth={isFemale ? '2.6' : '3.2'} strokeLinecap="round" />
                </g>
              ) : isFemale ? (
                /* 女性温润杏仁明眸（带弧形深黑眼线、纤长翘睫毛与双高光，病容时温柔低垂） */
                <g>
                  <ellipse
                    cx="-16"
                    cy="-20"
                    rx="7.0"
                    ry={(appearance.expression === 'sad_grief' ? 5.0 : 6.2) * (1 - blinkClosure * 0.85)}
                    fill="#FFFDF9"
                    stroke="#241812"
                    strokeWidth="1.5"
                  />
                  <circle cx={-16 + lookX * 2.2} cy={-19.6 + lookY * 1.4} r="4.1" fill="#2A1C16" />
                  <circle cx={-14.5 + lookX * 2.2} cy={-21.4 + lookY * 1.4} r="1.6" fill="#FFFFFF" />
                  <circle cx={-17.8 + lookX * 2.2} cy={-18.0 + lookY * 1.4} r="0.9" fill="#FFFFFF" opacity="0.85" />
                  <path d="M -24 -21 Q -16 -28 -8 -21" fill="none" stroke="#1A120E" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M -23 -22 L -27 -25.5" stroke="#1A120E" strokeWidth="2.1" strokeLinecap="round" />

                  <ellipse
                    cx="16"
                    cy="-20"
                    rx="7.0"
                    ry={(appearance.expression === 'sad_grief' ? 5.0 : 6.2) * (1 - blinkClosure * 0.85)}
                    fill="#FFFDF9"
                    stroke="#241812"
                    strokeWidth="1.5"
                  />
                  <circle cx={16 + lookX * 2.2} cy={-19.6 + lookY * 1.4} r="4.1" fill="#2A1C16" />
                  <circle cx={17.5 + lookX * 2.2} cy={-21.4 + lookY * 1.4} r="1.6" fill="#FFFFFF" />
                  <circle cx={14.2 + lookX * 2.2} cy={-18.0 + lookY * 1.4} r="0.9" fill="#FFFFFF" opacity="0.85" />
                  <path d="M 8 -21 Q 16 -28 24 -21" fill="none" stroke="#1A120E" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M 23 -22 L 27 -25.5" stroke="#1A120E" strokeWidth="2.1" strokeLinecap="round" />
                </g>
              ) : appearance.expression === 'sad_grief' ? (
                /* 哀悼/病容专属：低垂沉重眼眸 + 微微眼眶红晕，绝不出现笑眼！ */
                <g>
                  <ellipse cx="-18" cy="-20" rx="7.2" ry={4.8 * (1 - blinkClosure * 0.85)} fill="#F8F3EC" stroke="#241812" strokeWidth="1.8" />
                  <circle cx={-18 + lookX * 2.2} cy={-18.8 + lookY * 1.4} r="3.4" fill="#1C1410" />
                  <path d="M -26 -22 Q -18 -26 -10 -23" fill="none" stroke="#241812" strokeWidth="2.4" strokeLinecap="round" />

                  <ellipse cx="18" cy="-20" rx="7.2" ry={4.8 * (1 - blinkClosure * 0.85)} fill="#F8F3EC" stroke="#241812" strokeWidth="1.8" />
                  <circle cx={18 + lookX * 2.2} cy={-18.8 + lookY * 1.4} r="3.4" fill="#1C1410" />
                  <path d="M 10 -23 Q 18 -26 26 -22" fill="none" stroke="#241812" strokeWidth="2.4" strokeLinecap="round" />
                </g>
              ) : (
                <g>
                  <ellipse cx="-18" cy="-21" rx="7.4" ry={6.0 * (1 - blinkClosure * 0.85)} fill="#FFFDF8" stroke="#241812" strokeWidth="1.8" />
                  <circle cx={-18 + lookX * 2.8} cy={-21 + lookY * 1.6} r="3.8" fill="#1C1410" />
                  <circle cx={-16.5 + lookX * 2.8} cy={-22.4 + lookY * 1.6} r="1.4" fill="#FFFFFF" />

                  <ellipse cx="18" cy="-21" rx="7.4" ry={6.0 * (1 - blinkClosure * 0.85)} fill="#FFFDF8" stroke="#241812" strokeWidth="1.8" />
                  <circle cx={18 + lookX * 2.8} cy={-21 + lookY * 1.6} r="3.8" fill="#1C1410" />
                  <circle cx={19.5 + lookX * 2.8} cy={-22.4 + lookY * 1.6} r="1.4" fill="#FFFFFF" />
                </g>
              )}

              {/* 嘴型（女性专属点绛樱唇，一眼辨别！） */}
              {talkOpen > 0.2 ? (
                <ellipse
                  cx="0"
                  cy="7"
                  rx={(isFemale ? 4.4 : 5.5) + talkOpen * 2.5}
                  ry={2.4 + talkOpen * 3.8}
                  fill={isFemale ? '#B83630' : '#6E2019'}
                  stroke={isFemale ? '#781E1A' : '#24140F'}
                  strokeWidth="1.7"
                />
              ) : isFemale ? (
                appearance.expression === 'warm_smile' ? (
                  <g>
                    <path d="M -9 5 Q 0 12 9 5 Q 0 8 -9 5 Z" fill="#C9463E" stroke="#85221C" strokeWidth="1.3" />
                    <path d="M -8 5 Q 0 11 8 5" fill="none" stroke="#85221C" strokeWidth="1.8" strokeLinecap="round" />
                  </g>
                ) : appearance.expression === 'sad_grief' || appearance.expression === 'sad_hungry' ? (
                  <path d="M -7 9 Q 0 5 7 9" fill="none" stroke="#A64642" strokeWidth="2.6" strokeLinecap="round" />
                ) : (
                  /* 端庄朱唇一点绛 */
                  <path
                    d="M -8 6 Q -3 3 0 5 Q 3 3 8 6 Q 0 11 -8 6 Z"
                    fill="#C8423A"
                    stroke="#7D1E18"
                    strokeWidth="1.2"
                  />
                )
              ) : appearance.expression === 'warm_smile' ? (
                <path d="M -11 5 Q 0 13 11 5" fill="none" stroke="#3B2016" strokeWidth="3" strokeLinecap="round" />
              ) : appearance.expression === 'sad_grief' || appearance.expression === 'sad_hungry' ? (
                <path d="M -9 10 Q 0 5 9 10" fill="none" stroke="#3B2016" strokeWidth="2.8" strokeLinecap="round" />
              ) : (
                <path d="M -10 7 L 10 6" fill="none" stroke="#3B2016" strokeWidth="3" strokeLinecap="round" />
              )}
            </g>

            {/* 胡须层 */}
            <IllustratedBeard beard={appearance.beard} isElderlySick={skinName === 'sick_duke'} />

            {/* 18 种精雕历史冠冕/盔帽层 */}
            <IllustratedHeadgear
              headgear={appearance.headgear}
              windWave={windWave}
              aliveFactor={aliveFactor}
              hairRibbonColor={appearance.hairRibbonColor}
            />
          </g>
        </g>
      </svg>
    </div>
  );
};
