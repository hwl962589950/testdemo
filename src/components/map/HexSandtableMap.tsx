import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { resolveCharacterAppearance } from '../../data/characters';
import {
  HexTile,
  hexToPixel,
  JIANGHUAI_HEX_TILES,
  JIANGHUAI_LANDMARKS,
  MapLandmarkNode,
  REGION_STYLE,
} from '../../data/hexMapData';
import { FONT_FAMILIES } from '../../styles/fonts';
import { THEME_PALETTE } from '../../types/schema';

export interface MarchArrow {
  fromId: string;
  toId: string;
  startFrame: number;
  durationFrames: number;
  color?: string;
  label?: string;
}

export interface MapPawnWaypoint {
  landmarkId: string;
  offsetX?: number;
  offsetY?: number;
  startFrame: number;
  arriveFrame: number;
  statusLabel?: string; // 移动期间或刚出现时的军情标签（如 “渡江·徐达”）
  arriveLabel?: string; // 抵达该点停驻后的标签（如 “克集庆·徐达”）
}

export interface MapPawnUnit {
  id: string;
  charId: string;
  skinName?: string;
  role: 'march' | 'defend';
  enterFrame?: number;
  waypoints: MapPawnWaypoint[];
  defeatedAtFrame?: number;
  defeatedLabel?: string;
  flagChar?: string;
}

export interface HexSandtableMapProps {
  cameraFrom: { x: number; y: number; zoom: number };
  cameraTo: { x: number; y: number; zoom: number };
  cameraDurationFrames: number;
  visibleLandmarks: Array<{
    id: string;
    enterFrame?: number;
    overrideName?: string;
    overrideOwner?: string;
    highlightConqueredAt?: number;
  }>;
  marchArrows?: MarchArrow[];
  mapUnits?: MapPawnUnit[];
  conquerRegionAtFrame?: { region: 'huainan' | 'jiangnan'; frame: number; color: string };
}

const HEX_SIZE = 74;

