import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { resolveCharacterAppearance } from '../../data/characters';
import {
  AtlasCityNode,
  AtlasPoint,
  QinglvMapDataset,
  sampleQuadAngle,
  sampleQuadBezier,
} from '../../data/qinglvMapsData';
import { FONT_FAMILIES } from '../../styles/fonts';
import { THEME_PALETTE } from '../../types/schema';

export interface CurvedMarchArrow {
  id: string;
  from: AtlasPoint;
  ctrl: AtlasPoint;
  to: AtlasPoint;
  startFrame: number;
  durationFrames: number;
  color?: string;
}

export interface AtlasCityState {
  id: string;
  enterFrame?: number;
  overrideName?: string;
  overrideSubTag?: string;
  overrideOwner?: AtlasCityNode['owner'];
  highlightConqueredAt?: number;
}

export interface AtlasPawnSegment {
  from: AtlasPoint;
  ctrl?: AtlasPoint;
  to: AtlasPoint;
  startFrame: number;
  arriveFrame: number;
  movingLabel?: string;
  arriveLabel?: string;
}

export interface AtlasPawnUnit {
  id: string;
  charId: string;
  skinName?: string;
  role: 'march' | 'defend';
  flagChar?: string;
  enterFrame?: number;
  initialPos: AtlasPoint;
  initialLabel: string;
  segments?: AtlasPawnSegment[];
  defeatedAtFrame?: number;
  defeatedLabel?: string;
  hideBetween?: [number, number];
}

export interface QinglvAtlasMapProps {
  dataset: QinglvMapDataset;
  cameraFrom?: { x: number; y: number; zoom: number };
  cameraTo?: { x: number; y: number; zoom: number };
  cameraDurationFrames?: number;
  visibleCities: AtlasCityState[];
  marchArrows?: CurvedMarchArrow[];
  mapUnits?: AtlasPawnUnit[];
  showLegend?: boolean;
  /** 可选：在指定帧之后平滑淡出特定水域标注（如右侧考据卡弹出时淡出“黄 海”，防透底穿帮） */
  dimWaterLabelsAfterFrame?: number;
  dimWaterLabelNames?: string[];
  /** 可选：隐藏指定势力大字标注（如推镜左移时防止边缘把“北方塞王封地”截成半截） */
  dimTerritoryLabelIds?: string[];
}

const smootherstep = (t: number): number => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * c * (c * (c * 6 - 15) + 10);
};

/**
 * 2.5D 古风重檐城楼（青绿水墨舆图配色版，手机端大字号高清优化）
 */
const QinglvCityPavilion: React.FC<{
  city: AtlasCityNode;
  enterFrame: number;
  overrideName?: string;
  overrideSubTag?: string;
  overrideOwner?: AtlasCityNode['owner'];
  conqueredProgress: number;
}> = ({ city, enterFrame, overrideName, overrideSubTag, overrideOwner, conqueredProgress }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < enterFrame) return null;

  const pop = spring({
    frame: frame - enterFrame,
    fps,
    config: { damping: 13, stiffness: 175 },
  });

  const isCapital = city.type === 'capital';
  const owner = overrideOwner ?? city.owner;
  const name = overrideName ?? city.name;
  const subTag = overrideSubTag ?? city.subTag;
  const isConquered = conqueredProgress > 0.2;

  const wallColor =
    isConquered || owner === 'ming'
      ? '#C22C20'
      : owner === 'chen'
        ? '#267349'
        : owner === 'zhang'
          ? '#603B8C'
          : '#4D5C6B';

  const nameW = Math.max(96, name.length * 25 + 32);
  const subW = Math.max(102, subTag.length * 15.5 + 24);

  return (
    <g transform={`translate(${city.x}, ${city.y}) scale(${pop})`}>
      {/* 攻克赤金冲击脉冲波 */}
      {conqueredProgress > 0 && conqueredProgress < 1 && (
        <circle
          cx="0"
          cy="-12"
          r={24 + conqueredProgress * 92}
          fill="none"
          stroke="#D92E1E"
          strokeWidth={5.5 * (1 - conqueredProgress)}
          opacity={1 - conqueredProgress}
        />
      )}

      {/* 顶部归属小签 */}
      {subTag && (
        <g transform={`translate(0, ${isCapital ? -76 : -62})`}>
          <rect
            x={-subW / 2}
            y="-14"
            width={subW}
            height="26"
            rx="5"
            fill={isConquered ? '#962016' : 'rgba(38, 27, 18, 0.92)'}
            stroke={isConquered ? '#F7DCA0' : '#DFC492'}
            strokeWidth="1.7"
          />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill="#FFF7E8"
            fontFamily={FONT_FAMILIES.sans}
            fontSize="15"
            fontWeight="bold"
          >
            {subTag}
          </text>
        </g>
      )}

      {/* 2.5D 古风重檐城楼 */}
      <g transform={`scale(${isCapital ? 0.85 : 0.72})`}>
        <rect x="-56" y="2" width="112" height="10" rx="2" fill="#C4B59A" stroke="#3D3124" strokeWidth="1.5" />
        <rect x="-42" y="-34" width="84" height="36" fill={wallColor} stroke="#2B1510" strokeWidth="2" />
        {[-24, -8, 8, 24].map((px) => (
          <line key={px} x1={px} y1="-33" x2={px} y2="1" stroke="#F2DFC2" strokeWidth="2.2" opacity="0.75" />
        ))}
        <path
          d="M -56 -32 Q -42 -46 -32 -46 L 32 -46 Q 42 -46 56 -32 Z"
          fill="#2A3E45"
          stroke="#DCE4EC"
          strokeWidth="1.6"
        />
        <rect x="-25" y="-62" width="50" height="17" fill={wallColor} stroke="#2B1510" strokeWidth="1.8" />
        <path
          d="M -38 -60 Q -24 -75 -16 -74 L 16 -74 Q 24 -75 38 -60 Z"
          fill="#2A3E45"
          stroke="#DCE4EC"
          strokeWidth="1.6"
        />
        <circle cx="0" cy="-78" r="4.5" fill="#F2C968" />
      </g>

      {/* 底部城池大名签 */}
      <g transform="translate(0, 28)">
        <rect
          x={-nameW / 2}
          y="-16"
          width={nameW}
          height="32"
          rx="6"
          fill="rgba(30, 22, 16, 0.90)"
          stroke="rgba(236, 216, 178, 0.90)"
          strokeWidth="1.9"
        />
        <text
          x="0"
          y="6.5"
          textAnchor="middle"
          fill="#FFFBF0"
          fontFamily={FONT_FAMILIES.sans}
          fontSize="20.5"
          fontWeight="bold"
          letterSpacing="1.6"
        >
          {name}
        </text>
      </g>
    </g>
  );
};

