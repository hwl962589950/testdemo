import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_FAMILIES } from '../../styles/fonts';

/**
 * 场景母版 B 背景：暗房锥形聚光灯 + 右侧巨型官印（100% 向下兼容 Ep01，新增 vividSeal 终章高对比朱砂亮印模式）
 */
export const SpotlightStage: React.FC<{
  giantSealTopText: string;
  giantSealBottomText: string;
  sealEnterFrame?: number;
  vividSeal?: boolean;
}> = ({ giantSealTopText, giantSealBottomText, sealEnterFrame = 18, vividSeal = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sealPop = spring({
    frame: Math.max(0, frame - sealEnterFrame),
    fps,
    config: { damping: 8.6, stiffness: 220, mass: 0.76 },
  });
  const sealRingT =
    frame >= sealEnterFrame ? Math.min(1, (frame - sealEnterFrame) / 22) : 0;

  const lightPulse = 0.94 + 0.06 * Math.sin(frame * 0.05);

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#261B13', overflow: 'hidden' }}>
      {/* 舞台地平线与台面微反光 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 255,
          background: 'linear-gradient(180deg, #33251A 0%, #1C130D 100%)',
          borderTop: '2px solid rgba(255, 228, 185, 0.08)',
        }}
      />

      {/* 顶部柔和锥形聚光灯束 */}
      <svg width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="centerSpot" cx="46%" cy="56%" r="44%">
            <stop offset="0%" stopColor={`rgba(235, 206, 162, ${0.32 * lightPulse})`} />
            <stop offset="55%" stopColor={`rgba(168, 136, 96, ${0.12 * lightPulse})`} />
            <stop offset="100%" stopColor="rgba(28, 19, 13, 0)" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="1920" height="1080" fill="url(#centerSpot)" />
      </svg>

      {/* 右侧巨型官印/玉玺（vividSeal=true 时呈高对比朱砂亮金质感 + 落印金环冲击波！） */}
      {frame >= sealEnterFrame && vividSeal && sealRingT > 0.02 && sealRingT < 0.98 && (
        <div
          style={{
            position: 'absolute',
            right: 421,
            top: 526,
            width: 340 + sealRingT * 380,
            height: 340 + sealRingT * 380,
            borderRadius: '50%',
            transform: 'translate(50%, -50%)',
            border: `5px solid rgba(247, 210, 122, ${((1 - sealRingT) * 0.85).toFixed(3)})`,
            boxShadow: `0 0 28px rgba(242, 184, 72, ${((1 - sealRingT) * 0.45).toFixed(3)})`,
            pointerEvents: 'none',
          }}
        />
      )}
      {frame >= sealEnterFrame && (
        <div
          style={{
            position: 'absolute',
            right: 225,
            top: 320,
            width: 392,
            height: 412,
            borderRadius: 28,
            background: vividSeal
              ? 'linear-gradient(145deg, rgba(196, 40, 26, 0.92) 0%, rgba(128, 18, 12, 0.95) 100%)'
              : 'rgba(138, 48, 38, 0.24)',
            border: vividSeal
              ? '10px solid #F0C770'
              : '14px solid rgba(196, 148, 92, 0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `rotate(4.5deg) scale(${interpolate(sealPop, [0, 1], [1.42, 1])})`,
            opacity: vividSeal ? Math.min(1, sealPop * 1.4) * 0.96 : Math.min(1, sealPop * 1.4) * 0.85,
            boxShadow: vividSeal
              ? '0 26px 64px rgba(0,0,0,0.58), 0 0 68px rgba(235, 168, 72, 0.34)'
              : '0 24px 50px rgba(0,0,0,0.35)',
          }}
        >
          <div
            style={{
              width: 332,
              height: 352,
              borderRadius: 16,
              border: vividSeal
                ? '5px solid rgba(255, 232, 178, 0.82)'
                : '7px solid rgba(235, 208, 168, 0.26)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              color: vividSeal ? '#FFF4D8' : 'rgba(245, 226, 195, 0.32)',
              fontFamily: vividSeal ? FONT_FAMILIES.kaiti : FONT_FAMILIES.lishu,
              fontSize: vividSeal ? 126 : 132,
              lineHeight: 1.1,
              fontWeight: 700,
              textShadow: vividSeal ? '0 4px 12px rgba(72, 10, 6, 0.72)' : 'none',
            }}
          >
            <span>{giantSealTopText}</span>
            <span>{giantSealBottomText}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export type CourtHallVariant = 'default' | 'war_council' | 'imperial_court' | 'mourning_hall';

/**
 * 场景母版 C 背景：古风朝堂/帅帐大殿（支持 4 种场景变体，default 100% 向下兼容 Ep01）
 */
export const CourtHallStage: React.FC<{ variant?: CourtHallVariant; showForegroundParallax?: boolean }> = ({
  variant = 'default',
  showForegroundParallax = true,
}) => {
  const frame = useCurrentFrame();
  const rayBreath = 0.84 + 0.16 * Math.sin(frame * 0.045);
  const rayDriftX = Math.sin(frame * 0.024) * 52;
  const rayAngleShift = Math.sin(frame * 0.018) * 28;
  const lanternSwing = Math.sin(frame * 0.065) * 4.5;
  const lanternPulse = 0.88 + 0.18 * Math.sin(frame * 0.24);
  const fgShiftX = Math.sin(frame * 0.025) * 18;
  const isMourning = variant === 'mourning_hall';
  const isImperial = variant === 'imperial_court';
  const isWarCouncil = variant === 'war_council';

  return (
    <div style={{ position: 'absolute', inset: 0, background: isMourning ? '#251D1A' : '#382318', overflow: 'hidden' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id={`hallWall-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isMourning ? '#26201D' : isImperial ? '#462617' : '#3B2418'} />
            <stop offset="100%" stopColor={isMourning ? '#3B322C' : isImperial ? '#633820' : '#523524'} />
          </linearGradient>
          <linearGradient id={`hallFloor-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isMourning ? '#493D34' : '#5E432C'} />
            <stop offset="100%" stopColor={isMourning ? '#29211C' : '#382618'} />
          </linearGradient>
          <linearGradient id={`godRay-${variant}`} x1="0" y1="0" x2="0.6" y2="1">
            <stop
              offset="0%"
              stopColor={
                isMourning
                  ? 'rgba(220, 224, 232, 0.14)'
                  : isImperial
                    ? 'rgba(255, 232, 168, 0.30)'
                    : 'rgba(255, 228, 178, 0.24)'
              }
            />
            <stop
              offset="65%"
              stopColor={isMourning ? 'rgba(200, 206, 216, 0.05)' : 'rgba(255, 214, 150, 0.08)'}
            />
            <stop offset="100%" stopColor="rgba(255, 214, 150, 0)" />
          </linearGradient>
        </defs>

        {/* 后殿背景墙 */}
        <rect x="0" y="0" width="1920" height="605" fill={`url(#hallWall-${variant})`} />
        {/* 横梁彩画金线 */}
        <rect x="0" y="138" width="1920" height="32" fill={isMourning ? '#4E443A' : '#6E5233'} stroke="#9C7A4C" strokeWidth="2" />
        <rect x="0" y="146" width="1920" height="14" fill={isMourning ? '#2F3638' : '#2E4A3E'} opacity="0.7" />

        {/* 中央雕花格子门扇 / 奉天殿鎏金龙屏风 */}
        <g transform="translate(690, 235)">
          <rect x="0" y="0" width="540" height="370" fill="#291B12" stroke="#AD8B57" strokeWidth="4" />
          {[0, 1, 2, 3].map((doorIdx) => {
            const dx = 14 + doorIdx * 130;
            return (
              <g key={doorIdx} transform={`translate(${dx}, 14)`}>
                <rect x="0" y="0" width="122" height="240" fill={isImperial ? '#4A2B16' : '#3B291B'} stroke="#9E7E4E" strokeWidth="2" />
                {[30, 60, 90].map((gx) => (
                  <line key={gx} x1={gx} y1="0" x2={gx} y2="240" stroke="#8C6E42" strokeWidth="1.5" />
                ))}
                {[40, 80, 120, 160, 200].map((gy) => (
                  <line key={gy} x1="0" y1={gy} x2="122" y2={gy} stroke="#8C6E42" strokeWidth="1.5" />
                ))}
                <rect x="0" y="252" width="122" height="92" fill="#332216" stroke="#9E7E4E" strokeWidth="2" />
              </g>
            );
          })}
          {/* 奉天殿封赏专属：中央金箔雕龙屏风纹饰 */}
          {isImperial && (
            <g opacity="0.55">
              <rect x="115" y="42" width="310" height="295" rx="6" fill="rgba(168, 108, 28, 0.25)" stroke="#F0C76B" strokeWidth="3.5" />
              <circle cx="270" cy="175" r="78" fill="none" stroke="#F4D388" strokeWidth="3" strokeDasharray="10 6" />
              <path d="M 218 178 C 228 128, 312 128, 322 178 C 312 222, 238 220, 255 178" fill="none" stroke="#FFE49E" strokeWidth="4.5" strokeLinecap="round" />
            </g>
          )}
          {/* 帅帐议兵专属：中景大明舆图挂轴 */}
          {isWarCouncil && (
            <g transform="translate(105, 38)">
              <rect x="0" y="0" width="330" height="240" rx="4" fill="#D4C29C" stroke="#593B1F" strokeWidth="4" opacity="0.82" />
              <path d="M 30 165 Q 110 130 190 148 T 305 110" fill="none" stroke="#4D7885" strokeWidth="6" opacity="0.7" />
              <path d="M 165 205 Q 190 150 235 88" fill="none" stroke="#B8291E" strokeWidth="4.5" strokeDasharray="9 6" />
              <circle cx="235" cy="88" r="8" fill="#B8291E" />
              <text x="165" y="42" textAnchor="middle" fill="#4D2B16" fontFamily={FONT_FAMILIES.kaiti} fontSize="24" fontWeight="bold" letterSpacing="6">
                北伐中原舆图
              </text>
            </g>
          )}
        </g>

        {/* 两侧对称朱红大殿立柱（辍朝哀悼变体时悬素白哀帛） */}
        {[120, 430, 1430, 1740].map((px) => (
          <g key={px}>
            <rect x={px - 32} y="168" width="64" height="438" fill={isMourning ? '#5E241E' : '#8F261B'} stroke="#4D120C" strokeWidth="2" />
            <rect x={px - 22} y="168" width="14" height="438" fill="rgba(255,190,160,0.14)" />
            <rect x={px - 42} y="594" width="84" height="18" rx="4" fill="#9E8256" />
            {isMourning && (
              <path
                d={`M ${px - 36} 185 Q ${px} 214 ${px + 36} 185 L ${px + 34} 238 Q ${px} 260 ${px - 34} 238 Z`}
                fill="rgba(232, 226, 214, 0.65)"
                stroke="#A89F92"
                strokeWidth="1.6"
              />
            )}
          </g>
        ))}

        {/* 帅帐议兵两侧赤红帅旗 */}
        {isWarCouncil && (
          <g opacity="0.86">
            <path d="M 480 210 L 580 210 L 566 435 L 530 400 L 494 435 Z" fill="#8C1E14" stroke="#E0B660" strokeWidth="3" />
            <text x="530" y="318" textAnchor="middle" fill="#FAF0D8" fontFamily={FONT_FAMILIES.lishu} fontSize="54" fontWeight="bold">明</text>
            <path d="M 1340 210 L 1440 210 L 1426 435 L 1390 400 L 1354 435 Z" fill="#8C1E14" stroke="#E0B660" strokeWidth="3" />
            <text x="1390" y="318" textAnchor="middle" fill="#FAF0D8" fontFamily={FONT_FAMILIES.lishu} fontSize="54" fontWeight="bold">帅</text>
          </g>
        )}

        {/* 左右暖光宫灯（4.5° 自然微风摆动 + 脉冲暖光灯晕） */}
        {[275, 1605].map((lx, idx) => (
          <g key={lx} transform={`translate(${lx}, 170) rotate(${(idx === 0 ? lanternSwing : -lanternSwing).toFixed(2)})`}>
            <circle
              cx="0"
              cy="84"
              r={84 * lanternPulse}
              fill={isMourning ? 'rgba(220, 230, 240, 0.16)' : 'rgba(255, 186, 86, 0.24)'}
            />
            <line x1="0" y1="0" x2="0" y2="28" stroke="#D4AF63" strokeWidth="3" />
            <rect x="-22" y="26" width="44" height="10" rx="3" fill="#D4AF63" />
            <ellipse cx="0" cy="84" rx="46" ry="54" fill={isMourning ? '#CFC7B8' : '#C94B2C'} />
            <ellipse cx="0" cy="84" rx="32" ry="44" fill={isMourning ? '#F0ECE2' : '#E8AD5A'} opacity={0.86 + 0.12 * lanternPulse} />
            <rect x="-20" y="134" width="40" height="10" rx="3" fill="#D4AF63" />
          </g>
        ))}

        {/* 透视方砖大殿地面 + 中央丹陛台阶 */}
        <rect x="0" y="606" width="1920" height="474" fill={`url(#hallFloor-${variant})`} />
        <line x1="0" y1="606" x2="1920" y2="606" stroke="#B8965E" strokeWidth="3" />

        {[645, 695, 758, 838, 940, 1060].map((fy) => (
          <line key={fy} x1="0" y1={fy} x2="1920" y2={fy} stroke="rgba(35, 22, 12, 0.36)" strokeWidth="2" />
        ))}
        {[-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((idx) => (
          <line
            key={idx}
            x1={960 + idx * 115}
            y1="606"
            x2={960 + idx * 290}
            y2="1080"
            stroke="rgba(35, 22, 12, 0.32)"
            strokeWidth="2"
          />
        ))}

        {/* 中央三层御阶台基 */}
        <polygon points="650,606 1270,606 1310,655 610,655" fill="#785A3C" stroke="#4A3522" strokeWidth="2" />
        <polygon points="620,655 1300,655 1345,705 575,705" fill="#6B4F34" stroke="#4A3522" strokeWidth="2" />

        {/* 奉天殿专属：丹陛鎏金御道红毯 */}
        {isImperial && (
          <polygon
            points="780,606 1140,606 1245,1080 675,1080"
            fill="rgba(156, 28, 20, 0.42)"
            stroke="rgba(242, 204, 118, 0.55)"
            strokeWidth="3"
          />
        )}

        {/* 帅帐议兵专属：中景沙盘木案 */}
        {isWarCouncil && (
          <g transform="translate(960, 684)">
            <polygon points="-240,-24 240,-24 274,26 -274,26" fill="#52351F" stroke="#C99E59" strokeWidth="3" />
            <polygon points="-216,-16 216,-16 244,18 -244,18" fill="#C9BA97" opacity="0.88" />
            <path d="M -165 4 Q -60 -10 55 2 T 185 -4" fill="none" stroke="#4D7885" strokeWidth="4" />
            <rect x="-266" y="26" width="532" height="16" fill="#3B2313" stroke="#9C743B" strokeWidth="2" />
          </g>
        )}

        {/* 左上角动态扫移丁达尔体积光束 + 30 颗分层纵深飘浮金尘 */}
        <g opacity={rayBreath}>
          <polygon
            points={`${80 + rayDriftX},0 ${300 + rayDriftX},0 ${780 + rayDriftX + rayAngleShift},1080 ${410 + rayDriftX + rayAngleShift},1080`}
            fill={`url(#godRay-${variant})`}
          />
          <polygon
            points={`${370 + rayDriftX * 0.8},0 ${535 + rayDriftX * 0.8},0 ${1060 + rayDriftX * 0.8 + rayAngleShift},1080 ${790 + rayDriftX * 0.8 + rayAngleShift},1080`}
            fill={`url(#godRay-${variant})`}
          />
        </g>
        <g pointerEvents="none">
          {Array.from({ length: 30 }).map((_, idx) => {
            const isFront = idx % 3 === 0;
            const speedX = isFront ? 1.55 : idx % 2 === 0 ? 0.85 : 0.45;
            const speedY = isFront ? -0.78 : -0.36;
            const cx = ((idx * 137 + frame * speedX) % 1980) - 30;
            const cy = ((idx * 91 + 1080 + frame * speedY) % 980) + 50;
            const radius = isFront ? 3.8 + (idx % 2) * 1.4 : 1.7 + (idx % 2) * 0.8;
            const alpha = (isFront ? 0.46 : 0.24) * (0.62 + 0.38 * Math.sin(frame * 0.09 + idx));
            return (
              <circle
                key={`hall-dust-${idx}`}
                cx={cx}
                cy={cy}
                r={radius}
                fill={isMourning ? '#E4EEF8' : '#FFE4A6'}
                opacity={alpha}
              />
            );
          })}
        </g>

        {/* 最左右边缘微动暗角前景柱影/檐角（拉出前景—中景—远景三层空间纵深！） */}
        {showForegroundParallax && (
          <g pointerEvents="none" opacity="0.62">
            <rect x={-26 - fgShiftX} y="0" width="66" height="1080" fill="#120906" />
            <rect x={40 - fgShiftX} y="0" width="22" height="1080" fill="rgba(18, 9, 6, 0.36)" />
            <rect x={1880 + fgShiftX} y="0" width="66" height="1080" fill="#120906" />
            <rect x={1858 + fgShiftX} y="0" width="22" height="1080" fill="rgba(18, 9, 6, 0.36)" />
          </g>
        )}
      </svg>
    </div>
  );
};

/**
 * 场景母版 D：黄金 5 秒「御赐蒸鹅悬案 -> 破谣反转」沉浸式舞台（方案 A+B 精修定稿版）
 */
export const ImperialGooseHookStage: React.FC<{ twistFrame: number }> = ({ twistFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isTruth = frame >= twistFrame;
  const twistBlend = interpolate(frame, [twistFrame - 4, twistFrame + 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rumorOpacity = 1 - twistBlend;

  const slashProg = interpolate(frame, [twistFrame - 3, twistFrame + 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const dishPop = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 14, stiffness: 170 },
  });
  const dishBanishX = interpolate(twistBlend, [0, 1], [0, 160]);
  const dishBanishRot = interpolate(twistBlend, [0, 1], [0, 12]);
  const emperorLoom = interpolate(frame, [0, twistFrame], [0.96, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#170E0B' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <radialGradient id="hookRumorBg" cx="48%" cy="46%" r="65%">
            <stop offset="0%" stopColor="#3B1814" />
            <stop offset="55%" stopColor="#1E0E0C" />
            <stop offset="100%" stopColor="#0D0706" />
          </radialGradient>
          <radialGradient id="hookTruthBg" cx="44%" cy="50%" r="68%">
            <stop offset="0%" stopColor="#5C3D22" />
            <stop offset="55%" stopColor="#2F1E12" />
            <stop offset="100%" stopColor="#170E09" />
          </radialGradient>
          <linearGradient id="dishSpotBeam" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="rgba(255, 214, 146, 0.30)" />
            <stop offset="70%" stopColor="rgba(255, 196, 118, 0.12)" />
            <stop offset="100%" stopColor="rgba(255, 196, 118, 0)" />
          </linearGradient>
          <radialGradient id="emperorCrimsonHalo" cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor="rgba(214, 52, 34, 0.52)" />
            <stop offset="58%" stopColor="rgba(148, 26, 18, 0.22)" />
            <stop offset="100%" stopColor="rgba(148, 26, 18, 0)" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width="1920" height="1080" fill="url(#hookRumorBg)" opacity={rumorOpacity} />
        <rect x="0" y="0" width="1920" height="1080" fill="url(#hookTruthBg)" opacity={twistBlend} />
        <rect x="0" y="835" width="1920" height="245" fill={isTruth ? '#2A1B11' : '#160B09'} />
        <line x1="0" y1="835" x2="1920" y2="835" stroke="rgba(240, 206, 152, 0.14)" strokeWidth="2" />

        {/* 阶段 1：朱红宫屏 + 洪武帝「正统低伏折翅翼善冠」剪影 + 冒热气御赐蒸鹅 */}
        {rumorOpacity > 0.02 && (
          <g opacity={rumorOpacity}>
            <g transform="translate(650, 215)">
              <rect x="0" y="0" width="520" height="620" rx="6" fill="rgba(54, 18, 14, 0.65)" stroke="#754328" strokeWidth="5" />
              <ellipse cx="260" cy="270" rx="240" ry="260" fill="url(#emperorCrimsonHalo)" />

              <g transform={`translate(260, 495) scale(${emperorLoom.toFixed(4)})`} opacity="0.84">
                <path
                  d="M -168 120 C -174 -40, -148 -142, -92 -184 Q 0 -208 92 -184 C 148 -142, 174 -40, 168 120 Z"
                  fill="#120605"
                  stroke="rgba(235, 92, 62, 0.35)"
                  strokeWidth="3"
                />
                <path
                  d="M -92 -175 C -155 -130, -210 -82, -225 -32 L -184 -8 C -158 -48, -124 -80, -86 -108 Z"
                  fill="#120605"
                />
                <path
                  d="M -48 -238 C -52 -284, 52 -284, 48 -238 C 48 -196, 36 -170, 0 -164 C -36 -170, -48 -196, -48 -238 Z"
                  fill="#120605"
                />
                <path
                  d="M -52 -268 C -52 -310, -28 -334, 0 -336 C 28 -334, 52 -310, 52 -268 Z"
                  fill="#0D0404"
                  stroke="rgba(242, 176, 98, 0.44)"
                  strokeWidth="2.5"
                />
                <path
                  d="M -38 -314 C -36 -344, -18 -358, 0 -360 C 18 -358, 36 -344, 38 -314 Z"
                  fill="#0D0404"
                  stroke="rgba(242, 176, 98, 0.48)"
                  strokeWidth="2.4"
                />
                <path
                  d="M -36 -306 C -64 -308, -74 -322, -62 -340 C -50 -348, -36 -342, -32 -324 Z"
                  fill="#0D0404"
                  stroke="rgba(242, 176, 98, 0.5)"
                  strokeWidth="2.4"
                />
                <path
                  d="M 36 -306 C 64 -308, 74 -322, 62 -340 C 50 -348, 36 -342, 32 -324 Z"
                  fill="#0D0404"
                  stroke="rgba(242, 176, 98, 0.5)"
                  strokeWidth="2.4"
                />
                <ellipse cx="-18" cy="-242" rx="6" ry="2.2" fill="#F29B52" opacity="0.72" />
                <ellipse cx="18" cy="-242" rx="6" ry="2.2" fill="#F29B52" opacity="0.72" />
              </g>

              <g stroke="rgba(132, 74, 42, 0.48)" strokeWidth="3">
                {[104, 208, 312, 416].map((gx) => (
                  <line key={gx} x1={gx} y1="0" x2={gx} y2="620" />
                ))}
                {[124, 248, 372, 496].map((gy) => (
                  <line key={gy} x1="0" y1={gy} x2="520" y2={gy} />
                ))}
              </g>
            </g>

            <polygon points="810,235 1020,235 1135,860 695,860" fill="url(#dishSpotBeam)" />

            {/* 御案 + 鎏金高足盘 + 袅袅冒热气御赐蒸鹅 */}
            <g transform={`translate(${915 + dishBanishX}, 786) rotate(${dishBanishRot}) scale(${dishPop.toFixed(4)})`}>
              <ellipse cx="0" cy="64" rx="168" ry="22" fill="rgba(0,0,0,0.52)" />
              <rect x="-152" y="18" width="304" height="18" rx="4" fill="#6E1C14" stroke="#C99A54" strokeWidth="2.5" />
              <path d="M -132 36 L -142 64 L -120 64 L -112 36 Z" fill="#4A110C" stroke="#9C7139" strokeWidth="2" />
              <path d="M 132 36 L 142 64 L 120 64 L 112 36 Z" fill="#4A110C" stroke="#9C7139" strokeWidth="2" />
              <rect x="-118" y="36" width="236" height="10" fill="#52140E" stroke="#9C7139" strokeWidth="1.6" />

              <path d="M -52 18 L -40 4 L 40 4 L 52 18 Z" fill="#D4AA5A" stroke="#4D3010" strokeWidth="2.2" />
              <path d="M -112 -8 C -96 14, 96 14, 112 -8 Z" fill="#EAE4D3" stroke="#4D5F6E" strokeWidth="3" />
              <ellipse cx="0" cy="-8" rx="112" ry="16" fill="#F7F1E3" stroke="#C99A4E" strokeWidth="2.6" />

              <g transform="translate(0, -14)">
                <path
                  d="M -68 6 C -72 -32, -26 -54, 24 -44 C 58 -38, 76 -16, 68 8 C 40 16, -38 16, -68 6 Z"
                  fill="#B86B2E"
                  stroke="#4A240C"
                  strokeWidth="3"
                />
                <path d="M -42 -22 Q -4 -40 32 -26" fill="none" stroke="#F0B870" strokeWidth="5" strokeLinecap="round" opacity="0.72" />
                <path
                  d="M 28 -14 C 52 -24, 78 -36, 92 -28 C 86 -12, 66 -2, 42 4 Z"
                  fill="#A35822"
                  stroke="#4A240C"
                  strokeWidth="2.8"
                />
                <circle cx="94" cy="-30" r="7" fill="#F7EFE0" stroke="#5C3B22" strokeWidth="2" />
                <path d="M -78 8 Q -64 -2 -48 6 M 44 10 Q 62 2 76 8" stroke="#4F8A56" strokeWidth="4" strokeLinecap="round" />
              </g>

              <g transform="translate(106, -34) rotate(28)">
                <path d="M -54 10 C -48 -34, 48 -34, 54 10 Z" fill="#C99A46" stroke="#4D2F0E" strokeWidth="2.6" />
                <ellipse cx="0" cy="10" rx="54" ry="8" fill="#E6BE6A" stroke="#4D2F0E" strokeWidth="2.2" />
                <circle cx="0" cy="-26" r="8" fill="#F5D78A" stroke="#4D2F0E" strokeWidth="2.2" />
              </g>

              {[-52, -24, 4, 30, 56].map((sx, idx) => {
                const cycle = (frame * 0.025 + idx * 0.21) % 1;
                const riseY = -58 - cycle * 140;
                const sway = Math.sin(frame * 0.1 + idx * 1.4) * 14;
                const alpha = Math.sin(cycle * Math.PI) * 0.62;
                return (
                  <path
                    key={`steam-${idx}`}
                    d={`M ${sx} ${riseY + 46} Q ${sx + sway} ${riseY + 22} ${sx - sway * 0.6} ${riseY}`}
                    fill="none"
                    stroke="#FFF4E0"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    opacity={alpha}
                  />
                );
              })}

              <g transform="translate(0, 88)">
                <rect x="-78" y="-17" width="156" height="34" rx="17" fill="#7D1810" stroke="#F0C772" strokeWidth="2.2" />
                <text
                  x="0"
                  y="7"
                  textAnchor="middle"
                  fill="#FFF6E2"
                  fontFamily={FONT_FAMILIES.kaiti}
                  fontSize="22"
                  fontWeight="bold"
                  letterSpacing="4"
                >
                  御赐 · 蒸鹅
                </text>
              </g>
            </g>
          </g>
        )}

        {/* 阶段 2：暖金正史线装古籍暗纹背景 */}
        {twistBlend > 0.02 && (
          <g opacity={twistBlend}>
            <g transform="translate(650, 230)" opacity="0.16">
              <rect x="0" y="0" width="520" height="580" fill="none" stroke="#F0CFA0" strokeWidth="4" />
              <rect x="12" y="12" width="496" height="556" fill="none" stroke="#F0CFA0" strokeWidth="1.6" />
              {[76, 140, 204, 268, 332, 396, 460].map((lx) => (
                <line key={lx} x1={lx} y1="12" x2={lx} y2="568" stroke="#F0CFA0" strokeWidth="1.4" />
              ))}
              {['明', '史', '徐', '达', '传', '正', '史', '考', '辨'].map((ch, idx) => (
                <text
                  key={idx}
                  x={490 - idx * 54}
                  y={96 + (idx % 3) * 140}
                  textAnchor="middle"
                  fill="#FFE8BE"
                  fontFamily={FONT_FAMILIES.kaiti}
                  fontSize="44"
                >
                  {ch}
                </text>
              ))}
            </g>
            <polygon points="120,0 560,0 920,1080 340,1080" fill="rgba(255, 224, 162, 0.08)" />
          </g>
        )}

        {/* 反转瞬间的赤金破雾刀光 */}
        {slashProg > 0.01 && slashProg < 0.98 && (
          <g opacity={Math.sin(slashProg * Math.PI)} pointerEvents="none">
            <line
              x1={interpolate(slashProg, [0, 1], [-120, 1500])}
              y1={interpolate(slashProg, [0, 1], [940, 120])}
              x2={interpolate(slashProg, [0, 1], [480, 2120])}
              y2={interpolate(slashProg, [0, 1], [620, -140])}
              stroke="#FFE8A8"
              strokeWidth="22"
              strokeLinecap="round"
            />
            <line
              x1={interpolate(slashProg, [0, 1], [-80, 1540])}
              y1={interpolate(slashProg, [0, 1], [960, 140])}
              x2={interpolate(slashProg, [0, 1], [520, 2160])}
              y2={interpolate(slashProg, [0, 1], [640, -120])}
              stroke="#D92E1E"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
};

/**
 * 场景母版 E：「濠州暮色农舍与义军营院」（替代农家布衣站在朱柱皇宫大殿！）
 */
export const HaozhouVillageCampStage: React.FC = () => {
  const frame = useCurrentFrame();
  const bannerWave = Math.sin(frame * 0.14) * 10;
  const lanternSwing = Math.sin(frame * 0.07) * 2.4;
  const reedSway = Math.sin(frame * 0.08) * 5;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#2A1F18' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="haozhouSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#262022" />
            <stop offset="42%" stopColor="#4A3629" />
            <stop offset="78%" stopColor="#8A5C38" />
            <stop offset="100%" stopColor="#B8824B" />
          </linearGradient>
          <linearGradient id="farHillGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A453B" />
            <stop offset="100%" stopColor="#2F261F" />
          </linearGradient>
          <linearGradient id="villageGround" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6B5138" />
            <stop offset="48%" stopColor="#4F3A26" />
            <stop offset="100%" stopColor="#2D2015" />
          </linearGradient>
          <linearGradient id="duskSunRay" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor="rgba(255, 224, 162, 0.24)" />
            <stop offset="65%" stopColor="rgba(255, 204, 130, 0.08)" />
            <stop offset="100%" stopColor="rgba(255, 204, 130, 0)" />
          </linearGradient>
          <radialGradient id="campLanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255, 214, 128, 0.55)" />
            <stop offset="100%" stopColor="rgba(255, 168, 72, 0)" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width="1920" height="635" fill="url(#haozhouSky)" />
        <circle cx="960" cy="495" r="148" fill="rgba(255, 210, 136, 0.22)" />
        <circle cx="960" cy="495" r="72" fill="rgba(255, 232, 180, 0.28)" />

        <path
          d="M -20 620 L -20 485 Q 160 405 340 465 T 720 445 T 1120 468 T 1520 422 T 1940 475 L 1940 620 Z"
          fill="url(#farHillGrad)"
          opacity="0.78"
        />
        <path
          d="M -20 630 L -20 535 Q 240 475 510 528 T 1040 512 T 1560 530 T 1940 495 L 1940 630 Z"
          fill="#322820"
          opacity="0.88"
        />

        {/* 左侧农家土墙灰瓦老屋 */}
        <g transform="translate(-15, 265)">
          <rect x="0" y="135" width="445" height="235" fill="#473729" stroke="#241911" strokeWidth="3.5" />
          {[185, 235, 285, 330].map((wy) => (
            <line key={wy} x1="16" y1={wy} x2="430" y2={wy} stroke="#36281C" strokeWidth="2" opacity="0.6" />
          ))}
          <rect x="385" y="130" width="22" height="240" fill="#3B2618" stroke="#1E120A" strokeWidth="2.5" />
          <rect x="64" y="130" width="22" height="240" fill="#3B2618" stroke="#1E120A" strokeWidth="2.5" />
          <rect x="148" y="188" width="168" height="106" fill="#D99B4E" stroke="#2B1B10" strokeWidth="4" />
          <rect x="156" y="196" width="152" height="90" fill="rgba(255, 224, 152, 0.58)" />
          <line x1="204" y1="188" x2="204" y2="294" stroke="#362214" strokeWidth="3.5" />
          <line x1="260" y1="188" x2="260" y2="294" stroke="#362214" strokeWidth="3.5" />
          <line x1="148" y1="241" x2="316" y2="241" stroke="#362214" strokeWidth="3.5" />
          <path d="M -20 148 L 492 148 L 432 48 L -20 48 Z" fill="#2E363B" stroke="#161C20" strokeWidth="3.8" strokeLinejoin="round" />
          {[35, 85, 135, 185, 235, 285, 335, 385, 435].map((rx) => (
            <line key={rx} x1={rx} y1="48" x2={rx + 28} y2="148" stroke="#47535C" strokeWidth="2.4" opacity="0.65" />
          ))}
          <line x1="-20" y1="148" x2="494" y2="148" stroke="#7A6B58" strokeWidth="4" />
        </g>

        {/* 右侧义军木栅栏 + 飘扬「义」字大旗 + 暖纸灯笼 */}
        <g transform="translate(1410, 290)">
          {[0, 48, 96, 144, 192, 240, 288, 336, 384, 432].map((px, idx) => (
            <polygon
              key={px}
              points={`${px},340 ${px + 6},${188 + (idx % 3) * 10} ${px + 18},${170 + (idx % 3) * 10} ${px + 30},${188 + (idx % 3) * 10} ${px + 34},340`}
              fill="#3F2D1E"
              stroke="#1E140C"
              strokeWidth="2.6"
            />
          ))}
          <rect x="-12" y="238" width="490" height="16" fill="#4F3824" stroke="#1E140C" strokeWidth="2.4" />
          <rect x="-12" y="294" width="490" height="16" fill="#4A3421" stroke="#1E140C" strokeWidth="2.4" />

          <line x1="322" y1="340" x2="322" y2="-45" stroke="#523822" strokeWidth="9" strokeLinecap="round" />
          <circle cx="322" cy="-50" r="8" fill="#D9AF5E" stroke="#361E0A" strokeWidth="2" />
          <path
            d={`M 326 -36 Q 250 ${-24 + bannerWave * 0.5} 172 ${-16 + bannerWave} L 192 ${52 + bannerWave * 0.8} Q 256 ${44 + bannerWave * 0.4} 326 42 Z`}
            fill="#9C2318"
            stroke="#3B0D08"
            strokeWidth="3"
          />
          <text
            x="255"
            y={22 + bannerWave * 0.5}
            textAnchor="middle"
            fill="#F7E4BA"
            fontFamily={FONT_FAMILIES.lishu}
            fontSize="44"
            fontWeight="bold"
          >
            义
          </text>

          <line x1="78" y1="340" x2="78" y2="110" stroke="#4D3520" strokeWidth="10" strokeLinecap="round" />
          <line x1="78" y1="126" x2="24" y2="126" stroke="#4D3520" strokeWidth="6" strokeLinecap="round" />
          <g transform={`translate(28, 128) rotate(${lanternSwing.toFixed(2)})`}>
            <circle cx="0" cy="44" r="66" fill="url(#campLanternGlow)" />
            <line x1="0" y1="0" x2="0" y2="18" stroke="#2E1E12" strokeWidth="2.5" />
            <ellipse cx="0" cy="44" rx="22" ry="28" fill="#E69D48" stroke="#6E3914" strokeWidth="2.6" />
            <ellipse cx="0" cy="44" rx="11" ry="24" fill="#FCE2A0" opacity="0.58" />
            <rect x="-12" y="14" width="24" height="6" rx="2" fill="#3B2414" />
            <rect x="-10" y="70" width="20" height="5" rx="2" fill="#3B2414" />
          </g>
        </g>

        {/* 竹篱与摇曳秋苇 */}
        <g stroke="#2C2118" strokeWidth="3.5" opacity="0.72">
          <line x1="430" y1="605" x2="1420" y2="605" />
          <line x1="430" y1="572" x2="1420" y2="572" />
          {Array.from({ length: 17 }, (_, i) => {
            const fx = 460 + i * 58;
            return <line key={fx} x1={fx} y1="556" x2={fx} y2="630" strokeWidth="4" />;
          })}
        </g>
        {[530, 610, 1295, 1365].map((rx, i) => (
          <path
            key={`reed-${i}`}
            d={`M ${rx} 632 Q ${rx + reedSway} 576 ${rx + reedSway * 1.6} 534`}
            fill="none"
            stroke="#594630"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.75"
          />
        ))}

        {/* 院落地面与斜射暮光 */}
        <rect x="0" y="625" width="1920" height="455" fill="url(#villageGround)" />
        <line x1="0" y1="625" x2="1920" y2="625" stroke="#8C6E4A" strokeWidth="3" opacity="0.55" />
        <g stroke="rgba(26, 17, 10, 0.26)" strokeWidth="2">
          {[680, 750, 835, 935].map((gy) => (
            <line key={gy} x1="0" y1={gy} x2="1920" y2={gy} />
          ))}
          {[-420, -140, 140, 420, 700, 980, 1260, 1540, 1820, 2100].map((gx) => (
            <line key={gx} x1={960 + (gx - 960) * 0.42} y1="625" x2={gx} y2="1080" />
          ))}
        </g>

        <polygon points="80,0 480,0 920,1080 340,1080" fill="url(#duskSunRay)" />
        <polygon points="560,0 820,0 1320,1080 960,1080" fill="url(#duskSunRay)" opacity="0.52" />
      </svg>
    </div>
  );
};

/**
 * 场景母版 F：西北黄土高原「沈儿峪深沟决战」残阳沙场舞台（彻底重做原片最薄弱的空白暗背景！）
 */
export const SheneryuCanyonBattleStage: React.FC<{ canyonRevealFrame?: number }> = ({ canyonRevealFrame = 0 }) => {
  const frame = useCurrentFrame();
  const flagWave = Math.sin(frame * 0.22) * 12;
  const flagWave2 = Math.cos(frame * 0.19) * 10;
  const gorgePulse = interpolate(frame, [canyonRevealFrame, canyonRevealFrame + 24], [0.78, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#261812' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          {/* 西北陇右苍茫残阳天幕：左赤金暖焰 vs 右朔风冷蓝 */}
          <linearGradient id="canyonSky" x1="0" y1="0" x2="1" y2="0.85">
            <stop offset="0%" stopColor="#4A2116" />
            <stop offset="46%" stopColor="#7A4426" />
            <stop offset="68%" stopColor="#3B3A42" />
            <stop offset="100%" stopColor="#1B2A3A" />
          </linearGradient>
          <radialGradient id="canyonSunGlow" cx="46%" cy="54%" r="36%">
            <stop offset="0%" stopColor="rgba(255, 198, 118, 0.42)" />
            <stop offset="55%" stopColor="rgba(218, 108, 52, 0.16)" />
            <stop offset="100%" stopColor="rgba(218, 108, 52, 0)" />
          </radialGradient>
          <linearGradient id="loessLeft" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7A5334" />
            <stop offset="55%" stopColor="#543822" />
            <stop offset="100%" stopColor="#2E1D12" />
          </linearGradient>
          <linearGradient id="loessRight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4F4B4D" />
            <stop offset="55%" stopColor="#32353D" />
            <stop offset="100%" stopColor="#1B1F26" />
          </linearGradient>
          <linearGradient id="gorgeAbyss" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1A110C" />
            <stop offset="60%" stopColor="#0D0806" />
            <stop offset="100%" stopColor="#050302" />
          </linearGradient>
        </defs>

        {/* 1. 残阳烽火苍穹 */}
        <rect x="0" y="0" width="1920" height="680" fill="url(#canyonSky)" />
        <rect x="0" y="0" width="1920" height="760" fill="url(#canyonSunGlow)" />

        {/* 远景黄土峁壑剪影 */}
        <path
          d="M -20 650 L -20 430 L 140 400 L 295 445 L 480 410 L 645 485 L 780 570 L 960 635 L 1140 560 L 1315 470 L 1510 415 L 1720 445 L 1940 395 L 1940 650 Z"
          fill="#3A281E"
          opacity="0.72"
        />

        {/* 2. 左侧明军山脊战旗群 + 右侧北元苍蓝狼尾大纛 */}
        {/* 明军战旗 */}
        <g transform="translate(172, 342)">
          <line x1="0" y1="265" x2="0" y2="0" stroke="#4D2E18" strokeWidth="8" />
          <path
            d={`M 4 8 Q 84 ${18 + flagWave * 0.5} 166 ${12 + flagWave} L 148 ${92 + flagWave * 0.8} Q 76 ${82 + flagWave * 0.4} 4 86 Z`}
            fill="#A62116"
            stroke="#F0C76B"
            strokeWidth="2.8"
          />
          <text x="78" y={62 + flagWave * 0.5} textAnchor="middle" fill="#FFF3D4" fontFamily={FONT_FAMILIES.lishu} fontSize="48" fontWeight="bold">
            明
          </text>
        </g>
        <g transform="translate(330, 418) scale(0.75)">
          <line x1="0" y1="230" x2="0" y2="0" stroke="#4D2E18" strokeWidth="7" />
          <path
            d={`M 4 8 Q 74 ${16 + flagWave2 * 0.5} 142 ${20 + flagWave2} L 126 ${82 + flagWave2 * 0.7} Q 68 ${76 + flagWave2 * 0.4} 4 76 Z`}
            fill="#8F1C12"
            stroke="#DFB35C"
            strokeWidth="2.5"
          />
        </g>

        {/* 北元苍蓝战旗 */}
        <g transform="translate(1748, 342)">
          <line x1="0" y1="265" x2="0" y2="0" stroke="#2B323A" strokeWidth="8" />
          <path
            d={`M -4 8 Q -84 ${18 - flagWave * 0.5} -166 ${12 - flagWave} L -148 ${92 - flagWave * 0.8} Q -76 ${82 - flagWave * 0.4} -4 86 Z`}
            fill="#28425C"
            stroke="#AFCBE0"
            strokeWidth="2.8"
          />
          <text x="-78" y={62 - flagWave * 0.5} textAnchor="middle" fill="#E8F4FC" fontFamily={FONT_FAMILIES.lishu} fontSize="48" fontWeight="bold">
            元
          </text>
        </g>
        <g transform="translate(1590, 418) scale(0.75)">
          <line x1="0" y1="230" x2="0" y2="0" stroke="#2B323A" strokeWidth="7" />
          <path
            d={`M -4 8 Q -74 ${16 - flagWave2 * 0.5} -142 ${20 - flagWave2} L -126 ${82 - flagWave2 * 0.7} Q -68 ${76 - flagWave2 * 0.4} -4 76 Z`}
            fill="#21384F"
            stroke="#9BB9D1"
            strokeWidth="2.5"
          />
        </g>

        {/* 3. 左右黄土断崖高台 + 中央漆黑险峻「沈儿峪深沟」天堑！ */}
        {/* 峡谷幽暗深渊底（严格齐平断崖顶线，绝不探出地平线） */}
        <rect x="640" y="638" width="640" height="442" fill="url(#gorgeAbyss)" />
        {/* 峡谷雾气微光 */}
        <ellipse cx="960" cy="840" rx="165" ry="210" fill="rgba(220, 145, 86, 0.12)" opacity={gorgePulse} />

        {/* 左侧明军占领的黄土高崖台地 */}
        <path
          d="M -20 635 L 495 628 L 765 655 L 860 720 L 808 825 L 854 940 L 792 1080 L -20 1080 Z"
          fill="url(#loessLeft)"
          stroke="#26150B"
          strokeWidth="4"
        />
        {/* 左侧断崖纵裂岩层纹理 */}
        <path d="M 765 655 L 725 830 M 808 825 L 758 1010 M 520 675 L 690 690" stroke="rgba(26, 14, 8, 0.45)" strokeWidth="3.2" fill="none" />
        <path d="M -20 635 L 495 628 L 765 655 L 860 720" fill="none" stroke="#C99862" strokeWidth="3.5" opacity="0.6" />

        {/* 右侧北元盘踞的冷峻崖岸台地 */}
        <path
          d="M 1940 635 L 1425 628 L 1155 655 L 1060 720 L 1112 825 L 1066 940 L 1128 1080 L 1940 1080 Z"
          fill="url(#loessRight)"
          stroke="#14181F"
          strokeWidth="4"
        />
        <path d="M 1155 655 L 1195 830 M 1112 825 L 1162 1010 M 1400 675 L 1230 690" stroke="rgba(12, 16, 22, 0.52)" strokeWidth="3.2" fill="none" />
        <path d="M 1940 635 L 1425 628 L 1155 655 L 1060 720" fill="none" stroke="#89A4BC" strokeWidth="3.2" opacity="0.52" />

        {/* 深沟标注小签（自然贴合峡谷下方，绝不挡字幕与人物） */}
        <g transform="translate(960, 895)" opacity={gorgePulse * 0.88}>
          <rect x="-68" y="-16" width="136" height="32" rx="16" fill="rgba(22, 14, 10, 0.85)" stroke="#B88E5A" strokeWidth="1.8" />
          <text x="0" y="6" textAnchor="middle" fill="#EBD3A8" fontFamily={FONT_FAMILIES.kaiti} fontSize="20" fontWeight="bold" letterSpacing="3">
            沈儿峪深沟
          </text>
        </g>

        {/* 4. 沙场漫天飞扬黄尘与猩红火星粒子 */}
        {Array.from({ length: 22 }).map((_, i) => {
          const speed = 2.6 + (i % 4) * 0.9;
          const x = ((i * 119 + frame * speed) % 2000) - 40;
          const y = 320 + ((i * 83) % 640) + Math.sin(frame * 0.08 + i) * 14;
          const isEmber = i % 3 === 0;
          return (
            <circle
              key={`dust-${i}`}
              cx={x}
              cy={y}
              r={isEmber ? 2.6 + (i % 2) * 1.4 : 4 + (i % 3) * 2}
              fill={isEmber ? '#FFAA52' : '#D9B88C'}
              opacity={isEmber ? 0.65 : 0.22}
            />
          );
        })}
      </svg>
    </div>
  );
};

/**
 * 场景母版 G：清代考据书斋「烛影线装典籍室」（专供分镜 8 典籍溯源，彻底告别空洞暗房 + PPT 白板！）
 */
export const StudyArchiveStage: React.FC<{ warmProgress?: number }> = ({ warmProgress = 0.5 }) => {
  const frame = useCurrentFrame();
  const candleFlicker = 0.90 + 0.12 * Math.sin(frame * 0.31) * Math.cos(frame * 0.17);
  const bambooSway = Math.sin(frame * 0.08) * 14;
  const bambooSway2 = Math.cos(frame * 0.065) * 10;
  const cloudDrift = ((frame * 1.15) % 420) - 210;
  const smokeWave = Math.sin(frame * 0.16) * 12;
  const fgPillarDrift = Math.sin(frame * 0.03) * 14;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#1A130F' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <radialGradient id="studyCandleGlow" cx="44%" cy="56%" r="54%">
            <stop offset="0%" stopColor={`rgba(246, 192, 112, ${(0.34 * candleFlicker * (0.65 + 0.35 * warmProgress)).toFixed(3)})`} />
            <stop offset="55%" stopColor={`rgba(148, 92, 46, ${(0.16 * candleFlicker).toFixed(3)})`} />
            <stop offset="100%" stopColor="rgba(18, 12, 9, 0)" />
          </radialGradient>
          <linearGradient id="studyWoodWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#261A13" />
            <stop offset="100%" stopColor="#3B281D" />
          </linearGradient>
          <linearGradient id="studyFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B291C" />
            <stop offset="100%" stopColor="#1D130C" />
          </linearGradient>
          <clipPath id="studyMoonWindowClip">
            <circle cx="0" cy="0" r="186" />
          </clipPath>
        </defs>

        {/* 1. 深褐紫檀木书斋后壁 */}
        <rect x="0" y="0" width="1920" height="710" fill="url(#studyWoodWall)" />

        {/* 2. 中景大圆形月洞花窗 + 摇曳水墨竹影 + 掠月薄云 + 飘落竹叶 */}
        <g transform="translate(565, 435)">
          <circle cx="0" cy="0" r="195" fill="#1B2A38" stroke="#6E4C2E" strokeWidth="10" />
          <circle cx="0" cy="0" r="182" fill="none" stroke="#4D331E" strokeWidth="3" />
          <g clipPath="url(#studyMoonWindowClip)">
            {/* 窗外冷月与缓慢飘过月面的薄云 */}
            <circle cx="52" cy="-58" r="40" fill="rgba(242, 240, 224, 0.34)" />
            <circle cx="52" cy="-58" r="78" fill="rgba(204, 222, 240, 0.12)" />
            <ellipse cx={cloudDrift} cy="-68" rx="110" ry="22" fill="rgba(220, 232, 244, 0.18)" />
            <ellipse cx={cloudDrift * 0.7 - 90} cy="-30" rx="85" ry="16" fill="rgba(210, 224, 238, 0.14)" />
            {/* 随风摇曳水墨竹枝 */}
            <path
              d={`M -92 185 Q ${-52 + bambooSway * 0.4} 42 ${-12 + bambooSway} -152 M ${-44 + bambooSway * 0.4} 16 Q ${-94 + bambooSway * 0.8} -18 ${-138 + bambooSway} -6 M ${-28 + bambooSway * 0.6} -56 Q ${36 + bambooSway2} -86 ${92 + bambooSway} -72`}
              stroke="#0E171F"
              strokeWidth="6.5"
              fill="none"
              strokeLinecap="round"
              opacity="0.78"
            />
            <path
              d={`M 48 185 Q ${76 + bambooSway2 * 0.4} 70 ${106 + bambooSway2} -98 M ${82 + bambooSway2 * 0.6} 18 Q ${128 + bambooSway2} -6 ${158 + bambooSway2} 14`}
              stroke="#121D26"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* 缓慢飘落的竹叶剪影 */}
            {[0, 1, 2, 3].map((li) => {
              const ly = ((frame * (1.8 + li * 0.35) + li * 95) % 380) - 190;
              const lx = -120 + li * 72 + Math.sin(frame * 0.12 + li * 2) * 26;
              return (
                <ellipse
                  key={`leaf-${li}`}
                  cx={lx}
                  cy={ly}
                  rx="11"
                  ry="3.2"
                  fill="#0D161E"
                  opacity="0.68"
                  transform={`rotate(${(28 + Math.sin(frame * 0.15 + li) * 24).toFixed(1)} ${lx} ${ly})`}
                />
              );
            })}
          </g>
          {/* 精致冰裂木窗棂 */}
          <g stroke="#593B22" strokeWidth="4" opacity="0.82">
            <line x1="-190" y1="0" x2="190" y2="0" />
            <line x1="0" y1="-190" x2="0" y2="190" />
            <rect x="-112" y="-112" width="224" height="224" fill="none" />
          </g>
        </g>

        {/* 3. 左右通顶明清藏书阁博古书架（满架藏青蓝线装典籍函套！） */}
        {[65, 1185].map((bx, shelfSide) => (
          <g key={bx} transform={`translate(${bx}, 195)`}>
            <rect x="0" y="0" width={shelfSide === 0 ? 310 : 660} height="515" fill="#211610" stroke="#593C24" strokeWidth="5" />
            {[118, 242, 366].map((sy, rowIdx) => (
              <g key={sy}>
                <rect x="6" y={sy} width={shelfSide === 0 ? 298 : 648} height="12" fill="#4D321E" />
                {/* 竖排及平叠藏青蓝/赭褐线装书函 */}
                {Array.from({ length: shelfSide === 0 ? 6 : 12 }).map((_, bi) => {
                  const bookX = 18 + bi * 48;
                  const bookH = 68 + ((bi + rowIdx) % 3) * 14;
                  const isBlue = (bi + rowIdx) % 3 !== 0;
                  return (
                    <g key={bi}>
                      <rect
                        x={bookX}
                        y={sy - bookH}
                        width="38"
                        height={bookH}
                        rx="2"
                        fill={isBlue ? '#24384A' : '#5E4229'}
                        stroke="#140D09"
                        strokeWidth="1.8"
                        opacity="0.82"
                      />
                      <rect x={bookX + 11} y={sy - bookH + 10} width="16" height="32" fill="#E0D2B4" opacity="0.58" />
                    </g>
                  );
                })}
              </g>
            ))}
          </g>
        ))}

        {/* 4. 书斋温润地板与案头红烛微光 */}
        <rect x="0" y="710" width="1920" height="370" fill="url(#studyFloor)" />
        <line x1="0" y1="710" x2="1920" y2="710" stroke="#7A5634" strokeWidth="3" />

        {/* 中景红木矮烛台（微晃暖火 + 袅袅上升青烟！） */}
        <g transform="translate(565, 708)">
          <rect x="-26" y="-8" width="52" height="10" rx="3" fill="#8C6838" stroke="#362210" strokeWidth="2" />
          <rect x="-6" y="-86" width="12" height="78" fill="#6E4E28" />
          <rect x="-18" y="-92" width="36" height="9" rx="3" fill="#A67E44" />
          <rect x="-7" y="-128" width="14" height="36" rx="2" fill="#C93326" stroke="#59120B" strokeWidth="1.5" />
          {/* 正弦扭动袅袅上升烛烟 */}
          <path
            d={`M 0 -156 Q ${smokeWave} -205 ${-smokeWave * 0.7} -255 T ${smokeWave * 0.8} -348`}
            fill="none"
            stroke="rgba(232, 224, 210, 0.28)"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d={`M 4 -168 Q ${-smokeWave * 0.8} -220 ${smokeWave * 0.9} -276 T ${-smokeWave * 0.5} -365`}
            fill="none"
            stroke="rgba(245, 232, 206, 0.18)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <ellipse
            cx="0"
            cy="-140"
            rx={6.8 * candleFlicker}
            ry={14.5 * candleFlicker}
            fill="#FFE294"
            opacity="0.95"
          />
          <circle cx="0" cy="-140" r={56 * candleFlicker} fill="rgba(255, 206, 118, 0.30)" />
        </g>

        {/* 全屏书房烛影温润暖光晕 + 左右微动前景柱檐纵深 */}
        <rect x="0" y="0" width="1920" height="1080" fill="url(#studyCandleGlow)" />
        <g pointerEvents="none" opacity="0.58">
          <rect x={-20 - fgPillarDrift} y="0" width="54" height="1080" fill="#120B07" />
          <rect x={1886 + fgPillarDrift} y="0" width="54" height="1080" fill="#120B07" />
        </g>
      </svg>
    </div>
  );
};