const getHexPoints = (cx: number, cy: number, size: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = ((60 * i - 30) * Math.PI) / 180;
    pts.push(`${(cx + size * Math.cos(angle)).toFixed(1)},${(cy + size * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
};

// 邻接方向 (Pointy-top axial directions)
const HEX_DIRS = [
  { dq: 1, dr: 0, edge: 0 },
  { dq: 0, dr: 1, edge: 1 },
  { dq: -1, dr: 1, edge: 2 },
  { dq: -1, dr: 0, edge: 3 },
  { dq: 0, dr: -1, edge: 4 },
  { dq: 1, dr: -1, edge: 5 },
];

const LandmarkBuilding: React.FC<{
  node: MapLandmarkNode;
  cx: number;
  cy: number;
  enterFrame: number;
  overrideName?: string;
  overrideOwner?: string;
  conqueredProgress: number;
}> = ({ node, cx, cy, enterFrame, overrideName, overrideOwner, conqueredProgress }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < enterFrame) return null;

  const pop = spring({
    frame: frame - enterFrame,
    fps,
    config: { damping: 12, stiffness: 170 },
  });

  const owner = overrideOwner ?? node.ownerTag;
  const name = overrideName ?? node.name;
  const isConquered = conqueredProgress > 0.2;

  return (
    <g transform={`translate(${cx}, ${cy}) scale(${pop})`}>
      {/* 攻克赤红脉冲波 */}
      {conqueredProgress > 0 && conqueredProgress < 1 && (
        <circle
          cx="0"
          cy="-12"
          r={25 + conqueredProgress * 95}
          fill="none"
          stroke="#E03A2B"
          strokeWidth={6 * (1 - conqueredProgress)}
          opacity={1 - conqueredProgress}
        />
      )}

      {/* 顶部黑底金框归属小牌匾（1:1 复刻参考图1“司马氏”屋顶牌） */}
      {owner && (
        <g transform="translate(0, -96)">
          <rect
            x={-Math.max(46, owner.length * 12 + 14)}
            y="-18"
            width={Math.max(92, owner.length * 24 + 28)}
            height="30"
            rx="3"
            fill={isConquered ? '#8F1D14' : '#261D16'}
            stroke="#E3C383"
            strokeWidth="2"
          />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fill="#FFF7E6"
            fontFamily={FONT_FAMILIES.sans}
            fontSize="17"
            fontWeight="bold"
          >
            {owner}
          </text>
        </g>
      )}

      {/* 2.5D 扁平矢量古建筑（复刻参考图1重檐红墙城楼 & 白墙黑瓦寺院） */}
      {node.type === 'temple' ? (
        <g>
          {/* 白墙黛瓦皇觉寺（复刻图1右上坞堡建筑） */}
          <rect x="-46" y="-8" width="92" height="10" rx="2" fill="#B5A68E" />
          <rect x="-36" y="-44" width="72" height="36" fill="#EFE4CE" stroke="#4A3E31" strokeWidth="2" />
          <rect x="-11" y="-32" width="22" height="24" fill="#9E3328" />
          <path d="M -52 -42 L -34 -62 L 34 -62 L 52 -42 Z" fill="#363230" stroke="#EAE0CE" strokeWidth="1.8" />
        </g>
      ) : (
        <g>
          {/* 台基 */}
          <rect x="-62" y="2" width="124" height="11" rx="2" fill="#B8A98F" stroke="#5C4E3A" strokeWidth="1.5" />
          <rect x="-54" y="-7" width="108" height="9" fill="#CFC1A7" />
          {/* 一层朱红宫城墙 */}
          <rect x="-44" y="-40" width="88" height="33" fill="#B82B21" stroke="#3B1812" strokeWidth="2" />
          {[-26, -9, 9, 26].map((px) => (
            <line key={px} x1={px} y1="-39" x2={px} y2="-7" stroke="#E8D2B5" strokeWidth="2.5" />
          ))}
          {/* 一层飞檐 */}
          <path d="M -60 -38 Q -45 -52 -36 -52 L 36 -52 Q 45 -52 60 -38 Z" fill="#2C3036" stroke="#CAD2DB" strokeWidth="1.5" />
          {/* 二层重檐主楼 */}
          <rect x="-28" y="-70" width="56" height="19" fill="#C73228" stroke="#3B1812" strokeWidth="1.8" />
          <rect x="-10" y="-64" width="20" height="9" fill="#303842" stroke="#E5C07B" strokeWidth="1.5" />
          <path d="M -42 -68 Q -28 -84 -18 -82 L 18 -82 Q 28 -84 42 -68 Z" fill="#2C3036" stroke="#CAD2DB" strokeWidth="1.5" />
          <circle cx="0" cy="-86" r="4.5" fill="#E6BC5C" />
        </g>
      )}

      {/* 底部圆角地名铭牌（复刻参考图1“河内郡·温县”地名签） */}
      <g transform="translate(0, 32)">
        <rect
          x={-Math.max(58, name.length * 13 + 18)}
          y="-18"
          width={Math.max(116, name.length * 26 + 36)}
          height="36"
          rx="8"
          fill="rgba(34, 26, 20, 0.9)"
          stroke="rgba(218, 200, 172, 0.78)"
          strokeWidth="2"
        />
        <text
          x="0"
          y="7"
          textAnchor="middle"
          fill="#FAF6EE"
          fontFamily={FONT_FAMILIES.sans}
          fontSize="22"
          fontWeight="bold"
          letterSpacing="1.5"
        >
          {name}
        </text>
      </g>
    </g>
  );
};

/**
 * 沙盘行军/守城人物棋子徽章（实时跟随箭头演武移动，清晰标识谁在行军、谁在守城、谁被击溃）
 */
const MapUnitToken: React.FC<{ unit: MapPawnUnit }> = ({ unit }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enterFrame = unit.enterFrame ?? 0;
  if (frame < enterFrame || unit.waypoints.length === 0) return null;

  const { profile, appearance } = resolveCharacterAppearance(unit.charId, unit.skinName);
  const palette = THEME_PALETTE[appearance.faction];

  const resolvePos = (wp: MapPawnWaypoint) => {
    const node = JIANGHUAI_LANDMARKS[wp.landmarkId];
    if (!node) return { x: 0, y: 0 };
    const p = hexToPixel(node.q, node.r, HEX_SIZE);
    return { x: p.x + (wp.offsetX ?? 0), y: p.y + (wp.offsetY ?? 0) };
  };

  let curPos = resolvePos(unit.waypoints[0]);
  let activeLabel = unit.waypoints[0].statusLabel ?? profile.name;
  let isMoving = false;
  let moveDir = 1;

  for (let i = 0; i < unit.waypoints.length; i++) {
    const wp = unit.waypoints[i];
    if (i === 0) {
      curPos = resolvePos(wp);
      activeLabel =
        frame >= wp.arriveFrame && wp.arriveLabel
          ? wp.arriveLabel
          : (wp.statusLabel ?? profile.name);
      continue;
    }
    if (frame < wp.startFrame) break;

    const fromPos = resolvePos(unit.waypoints[i - 1]);
    const toPos = resolvePos(wp);
    if (toPos.x !== fromPos.x) moveDir = toPos.x >= fromPos.x ? 1 : -1;

    if (frame < wp.arriveFrame) {
      const t = interpolate(frame, [wp.startFrame, Math.max(wp.startFrame + 1, wp.arriveFrame)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const eased = t * t * (3 - 2 * t);
      curPos = {
        x: interpolate(eased, [0, 1], [fromPos.x, toPos.x]),
        y: interpolate(eased, [0, 1], [fromPos.y, toPos.y]),
      };
      activeLabel = wp.statusLabel ?? activeLabel;
      isMoving = true;
      break;
    } else {
      curPos = toPos;
      activeLabel = wp.arriveLabel ?? wp.statusLabel ?? activeLabel;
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

  // 行军颠簸感 / 战败受击微震
  const gallopY = isMoving ? -Math.abs(Math.sin(frame * 0.45)) * 7 : Math.sin(frame * 0.08 + unit.id.length) * 1.6;
  const defeatShakeX =
    isDefeated && defeatAge < 12 ? Math.sin(defeatAge * 2.4) * (1 - defeatAge / 12) * 8 : 0;
  const defeatShockProg = isDefeated && defeatAge < 20 ? defeatAge / 20 : 0;

  const flagWave = Math.sin(frame * (isMoving ? 0.42 : 0.14) + unit.id.length) * 4;
  const ringPulse = 1 + 0.14 * Math.sin(frame * 0.16);
  const labelWidth = Math.max(108, activeLabel.length * 19 + 26);

  const badgeFill = isDefeated ? '#3A3634' : palette.plaqueBgStart;
  const badgeStroke = isDefeated ? '#9C948C' : palette.plaqueBorder;
  const skinColor = appearance.skinTone ?? '#E3BC9A';

  return (
    <g
      transform={`translate(${curPos.x + defeatShakeX}, ${curPos.y + gallopY}) scale(${pop})`}
      opacity={isDefeated ? 0.78 : 1}
    >
      {/* 战败受击赤金冲击波 */}
      {defeatShockProg > 0 && defeatShockProg < 1 && (
        <g>
          <circle
            cx="0"
            cy="-16"
            r={24 + defeatShockProg * 68}
            fill="none"
            stroke="#FF9642"
            strokeWidth={5 * (1 - defeatShockProg)}
            opacity={1 - defeatShockProg}
          />
          <line
            x1={-26 - defeatShockProg * 14}
            y1={-42 - defeatShockProg * 14}
            x2={26 + defeatShockProg * 14}
            y2={10 + defeatShockProg * 14}
            stroke="#FFE5A3"
            strokeWidth={4 * (1 - defeatShockProg)}
            opacity={1 - defeatShockProg}
          />
          <line
            x1={26 + defeatShockProg * 14}
            y1={-42 - defeatShockProg * 14}
            x2={-26 - defeatShockProg * 14}
            y2={10 + defeatShockProg * 14}
            stroke="#FFE5A3"
            strokeWidth={4 * (1 - defeatShockProg)}
            opacity={1 - defeatShockProg}
          />
        </g>
      )}

      {/* 地面投影与行军/守城阵营光圈 */}
      <ellipse cx="0" cy="22" rx="34" ry="11" fill="rgba(0,0,0,0.46)" />
      {!isDefeated && (
        <ellipse
          cx="0"
          cy="18"
          rx={32 * (isMoving ? ringPulse : 1)}
          ry={10 * (isMoving ? ringPulse : 1)}
          fill="none"
          stroke={unit.role === 'march' ? '#F5C45E' : badgeStroke}
          strokeWidth={isMoving ? 3 : 2}
          strokeDasharray={unit.role === 'defend' ? '7 4' : undefined}
          opacity={isMoving ? 0.92 : 0.7}
        />
      )}

      {/* 背后飘扬军旗（清晰区分阵营帅字） */}
      {unit.flagChar && (
        <g transform={`translate(${moveDir * -24}, -16)`}>
          <line x1="0" y1="24" x2="0" y2="-46" stroke="#D9B15F" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="0" cy="-48" r="3.5" fill="#F2CF82" />
          <path
            d={`M 0 -44 Q ${-moveDir * 18} ${-38 + flagWave} ${-moveDir * 38} ${-33 + flagWave * 0.7} L ${-moveDir * 30} ${-19 + flagWave * 0.5} Q ${-moveDir * 14} ${-17 + flagWave * 0.3} 0 -14 Z`}
            fill={isDefeated ? '#4A4542' : palette.baseTop}
            stroke="#F2D496"
            strokeWidth="1.6"
          />
          <text
            x={-moveDir * 16}
            y={-23 + flagWave * 0.4}
            textAnchor="middle"
            fill="#FFF7E6"
            fontFamily={FONT_FAMILIES.kaiti}
            fontSize="16"
            fontWeight="bold"
          >
            {unit.flagChar}
          </text>
        </g>
      )}

      {/* 圆形微缩人物头像战棋圆章 */}
      <g
        transform="translate(0, -16)"
        style={{ filter: isDefeated ? 'grayscale(0.9)' : undefined }}
      >
        <circle cx="0" cy="0" r="32" fill={palette.baseSide} stroke="#24160E" strokeWidth="3.5" />
        <circle cx="0" cy="0" r="27" fill={palette.baseTop} stroke="#F3D69A" strokeWidth="2.4" />
        {/* 胸甲与肩部 */}
        <path d="M -18 20 Q 0 5 18 20 A 26 26 0 0 1 -18 20 Z" fill={appearance.robePrimaryColor} />
        {/* 脸部 */}
        <circle cx="0" cy="-2" r="12.5" fill={skinColor} stroke="#362418" strokeWidth="1.2" />
        {/* 头盔 / 冠式 */}
        {appearance.headgear === 'ming_helmet' ? (
          <g>
            <path d="M -14 -7 C -12 -21, 12 -21, 14 -7 Z" fill="#596673" stroke="#22282E" strokeWidth="1.4" />
            <rect x="-15" y="-8" width="30" height="3.5" rx="1.5" fill="#E3B962" />
            <circle cx="0" cy="-21" r="4.2" fill="#D12A1D" />
          </g>
        ) : (
          <g>
            <path d="M -13 -8 C -12 -18, 12 -18, 13 -8 Z" fill="#1E1A18" />
            <rect x="-7" y="-20" width="14" height="7" rx="2" fill="#2A2421" stroke="#E0B663" strokeWidth="1.4" />
            <circle cx="0" cy="-22" r="3" fill="#C92A1D" />
          </g>
        )}
        {/* 眉眼与短髭 */}
        <path d="M -7 -3 L -2 -2 M 7 -3 L 2 -2" stroke="#1E1815" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="-4.5" cy="0.5" r="1.5" fill="#1E1815" />
        <circle cx="4.5" cy="0.5" r="1.5" fill="#1E1815" />
        {appearance.beard !== 'none' && (
          <path d="M -6 5 Q 0 3 6 5" stroke="#1F1A17" strokeWidth="2" fill="none" strokeLinecap="round" />
        )}
      </g>

      {/* 底部高对比度行军/守城军情角色签 */}
      <g transform="translate(0, 34)">
        <rect
          x={-labelWidth / 2}
          y="-15"
          width={labelWidth}
          height="30"
          rx="15"
          fill={badgeFill}
          stroke={badgeStroke}
          strokeWidth="2.2"
        />
        <text
          x="0"
          y="6"
          textAnchor="middle"
          fill="#FFF8EC"
          fontFamily={FONT_FAMILIES.sans}
          fontSize="17"
          fontWeight="bold"
          letterSpacing="1"
        >
          {activeLabel}
        </text>
      </g>
    </g>
  );
};

export const HexSandtableMap: React.FC<HexSandtableMapProps> = ({
  cameraFrom,
  cameraTo,
  cameraDurationFrames,
  visibleLandmarks,
  marchArrows = [],
  mapUnits = [],
}) => {
  const frame = useCurrentFrame();

  const camProgress = interpolate(frame, [0, Math.max(1, cameraDurationFrames)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Smooth cubic ease in-out
  const eased =
    camProgress < 0.5
      ? 4 * camProgress * camProgress * camProgress
      : 1 - Math.pow(-2 * camProgress + 2, 3) / 2;

  const camX = interpolate(eased, [0, 1], [cameraFrom.x, cameraTo.x]);
  const camY = interpolate(eased, [0, 1], [cameraFrom.y, cameraTo.y]);
  const camZoom = interpolate(eased, [0, 1], [cameraFrom.zoom, cameraTo.zoom]);

  const tileLookup = new Map<string, HexTile['region']>();
  JIANGHUAI_HEX_TILES.forEach((t) => tileLookup.set(`${t.q},${t.r}`, t.region));

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#3A2C20', overflow: 'hidden' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <radialGradient id="mapWarmLight" cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor="rgba(255,236,200,0.16)" />
            <stop offset="100%" stopColor="rgba(18,12,8,0.48)" />
          </radialGradient>
        </defs>

        <g transform={`translate(960, 540) scale(${camZoom}) translate(${-camX}, ${-camY})`}>
          {/* 1. 蜂窝州域底块 */}
          {JIANGHUAI_HEX_TILES.map((tile) => {
            const { x, y } = hexToPixel(tile.q, tile.r, HEX_SIZE);
            const style = REGION_STYLE[tile.region];
            return (
              <polygon
                key={`${tile.q},${tile.r}`}
                points={getHexPoints(x, y, HEX_SIZE - 0.6)}
                fill={style.fill}
                stroke="rgba(42, 28, 16, 0.28)"
                strokeWidth="1.6"
              />
            );
          })}

          {/* 2. 州域交界立体斜角高光与深沟边界（复刻参考图1凹凸战棋板块边界！） */}
          {JIANGHUAI_HEX_TILES.map((tile) => {
            const { x, y } = hexToPixel(tile.q, tile.r, HEX_SIZE);
            return HEX_DIRS.map((dir) => {
              const neighborRegion = tileLookup.get(`${tile.q + dir.dq},${tile.r + dir.dr}`);
              if (!neighborRegion || neighborRegion === tile.region) return null;

              const a1 = ((60 * dir.edge - 30) * Math.PI) / 180;
              const a2 = ((60 * (dir.edge + 1) - 30) * Math.PI) / 180;
              const x1 = x + HEX_SIZE * Math.cos(a1);
              const y1 = y + HEX_SIZE * Math.sin(a1);
              const x2 = x + HEX_SIZE * Math.cos(a2);
              const y2 = y + HEX_SIZE * Math.sin(a2);

              return (
                <g key={`b-${tile.q}-${tile.r}-${dir.edge}`}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#2B1D12"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <line
                    x1={x1}
                    y1={y1 - 1.5}
                    x2={x2}
                    y2={y2 - 1.5}
                    stroke="rgba(245, 226, 195, 0.42)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </g>
              );
            });
          })}

          {/* 3. 行省州域古风白字黑描边水印标签（复刻参考图1“并州”“兖州”“司隶”） */}
          {Object.entries(REGION_STYLE).map(([key, st]) => {
            if (!st.label || st.labelQ === undefined || st.labelR === undefined) return null;
            const { x, y } = hexToPixel(st.labelQ, st.labelR, HEX_SIZE);
            return (
              <text
                key={key}
                x={x}
                y={y}
                textAnchor="middle"
                fill="#EDE5D8"
                stroke="#2B1F16"
                strokeWidth="5"
                paintOrder="stroke"
                fontFamily={FONT_FAMILIES.sans}
                fontSize="26"
                fontWeight="bold"
                letterSpacing="3"
                opacity="0.88"
              >
                {st.label}
              </text>
            );
          })}

          {/* 4. 动态军事进军路线箭头（渡江东进 / 南略淮西） */}
          {marchArrows.map((arrow, idx) => {
            const fromNode = JIANGHUAI_LANDMARKS[arrow.fromId];
            const toNode = JIANGHUAI_LANDMARKS[arrow.toId];
            if (!fromNode || !toNode || frame < arrow.startFrame) return null;

            const p1 = hexToPixel(fromNode.q, fromNode.r, HEX_SIZE);
            const p2 = hexToPixel(toNode.q, toNode.r, HEX_SIZE);
            const prog = interpolate(
              frame - arrow.startFrame,
              [0, Math.max(1, arrow.durationFrames)],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );

            const curX = interpolate(prog, [0, 1], [p1.x, p2.x]);
            const curY = interpolate(prog, [0, 1], [p1.y, p2.y]);
            const angle = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
            const color = arrow.color ?? '#D92B1E';

            return (
              <g key={idx}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={curX}
                  y2={curY}
                  stroke="#2B0E0A"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={curX}
                  y2={curY}
                  stroke={color}
                  strokeWidth="9"
                  strokeDasharray="18 10"
                  strokeLinecap="round"
                />
                <g transform={`translate(${curX}, ${curY}) rotate(${angle})`}>
                  <polygon points="18,0 -12,-14 -6,0 -12,14" fill="#FFE7BA" stroke="#7A140C" strokeWidth="2.5" />
                </g>
              </g>
            );
          })}

          {/* 5. 城池与寺院 2.5D 地标层 */}
          {visibleLandmarks.map((item) => {
            const node = JIANGHUAI_LANDMARKS[item.id];
            if (!node) return null;
            const { x, y } = hexToPixel(node.q, node.r, HEX_SIZE);
            const conqueredProgress =
              item.highlightConqueredAt !== undefined && frame >= item.highlightConqueredAt
                ? Math.min(1, (frame - item.highlightConqueredAt) / 20)
                : 0;

            return (
              <LandmarkBuilding
                key={item.id}
                node={node}
                cx={x}
                cy={y}
                enterFrame={item.enterFrame ?? 0}
                overrideName={item.overrideName}
                overrideOwner={item.overrideOwner}
                conqueredProgress={conqueredProgress}
              />
            );
          })}

          {/* 6. 沙盘行军与守城人物棋子层（位于城池上方，动态跟随箭头移动） */}
          {mapUnits.map((unit) => (
            <MapUnitToken key={unit.id} unit={unit} />
          ))}
        </g>

        {/* 沙盘顶部柔光暗角层 */}
        <rect x="0" y="0" width="1920" height="1080" fill="url(#mapWarmLight)" pointerEvents="none" />
      </svg>
    </div>
  );
};