/**
 * 舆图行军/守城将领动态棋子（沿弧形进军箭平滑驰骋，支持飘旗、起伏、战败刀光冲击与蒙古战盔）
 */
const QinglvPawnToken: React.FC<{ unit: AtlasPawnUnit }> = ({ unit }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enterFrame = unit.enterFrame ?? 0;
  if (frame < enterFrame) return null;

  const { appearance } = resolveCharacterAppearance(unit.charId, unit.skinName);
  const palette = THEME_PALETTE[appearance.faction];

  let curPos = unit.initialPos;
  let activeLabel = unit.initialLabel;
  let isMoving = false;
  let moveDir = 1;

  if (unit.segments && unit.segments.length > 0) {
    for (const seg of unit.segments) {
      if (frame < seg.startFrame) break;
      if (seg.to.x !== seg.from.x) {
        moveDir = seg.to.x >= seg.from.x ? 1 : -1;
      }
      if (frame < seg.arriveFrame) {
        const t = interpolate(frame, [seg.startFrame, Math.max(seg.startFrame + 1, seg.arriveFrame)], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const eased = t * t * (3 - 2 * t);
        if (seg.ctrl) {
          curPos = sampleQuadBezier(seg.from, seg.ctrl, seg.to, eased);
        } else {
          curPos = {
            x: interpolate(eased, [0, 1], [seg.from.x, seg.to.x]),
            y: interpolate(eased, [0, 1], [seg.from.y, seg.to.y]),
          };
        }
        activeLabel = seg.movingLabel ?? activeLabel;
        isMoving = true;
        break;
      } else {
        curPos = seg.to;
        activeLabel = seg.arriveLabel ?? seg.movingLabel ?? activeLabel;
      }
    }
  }

  const isDefeated = unit.defeatedAtFrame !== undefined && frame >= unit.defeatedAtFrame;
  const defeatAge = isDefeated ? frame - (unit.defeatedAtFrame as number) : 0;
  if (isDefeated && unit.defeatedLabel) {
    activeLabel = unit.defeatedLabel;
  }

  const pop = spring({
    frame: frame - enterFrame,
    fps,
    config: { damping: 12, stiffness: 190 },
  });

  const bobY = isMoving ? -Math.abs(Math.sin(frame * 0.42)) * 6.5 : Math.sin(frame * 0.08 + unit.id.length) * 1.5;
  const defeatShakeX =
    isDefeated && defeatAge < 12 ? Math.sin(defeatAge * 2.4) * (1 - defeatAge / 12) * 8 : 0;
  const defeatShockProg = isDefeated && defeatAge < 20 ? defeatAge / 20 : 0;

  const flagWave = Math.sin(frame * (isMoving ? 0.4 : 0.14) + unit.id.length) * 3.8;
  const ringPulse = 1 + 0.13 * Math.sin(frame * 0.16);
  const labelW = Math.max(112, activeLabel.length * 18.5 + 26);
  const badgeFill = isDefeated ? '#4A4542' : palette.plaqueBgStart;
  const badgeStroke = isDefeated ? '#BEB6AE' : palette.plaqueBorder;

  const hideFade = unit.hideBetween
    ? Math.max(
        interpolate(frame, [unit.hideBetween[0] - 8, unit.hideBetween[0]], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
        interpolate(frame, [unit.hideBetween[1], unit.hideBetween[1] + 8], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      )
    : 1;
  if (hideFade <= 0.01) return null;

  return (
    <g
      transform={`translate(${curPos.x + defeatShakeX}, ${curPos.y + bobY}) scale(${pop})`}
      opacity={(isDefeated ? 0.82 : 1) * hideFade}
    >
      {/* 战败受击赤金刀光冲击波 */}
      {defeatShockProg > 0 && defeatShockProg < 1 && (
        <g>
          <circle
            cx="0"
            cy="-14"
            r={22 + defeatShockProg * 62}
            fill="none"
            stroke="#E05A2B"
            strokeWidth={5 * (1 - defeatShockProg)}
            opacity={1 - defeatShockProg}
          />
          <line
            x1={-24 - defeatShockProg * 14}
            y1={-38 - defeatShockProg * 14}
            x2={24 + defeatShockProg * 14}
            y2={10 + defeatShockProg * 14}
            stroke="#FFF0B8"
            strokeWidth={3.8 * (1 - defeatShockProg)}
            opacity={1 - defeatShockProg}
          />
          <line
            x1={24 + defeatShockProg * 14}
            y1={-38 - defeatShockProg * 14}
            x2={-24 - defeatShockProg * 14}
            y2={10 + defeatShockProg * 14}
            stroke="#FFF0B8"
            strokeWidth={3.8 * (1 - defeatShockProg)}
            opacity={1 - defeatShockProg}
          />
        </g>
      )}

      {/* 地面投影与行军/守城阵营光圈 */}
      <ellipse cx="0" cy="18" rx="30" ry="9" fill="rgba(28,18,10,0.42)" />
      {!isDefeated && (
        <ellipse
          cx="0"
          cy="15"
          rx={29 * (isMoving ? ringPulse : 1)}
          ry={9 * (isMoving ? ringPulse : 1)}
          fill="none"
          stroke={unit.role === 'march' ? '#D92E1E' : badgeStroke}
          strokeWidth={isMoving ? 3 : 2.2}
          strokeDasharray={unit.role === 'defend' ? '6 4' : undefined}
        />
      )}

      {/* 飘扬阵营帅旗 */}
      {unit.flagChar && (
        <g transform={`translate(${moveDir * -22}, -14)`}>
          <line x1="0" y1="22" x2="0" y2="-40" stroke="#7A5226" strokeWidth="2.8" />
          <circle cx="0" cy="-42" r="3.2" fill="#E3B962" />
          <path
            d={`M 0 -38 Q ${-moveDir * 16} ${-33 + flagWave} ${-moveDir * 34} ${-28 + flagWave * 0.7} L ${-moveDir * 26} ${-16 + flagWave * 0.5} Q ${-moveDir * 12} ${-14 + flagWave * 0.3} 0 -12 Z`}
            fill={isDefeated ? '#59534F' : palette.baseTop}
            stroke="#F5D99B"
            strokeWidth="1.5"
          />
          <text
            x={-moveDir * 15}
            y={-20 + flagWave * 0.4}
            textAnchor="middle"
            fill="#FFF7E6"
            fontFamily={FONT_FAMILIES.kaiti}
            fontSize="14.5"
            fontWeight="bold"
          >
            {unit.flagChar}
          </text>
        </g>
      )}

      {/* 圆形将领微缩圆章 */}
      <g transform="translate(0, -14)" style={{ filter: isDefeated ? 'grayscale(0.9)' : undefined }}>
        <circle cx="0" cy="0" r="27" fill={palette.baseSide} stroke="#24160E" strokeWidth="3" />
        <circle cx="0" cy="0" r="23" fill={palette.baseTop} stroke="#F5D99B" strokeWidth="2.2" />
        <path d="M -15 17 Q 0 4 15 17 A 22 22 0 0 1 -15 17 Z" fill={appearance.robePrimaryColor} />
        <circle cx="0" cy="-2" r="10.5" fill={appearance.skinTone ?? '#E3BC9A'} />
        {appearance.headgear === 'ming_helmet' ? (
          <g>
            <path d="M -12 -6 C -10 -18, 10 -18, 12 -6 Z" fill="#596673" />
            <rect x="-13" y="-7" width="26" height="3" fill="#E3B962" />
            <circle cx="0" cy="-18" r="3.6" fill="#D12A1D" />
          </g>
        ) : appearance.headgear === 'mongol_warlord_helmet' || appearance.headgear === 'jurchen_fur_hat' ? (
          <g>
            <path
              d="M -16 -7 Q 0 -3 16 -7 L 11 -14 C 5 -20, -5 -20, -11 -14 Z"
              fill={appearance.headgear === 'jurchen_fur_hat' ? '#3B2D22' : '#324E69'}
              stroke="#E8C67A"
              strokeWidth="1.3"
            />
            <path d="M 0 -20 Q -9 -24 -16 -18" fill="none" stroke={appearance.headgear === 'jurchen_fur_hat' ? '#EDE6D6' : '#D92E1E'} strokeWidth="2.8" strokeLinecap="round" />
          </g>
        ) : appearance.headgear === 'eunuch_feiyu_hat' ? (
          <g>
            <path d="M -18 -7 Q 0 -10 18 -7 L 14 -4 Q 0 -6 -14 -4 Z" fill="#1C1226" stroke="#F4CE74" strokeWidth="1.3" />
            <path d="M -10 -7 C -8 -18, 8 -18, 10 -7 Z" fill="#2A1B3D" stroke="#F4CE74" strokeWidth="1.2" />
            <circle cx="0" cy="-18" r="2.6" fill="#F4CE74" />
          </g>
        ) : appearance.headgear === 'yuan_helmet' ? (
          <g>
            <path d="M -16 -7 Q 0 -11 16 -7 L 12 -4 Q 0 -7 -12 -4 Z" fill="#2A3C4F" stroke="#E3B962" strokeWidth="1" />
            <path d="M -11 -7 C -9 -18, 9 -18, 11 -7 Z" fill="#324B63" stroke="#E3B962" strokeWidth="1" />
            <circle cx="0" cy="-18" r="3" fill="#D12A1D" />
          </g>
        ) : appearance.headgear === 'empress_hair' || appearance.headgear === 'empress_phoenix_crown' ? (
          <g>
            <path d="M -12 -6 C -11 -16, 11 -16, 12 -6 Z" fill="#1D1513" />
            <line x1="-12" y1="-13" x2="12" y2="-11" stroke="#F2CA6E" strokeWidth="2" />
            <circle cx="0" cy="-14" r="3.2" fill="#D42E1F" stroke="#F5D384" strokeWidth="1" />
          </g>
        ) : (
          <g>
            <path d="M -11 -7 C -10 -15, 10 -15, 11 -7 Z" fill="#1E1A18" />
            <rect x="-6" y="-17" width="12" height="6" rx="1.5" fill="#2A2421" stroke="#E0B663" strokeWidth="1.2" />
          </g>
        )}
        <circle cx="-4" cy="0" r="1.4" fill="#1E1815" />
        <circle cx="4" cy="0" r="1.4" fill="#1E1815" />
      </g>

      {/* 高对比度角色军情签 */}
      <g transform="translate(0, 29)">
        <rect
          x={-labelW / 2}
          y="-13.5"
          width={labelW}
          height="27"
          rx="13.5"
          fill={badgeFill}
          stroke={badgeStroke}
          strokeWidth="2"
        />
        <text
          x="0"
          y="5.5"
          textAnchor="middle"
          fill="#FFF8EC"
          fontFamily={FONT_FAMILIES.sans}
          fontSize="15.5"
          fontWeight="bold"
        >
          {activeLabel}
        </text>
      </g>
    </g>
  );
};

/**
 * 精修毛笔渐宽朱砂/苍蓝进军箭矢（告别“红黑铁轨式虚线”，统一全片央视舆图高级质感）
 */
const AtlasBrushstrokeArrow: React.FC<{ arrow: CurvedMarchArrow; frame: number }> = ({ arrow, frame }) => {
  if (frame < arrow.startFrame) return null;
  const rawProg = interpolate(
    frame - arrow.startFrame,
    [0, Math.max(1, arrow.durationFrames)],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const eased = smootherstep(rawProg);
  if (eased <= 0.02) return null;

  const isColdArrow = arrow.color && (arrow.color.startsWith('#4') || arrow.color.startsWith('#3') || arrow.color.startsWith('#5'));
  const bodyColor = arrow.color ?? '#C9281A';
  const edgeColor = isColdArrow ? '#1A2B3C' : '#57120A';
  const glowColor = isColdArrow ? '#CBE4F5' : '#FFF0B8';
  const maxWidth = isColdArrow ? 9.5 : 11.5;

  const steps = 26;
  const leftPts: string[] = [];
  const rightPts: string[] = [];
  const centerPts: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * eased;
    const p = sampleQuadBezier(arrow.from, arrow.ctrl, arrow.to, t);
    const deg = sampleQuadAngle(arrow.from, arrow.ctrl, arrow.to, Math.max(0.01, t));
    const rad = ((deg + 90) * Math.PI) / 180;
    const ratio = i / steps;
    const halfW = (2.4 + ratio * (maxWidth - 2.4)) * 0.5;
    leftPts.push(`${(p.x + Math.cos(rad) * halfW).toFixed(1)},${(p.y + Math.sin(rad) * halfW).toFixed(1)}`);
    rightPts.unshift(`${(p.x - Math.cos(rad) * halfW).toFixed(1)},${(p.y - Math.sin(rad) * halfW).toFixed(1)}`);
    centerPts.push(`${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  }

  const tip = sampleQuadBezier(arrow.from, arrow.ctrl, arrow.to, eased);
  const angle = sampleQuadAngle(arrow.from, arrow.ctrl, arrow.to, Math.max(0.02, eased));
  const polyPoints = [...leftPts, ...rightPts].join(' ');
  const dashFlow = -(frame * 3.0);

  return (
    <g>
      <polygon points={polyPoints} fill="rgba(34, 14, 8, 0.34)" transform="translate(2, 4)" />
      <polygon points={polyPoints} fill={bodyColor} stroke={edgeColor} strokeWidth="2.1" strokeLinejoin="round" />
      <path
        d={centerPts.join(' ')}
        fill="none"
        stroke={glowColor}
        strokeWidth="2.4"
        strokeDasharray="18 24"
        strokeDashoffset={dashFlow}
        strokeLinecap="round"
        opacity="0.86"
      />
      <g transform={`translate(${tip.x}, ${tip.y}) rotate(${angle})`}>
        <polygon
          points="21,0 -12,-13.5 -5,0 -12,13.5"
          fill={glowColor}
          stroke={edgeColor}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <polygon points="14,0 -6,-6.5 -2,0 -6,6.5" fill={bodyColor} opacity="0.72" />
      </g>
    </g>
  );
};

/**
 * 「明史闻」新一代青绿千里江山 · 央视水墨舆图引擎（宋画曲水波纹 + 毛笔渐宽行军箭精修版）
 */
export const QinglvAtlasMap: React.FC<QinglvAtlasMapProps> = ({
  dataset,
  cameraFrom = { x: 0, y: 0, zoom: 1 },
  cameraTo = { x: 0, y: 0, zoom: 1.035 },
  cameraDurationFrames = 300,
  visibleCities,
  marchArrows = [],
  mapUnits = [],
  showLegend = true,
  dimWaterLabelsAfterFrame,
  dimWaterLabelNames = [],
  dimTerritoryLabelIds = [],
}) => {
  const frame = useCurrentFrame();

  const camProgress = interpolate(frame, [0, Math.max(1, cameraDurationFrames)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camEased =
    camProgress < 0.5
      ? 4 * camProgress * camProgress * camProgress
      : 1 - Math.pow(-2 * camProgress + 2, 3) / 2;

  const camX = interpolate(camEased, [0, 1], [cameraFrom.x, cameraTo.x]);
  const camY = interpolate(camEased, [0, 1], [cameraFrom.y, cameraTo.y]);
  const camZoom = interpolate(camEased, [0, 1], [cameraFrom.zoom, cameraTo.zoom]);

  const isYellowMainRiver =
    dataset.id === 'northern-expedition-1368' || dataset.id === 'yellow-river-escape-1370';

  const waveShiftX = (frame * 1.45) % 84;
  const waveShiftY = (frame * 0.32) % 36;
  const seaShiftX = (frame * 0.7) % 64;

  const mainBankColor = isYellowMainRiver ? '#C9AE74' : '#A7BFA8';
  const mainWaterColor = isYellowMainRiver ? '#9C6D32' : '#4A7B8C';
  const mainDeepColor = isYellowMainRiver ? '#7D511E' : '#355E6E';
  const mainWaveStroke = isYellowMainRiver ? '#F5DFB0' : '#D4F0F5';

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#DFD2B5', overflow: 'hidden' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          {/* 海域青绿细波 */}
          <pattern
            id={`qinglvWaves-${dataset.id}`}
            width="64"
            height="28"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${seaShiftX.toFixed(1)}, 0)`}
          >
            <path
              d="M 0 14 Q 16 6 32 14 T 64 14"
              fill="none"
              stroke="#C4E6EE"
              strokeWidth="1.5"
              opacity="0.32"
            />
          </pattern>
          {/* 宋画青绿/浊金曲水波纹（彻底取代机械虚线公路白道！） */}
          <pattern
            id={`songRiverWaves-${dataset.id}`}
            width="84"
            height="36"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${waveShiftX.toFixed(1)}, ${waveShiftY.toFixed(1)}) rotate(-6)`}
          >
            <path
              d="M 0 12 Q 14 4 28 12 T 56 12 T 84 12"
              fill="none"
              stroke={mainWaveStroke}
              strokeWidth="2.1"
              strokeLinecap="round"
              opacity="0.72"
            />
            <path
              d="M -14 26 Q 4 19 22 26 T 58 26 T 94 26"
              fill="none"
              stroke={mainWaveStroke}
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.48"
            />
          </pattern>
          {/* 专属黄河泥沙浑流涡纹与细沙颗粒纹理（与青绿长江形成鲜明黄青双色视觉冲击！） */}
          <pattern
            id={`yellowSiltWaves-${dataset.id}`}
            width="92"
            height="38"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${(frame * 1.85) % 92}, ${(frame * 0.25) % 38}) rotate(-4)`}
          >
            <path
              d="M 0 11 Q 15 3 31 11 T 62 11 T 92 11"
              fill="none"
              stroke="#F3D694"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.72"
            />
            <path
              d="M -12 24 Q 8 17 28 24 T 68 24 T 104 24"
              fill="none"
              stroke="#E5B65C"
              strokeWidth="2.0"
              strokeLinecap="round"
              opacity="0.62"
            />
            <path
              d="M 8 33 Q 24 28 40 33 T 76 33"
              fill="none"
              stroke="#7A4C14"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.45"
            />
            <circle cx="18" cy="17" r="1.4" fill="#F8E4B2" opacity="0.65" />
            <circle cx="48" cy="8" r="1.2" fill="#8C591A" opacity="0.55" />
            <circle cx="72" cy="29" r="1.5" fill="#F5DA9A" opacity="0.58" />
            <circle cx="84" cy="15" r="1.1" fill="#7D4E16" opacity="0.52" />
          </pattern>
          <radialGradient id={`yellowSiltPlume-${dataset.id}`} cx="30%" cy="50%" r="70%">
            <stop offset="0%" stopColor="rgba(196, 143, 58, 0.85)" />
            <stop offset="55%" stopColor="rgba(178, 134, 68, 0.45)" />
            <stop offset="100%" stopColor="rgba(100, 137, 150, 0)" />
          </radialGradient>
          <pattern
            id={`songSubWaves-${dataset.id}`}
            width="68"
            height="28"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${(frame * 1.05) % 68}, 0)`}
          >
            <path
              d="M 0 14 Q 17 7 34 14 T 68 14"
              fill="none"
              stroke="#CAEBF2"
              strokeWidth="1.7"
              strokeLinecap="round"
              opacity="0.58"
            />
          </pattern>
          <radialGradient id={`qinglvPaperVignette-${dataset.id}`} cx="50%" cy="48%" r="64%">
            <stop offset="0%" stopColor="rgba(255, 250, 238, 0.30)" />
            <stop offset="100%" stopColor="rgba(82, 58, 34, 0.34)" />
          </radialGradient>
        </defs>

        <g transform={`translate(960, 540) scale(${camZoom.toFixed(4)}) translate(${-960 - camX}, ${-540 - camY})`}>
          {/* 1. 宣纸古绢底板 */}
          <rect x="-120" y="-120" width="2160" height="1320" fill="#DFD2B5" />

          {/* 2. 各大割据势力真实疆域柔彩水墨晕染 */}
          {dataset.territories.map((t) => (
            <path
              key={t.id}
              d={t.path}
              fill={t.fill}
              stroke={t.stroke}
              strokeWidth="1.5"
              opacity="0.96"
            />
          ))}

          {/* 3. 曲折山川双层古风国界线 */}
          {dataset.borderPaths.map((bp, idx) => (
            <g key={idx}>
              <path
                d={bp}
                fill="none"
                stroke="rgba(255, 245, 224, 0.76)"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <path
                d={bp}
                fill="none"
                stroke="#4A3623"
                strokeWidth="3.5"
                strokeDasharray="16 10"
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* 4. 次级河道与支流（宋画细腻水波纹） */}
          {dataset.secondaryRiverPaths.map((rp, i) => (
            <g key={i}>
              <path d={rp} fill="none" stroke="#A7BFA8" strokeWidth="16" strokeLinecap="round" opacity="0.65" />
              <path d={rp} fill="none" stroke="#4A7B8C" strokeWidth="10" strokeLinecap="round" />
              <path
                d={rp}
                fill="none"
                stroke={`url(#songSubWaves-${dataset.id})`}
                strokeWidth="8.5"
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* 4.5 京杭大运河等古航道细水脉 */}
          {(dataset.canalPaths ?? []).map((cp, i) => (
            <g key={`canal-${i}`} opacity="0.78">
              <path d={cp} fill="none" stroke="#B7C9BD" strokeWidth="9" strokeLinecap="round" />
              <path d={cp} fill="none" stroke="#4F7E8D" strokeWidth="4.6" strokeLinecap="round" />
              <path
                d={cp}
                fill="none"
                stroke="#D8F0F5"
                strokeWidth="1.6"
                strokeDasharray="10 12"
                strokeDashoffset={-(frame * 1.1)}
                strokeLinecap="round"
                opacity="0.7"
              />
            </g>
          ))}

          {/* 5. 磅礴主干长江/大江（宽阔青绿浅滩 + 碧玉主槽 + 深水峡谷航道 + 双层宋画银波！） */}
          {dataset.mainRiverPaths.map((rp, i) => (
            <g key={i}>
              <path d={rp} fill="none" stroke={mainBankColor} strokeWidth="48" strokeLinecap="round" opacity="0.80" />
              <path d={rp} fill="none" stroke={mainWaterColor} strokeWidth="34" strokeLinecap="round" />
              <path d={rp} fill="none" stroke={mainDeepColor} strokeWidth="16" strokeLinecap="round" opacity="0.54" />
              <path
                d={rp}
                fill="none"
                stroke={`url(#songRiverWaves-${dataset.id})`}
                strokeWidth="28"
                strokeLinecap="round"
              />
              {!isYellowMainRiver && (
                <path
                  d={rp}
                  fill="none"
                  stroke="rgba(232, 250, 252, 0.42)"
                  strokeWidth="3.2"
                  strokeDasharray="24 38"
                  strokeDashoffset={-(frame * 2.1)}
                  strokeLinecap="round"
                />
              )}
            </g>
          ))}

          {/* 5.5 专属黄河浊流泥沙河道（宽黄土浅滩 + 赭黄泥沙主槽 + 暗褐滚沙深流 + 流动泥沙涡纹！） */}
          {(dataset.yellowRiverPaths ?? []).map((yp, i) => (
            <g key={`yellow-${i}`}>
              <path d={yp} fill="none" stroke="#E0C68A" strokeWidth="48" strokeLinecap="round" opacity="0.86" />
              <path d={yp} fill="none" stroke="#C48F3A" strokeWidth="34" strokeLinecap="round" />
              <path d={yp} fill="none" stroke="#8F5D1D" strokeWidth="18" strokeLinecap="round" opacity="0.58" />
              <path
                d={yp}
                fill="none"
                stroke={`url(#yellowSiltWaves-${dataset.id})`}
                strokeWidth="30"
                strokeLinecap="round"
              />
              <path
                d={yp}
                fill="none"
                stroke="rgba(248, 224, 166, 0.56)"
                strokeWidth="3.2"
                strokeDasharray="18 28"
                strokeDashoffset={-(frame * 2.6)}
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* 5.8 黄河沙洲与长江江心洲地貌细节 */}
          {(dataset.riverSandbars ?? []).map((sb, idx) => (
            <g
              key={`sb-${idx}`}
              transform={`translate(${sb.x}, ${sb.y}) rotate(${sb.rotate ?? 0})`}
              opacity="0.92"
            >
              <ellipse
                cx="0"
                cy="0"
                rx={sb.rx + 2.5}
                ry={sb.ry + 1.8}
                fill={sb.river === 'yellow' ? 'rgba(238, 212, 148, 0.65)' : 'rgba(182, 210, 192, 0.58)'}
              />
              <ellipse
                cx="0"
                cy="0"
                rx={sb.rx}
                ry={sb.ry}
                fill={sb.river === 'yellow' ? '#D6B676' : '#8EB086'}
                stroke={sb.river === 'yellow' ? '#9C6F2E' : '#4E7358'}
                strokeWidth="1.2"
              />
            </g>
          ))}

          {/* 6. 东海/渤海/黄海海域与江海汇流喇叭口（含黄河渤海浑浊泥沙扇！） */}
          {dataset.seaPath && (
            <g>
              <path d={dataset.seaPath} fill="#648996" />
              <path d={dataset.seaPath} fill={`url(#qinglvWaves-${dataset.id})`} />
              <path d={dataset.seaPath} fill="none" stroke="#B89F72" strokeWidth="7" opacity="0.78" />
              {dataset.yellowRiverEstuaryPath && (
                <>
                  <ellipse
                    cx="1456"
                    cy="414"
                    rx="78"
                    ry="46"
                    transform="rotate(-18 1456 414)"
                    fill={`url(#yellowSiltPlume-${dataset.id})`}
                  />
                  <path
                    d={dataset.yellowRiverEstuaryPath}
                    fill="none"
                    stroke="#C48F3A"
                    strokeWidth="28"
                    strokeLinecap="round"
                    opacity="0.88"
                  />
                  <path
                    d={dataset.yellowRiverEstuaryPath}
                    fill="none"
                    stroke={`url(#yellowSiltWaves-${dataset.id})`}
                    strokeWidth="24"
                    strokeLinecap="round"
                    opacity="0.9"
                  />
                </>
              )}
              {dataset.estuaryBlendPath && (
                <>
                  <path
                    d={dataset.estuaryBlendPath}
                    fill="none"
                    stroke={mainWaterColor}
                    strokeWidth="31"
                    strokeLinecap="round"
                  />
                  <path
                    d={dataset.estuaryBlendPath}
                    fill="none"
                    stroke={`url(#songRiverWaves-${dataset.id})`}
                    strokeWidth="26"
                    strokeLinecap="round"
                    opacity="0.88"
                  />
                </>
              )}
            </g>
          )}

          {/* 7. 标志性大湖 */}
          {dataset.lakePaths.map((lp, idx) => (
            <g key={idx}>
              <path d={lp} fill="#4A7B8C" stroke="#A7BFA8" strokeWidth="5.5" />
              <path d={lp} fill={`url(#qinglvWaves-${dataset.id})`} opacity="0.85" />
            </g>
          ))}

          {/* 8. 水系与海域书法标注（支持在考据卡出现时平滑隐退，零透底穿帮） */}
          {dataset.waterLabels.map((wl) => {
            const shouldDim =
              dimWaterLabelsAfterFrame !== undefined &&
              (dimWaterLabelNames.length === 0 || dimWaterLabelNames.includes(wl.text));
            const dimFactor = shouldDim
              ? interpolate(frame, [dimWaterLabelsAfterFrame - 12, dimWaterLabelsAfterFrame + 4], [1, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : 1;
            const finalOp = (wl.opacity ?? 0.92) * dimFactor;
            if (finalOp <= 0.01) return null;
            const isYellowLabel = wl.text.includes('黄 河');
            return (
              <text
                key={wl.text}
                x={wl.x}
                y={wl.y}
                textAnchor="middle"
                fill="#FAF5E8"
                stroke={isYellowLabel ? '#593610' : '#214552'}
                strokeWidth="4.2"
                paintOrder="stroke"
                fontFamily={FONT_FAMILIES.kaiti}
                fontSize={wl.fontSize ?? 24}
                fontWeight="bold"
                letterSpacing={wl.letterSpacing ?? 6}
                opacity={finalOp}
                transform={wl.rotate ? `rotate(${wl.rotate} ${wl.x} ${wl.y})` : undefined}
              >
                {wl.text}
              </text>
            );
          })}

          {/* 9. 千里江山青绿叠峦手绘山峰 */}
          {dataset.mountains.map((cluster) => (
            <g key={cluster.name} opacity="0.93">
              {cluster.peaks.map((pk, idx) => (
                <g key={idx} transform={`translate(${pk.x}, ${pk.y}) scale(${pk.scale})`}>
                  <path
                    d="M -38 14 Q -18 -20 0 -30 Q 18 -18 38 14 Z"
                    fill="#5E8A6E"
                    stroke="#2E4C3E"
                    strokeWidth="1.6"
                  />
                  <path d="M 0 -30 Q 14 -16 38 14 L 4 14 Q 6 -6 0 -30 Z" fill="#3E6B58" opacity="0.72" />
                  <path d="M -20 14 Q -4 -8 6 -16" fill="none" stroke="#E8D8A8" strokeWidth="1.2" opacity="0.58" />
                </g>
              ))}
              {cluster.labelX && cluster.labelY && (
                <text
                  x={cluster.labelX}
                  y={cluster.labelY}
                  textAnchor="middle"
                  fill="#42503D"
                  stroke="rgba(235, 224, 198, 0.72)"
                  strokeWidth="3.5"
                  paintOrder="stroke"
                  fontFamily={FONT_FAMILIES.kaiti}
                  fontSize="20"
                  fontWeight="bold"
                  letterSpacing="4"
                  opacity="0.92"
                >
                  {cluster.name}
                </text>
              )}
            </g>
          ))}

          {/* 10. 势力大字与篆书圆印水印（支持 dimTerritoryLabelIds 防推镜边缘裁切半截字） */}
          {dataset.territories
            .filter((t) => !dimTerritoryLabelIds.includes(t.id))
            .map((t) => (
            <g key={`label-${t.id}`} transform={`translate(${t.labelX}, ${t.labelY})`}>
              <circle
                cx="-112"
                cy="-6"
                r="24"
                fill={t.stroke}
                opacity="0.2"
                stroke={t.stroke}
                strokeWidth="2"
              />
              <text
                x="-112"
                y="3"
                textAnchor="middle"
                fill={t.textColor}
                fontFamily={FONT_FAMILIES.lishu}
                fontSize="26"
                fontWeight="bold"
              >
                {t.sealChar}
              </text>
              <text
                x="-76"
                y="-4"
                textAnchor="start"
                fill={t.textColor}
                stroke="rgba(250,244,230,0.82)"
                strokeWidth="4"
                paintOrder="stroke"
                fontFamily={FONT_FAMILIES.kaiti}
                fontSize="28"
                fontWeight="bold"
                letterSpacing="2"
              >
                {t.name}
              </text>
              <text
                x="-76"
                y="21"
                textAnchor="start"
                fill={t.textColor}
                fontFamily={FONT_FAMILIES.sans}
                fontSize="16.5"
                fontWeight="bold"
                opacity="0.86"
                letterSpacing="1.5"
              >
                {t.leader}
              </text>
            </g>
          ))}

          {/* 11. 精修毛笔渐宽贝塞尔进军箭矢 */}
          {marchArrows.map((arrow) => (
            <AtlasBrushstrokeArrow key={arrow.id} arrow={arrow} frame={frame} />
          ))}

          {/* 12. 历史城池 2.5D 建筑层 */}
          {visibleCities.map((item) => {
            const node = dataset.cities[item.id];
            if (!node) return null;
            const conqueredProgress =
              item.highlightConqueredAt !== undefined && frame >= item.highlightConqueredAt
                ? Math.min(1, (frame - item.highlightConqueredAt) / 20)
                : 0;

            return (
              <QinglvCityPavilion
                key={item.id}
                city={node}
                enterFrame={item.enterFrame ?? 0}
                overrideName={item.overrideName}
                overrideSubTag={item.overrideSubTag}
                overrideOwner={item.overrideOwner}
                conqueredProgress={conqueredProgress}
              />
            );
          })}

          {/* 13. 双方行军与守城将领动态棋子层 */}
          {mapUnits.map((unit) => (
            <QinglvPawnToken key={unit.id} unit={unit} />
          ))}
        </g>

        {/* 宣纸古画径向温光暗角 */}
        <rect x="0" y="0" width="1920" height="1080" fill={`url(#qinglvPaperVignette-${dataset.id})`} pointerEvents="none" />
      </svg>

      {/* 左下角精致疆域势力图例卡 */}
      {showLegend && dataset.legendItems.length > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 44,
            bottom: 152,
            padding: '10px 20px',
            borderRadius: 10,
            background: 'rgba(246, 238, 220, 0.94)',
            border: '2px solid #7D603D',
            boxShadow: '0 8px 20px rgba(0,0,0,0.36)',
            display: 'flex',
            gap: 18,
            alignItems: 'center',
            zIndex: 52,
          }}
        >
          {dataset.legendItems.map((item) => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  background: item.color,
                  border: '1.5px solid rgba(255,255,255,0.78)',
                  display: 'inline-block',
                }}
              />
              <span
                style={{
                  fontFamily: FONT_FAMILIES.sans,
                  fontSize: 16.5,
                  fontWeight: 700,
                  color: '#2A1F16',
                }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
