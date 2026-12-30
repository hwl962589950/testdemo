import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { FONT_FAMILIES } from '../../styles/fonts';

/**
 * 丝滑转场遮罩 1：古风双木轴画卷开合转场（在转场帧区间合拢并向两侧拉开）
 * 支持可选朱红启篇印章 `centerStampText` 与锦绫暗纹
 */
export const ScrollWipeOverlay: React.FC<{
  centerFrame: number;
  halfDuration?: number;
  centerStampText?: string;
}> = ({ centerFrame, halfDuration = 12, centerStampText }) => {
  const frame = useCurrentFrame();
  const dist = Math.abs(frame - centerFrame);
  if (dist > halfDuration) return null;

  // closeProg: 边缘拉开 -> 中央严丝合缝闭合4帧完成切镜 -> 向两侧丝滑展开
  const closeProg = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame - 2, centerFrame + 2, centerFrame + halfDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Smooth ease
  const eased = closeProg * closeProg * (3 - 2 * closeProg);
  const halfWidth = eased * 962;
  const stampOpacity = centerStampText
    ? interpolate(closeProg, [0.78, 0.96, 1], [0, 0.95, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 70 }}>
      {/* 左半幅宣纸锦绫画卷 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: halfWidth,
          background: 'linear-gradient(90deg, #B8A586 0%, #DFD2B8 88%, #C7B697 100%)',
          boxShadow: '12px 0 32px rgba(0,0,0,0.65)',
          overflow: 'hidden',
        }}
      >
        {/* 锦绫暗金竖纹 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(165, 134, 82, 0.08) 0px, rgba(165, 134, 82, 0.08) 2px, transparent 2px, transparent 44px)',
          }}
        />
        {/* 右侧紫檀镶金画轴杆 */}
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: 28,
            background: 'linear-gradient(90deg, #3D2316 0%, #6B3F28 45%, #2B170E 100%)',
            borderLeft: '3px solid #D9B15F',
          }}
        />
      </div>

      {/* 右半幅宣纸锦绫画卷 */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: halfWidth,
          background: 'linear-gradient(270deg, #B8A586 0%, #DFD2B8 88%, #C7B697 100%)',
          boxShadow: '-12px 0 32px rgba(0,0,0,0.65)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(165, 134, 82, 0.08) 0px, rgba(165, 134, 82, 0.08) 2px, transparent 2px, transparent 44px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 28,
            background: 'linear-gradient(90deg, #2B170E 0%, #6B3F28 55%, #3D2316 100%)',
            borderRight: '3px solid #D9B15F',
          }}
        />
      </div>

      {/* 合卷瞬间浮现朱红启篇方印 */}
      {centerStampText && stampOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) scale(${0.86 + 0.14 * stampOpacity})`,
            opacity: stampOpacity,
            width: 146,
            height: 146,
            borderRadius: 12,
            background: 'rgba(166, 28, 20, 0.94)',
            border: '4px solid #F4D8A4',
            boxShadow: '0 14px 36px rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 124,
              height: 124,
              borderRadius: 8,
              border: '2px solid rgba(244, 216, 164, 0.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFF6E8',
              fontFamily: FONT_FAMILIES.lishu,
              fontSize: centerStampText.length > 2 ? 36 : 48,
              fontWeight: 700,
              letterSpacing: 4,
            }}
          >
            {centerStampText}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 丝滑转场遮罩 2：水墨烟霞云雾掠镜转场（内外景平滑切换）
 */
export const InkCloudOverlay: React.FC<{
  centerFrame: number;
  halfDuration?: number;
}> = ({ centerFrame, halfDuration = 13 }) => {
  const frame = useCurrentFrame();
  const dist = Math.abs(frame - centerFrame);
  if (dist > halfDuration) return null;

  const progress = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame + halfDuration],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const opacity = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame, centerFrame + halfDuration],
    [0, 0.98, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const shiftX = interpolate(progress, [0, 1], [-260, 260]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 68,
        opacity,
        background: `radial-gradient(circle at ${50 + (progress - 0.5) * 20}% 50%, #261B14 35%, rgba(20,14,10,0.96) 100%)`,
      }}
    >
      <svg
        width="1920"
        height="1080"
        style={{ transform: `translateX(${shiftX}px) scale(1.18)` }}
      >
        <g fill="#D8CBB4" opacity="0.18">
          <ellipse cx="520" cy="360" rx="460" ry="180" />
          <ellipse cx="1280" cy="680" rx="520" ry="210" />
          <ellipse cx="960" cy="520" rx="640" ry="240" />
        </g>
      </svg>
    </div>
  );
};

/**
 * 丝滑转场遮罩 3：狂草水墨斜斩飞白 + 金锋破阵转场（适合切入沙盘大战/金戈铁马分镜）
 */
export const InkBrushSweepOverlay: React.FC<{
  centerFrame: number;
  halfDuration?: number;
  accentColor?: string;
}> = ({ centerFrame, halfDuration = 13, accentColor = '#C92B1E' }) => {
  const frame = useCurrentFrame();
  const dist = Math.abs(frame - centerFrame);
  if (dist > halfDuration) return null;

  // 三道交错浓墨狂刷从左下斜斩掠过全屏，在 centerFrame ± 2 完全严密覆盖切镜
  const progress = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame + halfDuration],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const bands = [
    { y: -120, h: 480, delay: 0.0, fill: '#1C1410' },
    { y: 260, h: 520, delay: 0.04, fill: '#261812' },
    { y: 660, h: 520, delay: 0.08, fill: '#19120E' },
  ];

  // 中央满屏遮罩保底（确保 centerFrame ± 2 绝不漏边）
  const fullCoverOpacity = interpolate(
    frame,
    [centerFrame - 5, centerFrame - 1, centerFrame + 1, centerFrame + 5],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // 金红锋芒斜线闪掠
  const slashX = interpolate(progress, [0.15, 0.85], [-1600, 2600], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const slashOpacity = interpolate(progress, [0.15, 0.48, 0.52, 0.85], [0, 0.95, 0.95, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 72, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: '#1C1410',
          opacity: fullCoverOpacity,
        }}
      />

      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {bands.map((b, idx) => {
          const p = interpolate(progress, [b.delay, 1 - (0.08 - b.delay)], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          // Smooth S-curve sweep left-to-right across full width
          const eased = p * p * (3 - 2 * p);
          const x = interpolate(eased, [0, 1], [-2450, 2250]);
          return (
            <g key={idx} transform={`translate(${x}, ${b.y}) skewX(-18)`}>
              <rect x="0" y="0" width="2350" height={b.h} rx="24" fill={b.fill} />
              {/* 浓墨飞白尾迹与朱砂红边锋 */}
              <rect x="2260" y="16" width="84" height={b.h - 32} fill={accentColor} opacity="0.88" />
              <rect x="2235" y="28" width="14" height={b.h - 56} fill="#F2CF82" opacity="0.85" />
              <rect x="24" y="20" width="52" height={b.h - 40} fill={accentColor} opacity="0.55" />
            </g>
          );
        })}

        {/* 刀光金锋斜斩亮点 */}
        <g transform={`translate(${slashX}, 0) skewX(-24)`} opacity={slashOpacity}>
          <rect x="0" y="-100" width="140" height="1280" fill={accentColor} opacity="0.38" />
          <rect x="52" y="-100" width="22" height="1280" fill="#FFE8B5" opacity="0.92" />
        </g>
      </svg>
    </div>
  );
};

/**
 * 丝滑转场遮罩 4：朱红宫门/帅帐金钉铜环对开转场（适合切入朝堂议政、帅帐定策分镜）
 */
export const PalaceGateOverlay: React.FC<{
  centerFrame: number;
  halfDuration?: number;
  gateTitle?: string;
}> = ({ centerFrame, halfDuration = 14, gateTitle }) => {
  const frame = useCurrentFrame();
  const dist = Math.abs(frame - centerFrame);
  if (dist > halfDuration) return null;

  const closeProg = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame - 2, centerFrame + 2, centerFrame + halfDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const eased = closeProg * closeProg * (3 - 2 * closeProg);
  const doorWidth = eased * 964;

  const seamGlow = interpolate(closeProg, [0.85, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderNailRows = (side: 'left' | 'right') => {
    const rows = [165, 290, 415, 665, 790, 915];
    const cols = side === 'left' ? [220, 420, 620, 810] : [150, 340, 540, 740];
    return rows.map((ry) =>
      cols.map((cx) => (
        <g key={`${side}-${ry}-${cx}`}>
          <circle cx={cx} cy={ry} r="14" fill="#4A110C" />
          <circle cx={cx} cy={ry} r="10.5" fill="url(#goldStud)" />
          <circle cx={cx - 3} cy={ry - 3} r="3" fill="#FFF3CF" opacity="0.8" />
        </g>
      ))
    );
  };

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 72, overflow: 'hidden' }}>
      {/* 左扇朱红大门 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: doorWidth,
          overflow: 'hidden',
          boxShadow: '16px 0 40px rgba(0,0,0,0.72)',
        }}
      >
        <svg
          width="964"
          height="1080"
          viewBox="0 0 964 1080"
          style={{ position: 'absolute', right: 0, top: 0 }}
        >
          <defs>
            <linearGradient id="gateVermilionL" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#63130C" />
              <stop offset="78%" stopColor="#941D14" />
              <stop offset="100%" stopColor="#75150E" />
            </linearGradient>
            <radialGradient id="goldStud" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFE8A8" />
              <stop offset="65%" stopColor="#D6A64D" />
              <stop offset="100%" stopColor="#7A561E" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="964" height="1080" fill="url(#gateVermilionL)" />
          {/* 门框金边与横枋 */}
          <rect x="44" y="44" width="888" height="992" fill="none" stroke="#D9B15F" strokeWidth="5" opacity="0.65" />
          <rect x="0" y="510" width="964" height="60" fill="#59120B" stroke="#C99D4E" strokeWidth="3" />
          {renderNailRows('left')}
          {/* 左侧铺首铜环 */}
          <g transform="translate(868, 540)">
            <circle cx="0" cy="0" r="46" fill="#42120C" stroke="#E0B663" strokeWidth="4" />
            <circle cx="0" cy="0" r="28" fill="url(#goldStud)" />
            <circle cx="0" cy="36" r="30" fill="none" stroke="#E5BE6D" strokeWidth="9" />
          </g>
          {/* 门缝鎏金立边 */}
          <rect x="946" y="0" width="18" height="1080" fill="#3D120C" />
          <rect x="942" y="0" width="4" height="1080" fill="#E3BC6B" />
        </svg>
      </div>

      {/* 右扇朱红大门 */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: doorWidth,
          overflow: 'hidden',
          boxShadow: '-16px 0 40px rgba(0,0,0,0.72)',
        }}
      >
        <svg
          width="964"
          height="1080"
          viewBox="0 0 964 1080"
          style={{ position: 'absolute', left: 0, top: 0 }}
        >
          <defs>
            <linearGradient id="gateVermilionR" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#63130C" />
              <stop offset="78%" stopColor="#941D14" />
              <stop offset="100%" stopColor="#75150E" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="964" height="1080" fill="url(#gateVermilionR)" />
          <rect x="32" y="44" width="888" height="992" fill="none" stroke="#D9B15F" strokeWidth="5" opacity="0.65" />
          <rect x="0" y="510" width="964" height="60" fill="#59120B" stroke="#C99D4E" strokeWidth="3" />
          {renderNailRows('right')}
          {/* 右侧铺首铜环 */}
          <g transform="translate(96, 540)">
            <circle cx="0" cy="0" r="46" fill="#42120C" stroke="#E0B663" strokeWidth="4" />
            <circle cx="0" cy="0" r="28" fill="url(#goldStud)" />
            <circle cx="0" cy="36" r="30" fill="none" stroke="#E5BE6D" strokeWidth="9" />
          </g>
          <rect x="0" y="0" width="18" height="1080" fill="#3D120C" />
          <rect x="18" y="0" width="4" height="1080" fill="#E3BC6B" />
        </svg>
      </div>

      {/* 合门瞬间金缝辉光与可选匾额字 */}
      {seamGlow > 0.02 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 0,
              bottom: 0,
              width: 8,
              transform: 'translateX(-50%)',
              background: 'linear-gradient(180deg, transparent, #FFE9B3, transparent)',
              opacity: seamGlow * 0.9,
              boxShadow: '0 0 28px 6px rgba(255, 224, 150, 0.7)',
            }}
          />
          {gateTitle && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '33%',
                transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * seamGlow})`,
                opacity: seamGlow,
                padding: '14px 42px',
                background: 'rgba(34, 18, 12, 0.94)',
                border: '3px solid #E5BE6D',
                borderRadius: 8,
                boxShadow: '0 14px 36px rgba(0,0,0,0.65)',
                color: '#FFF6E5',
                fontFamily: FONT_FAMILIES.calligraphy,
                fontSize: 54,
                letterSpacing: '0.18em',
                whiteSpace: 'nowrap',
              }}
            >
              {gateTitle}
            </div>
          )}
        </>
      )}
    </div>
  );
};

/**
 * 丝滑转场遮罩 5：大明朱红旌旗战幡斜卷转场（备用于后续北伐与大战切镜）
 */
export const BannerCurtainOverlay: React.FC<{
  centerFrame: number;
  halfDuration?: number;
  bannerChar?: string;
}> = ({ centerFrame, halfDuration = 12, bannerChar = '明' }) => {
  const frame = useCurrentFrame();
  const dist = Math.abs(frame - centerFrame);
  if (dist > halfDuration) return null;

  const progress = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame + halfDuration],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const eased = progress * progress * (3 - 2 * progress);
  const sweepX = interpolate(eased, [0, 1], [-2680, 2220]);

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 72, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          top: -80,
          bottom: -80,
          left: sweepX,
          width: 2560,
          transform: 'skewX(-12deg)',
          background: 'linear-gradient(90deg, #6E130B 0%, #A82217 48%, #7E170F 92%, #E5BC68 92%, #E5BC68 94%, #261610 94%)',
          boxShadow: '24px 0 48px rgba(0,0,0,0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 240,
            height: 240,
            borderRadius: '50%',
            border: '6px solid #F2D086',
            background: 'rgba(42, 12, 8, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFF4DC',
            fontFamily: FONT_FAMILIES.calligraphy,
            fontSize: 132,
            transform: 'skewX(12deg)',
            textShadow: '0 6px 14px rgba(0,0,0,0.6)',
          }}
        >
          {bannerChar}
        </div>
      </div>
    </div>
  );
};

/**
 * 丝滑转场遮罩 6：双锋冷暖剑芒 X 形劈屏转场（适合双雄对决、宿敌交锋切镜）
 */
export const SwordCrossSlashOverlay: React.FC<{
  centerFrame: number;
  halfDuration?: number;
}> = ({ centerFrame, halfDuration = 12 }) => {
  const frame = useCurrentFrame();
  const dist = Math.abs(frame - centerFrame);
  if (dist > halfDuration) return null;

  const closeProg = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame - 2, centerFrame + 2, centerFrame + halfDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const eased = closeProg * closeProg * (3 - 2 * closeProg);

  // 上下两片斜切黑金暗幕对撞合拢并弹开
  const slideOffset = interpolate(eased, [0, 1], [1150, 0]);
  const sparkOpacity = interpolate(closeProg, [0.65, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 72, overflow: 'hidden' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {/* 左上冷铁元军斜幕 */}
        <g transform={`translate(${-slideOffset}, ${-slideOffset * 0.55})`}>
          <polygon points="-200,-200 2200,-200 -200,1320" fill="#182533" />
          <line x1="-200" y1="1320" x2="2200" y2="-200" stroke="#9BD4F2" strokeWidth="14" />
        </g>
        {/* 右下赤红明军斜幕 */}
        <g transform={`translate(${slideOffset}, ${slideOffset * 0.55})`}>
          <polygon points="2120,1280 -280,1280 2120,-240" fill="#2E110C" />
          <line x1="-280" y1="1280" x2="2120" y2="-240" stroke="#F5B85B" strokeWidth="14" />
        </g>

        {/* 刀剑交击中心十字赤金火星 */}
        {sparkOpacity > 0.02 && (
          <g transform="translate(960, 540)" opacity={sparkOpacity}>
            <line x1="-540" y1="320" x2="540" y2="-320" stroke="#FFF4CE" strokeWidth="18" strokeLinecap="round" />
            <line x1="-420" y1="-260" x2="420" y2="260" stroke="#FF6B42" strokeWidth="12" strokeLinecap="round" opacity="0.88" />
            <circle cx="0" cy="0" r={42 + sparkOpacity * 34} fill="#FFF5D6" opacity="0.92" />
            <circle cx="0" cy="0" r={95 + sparkOpacity * 55} fill="none" stroke="#FFD073" strokeWidth="6" opacity="0.7" />
          </g>
        )}
      </svg>
    </div>
  );
};

/**
 * 丝滑转场遮罩 7：青绿古画式滔天巨浪横卷转场（专配“一木跨黄河”大河奇观切镜！）
 */
export const RiverWaveWipeOverlay: React.FC<{
  centerFrame: number;
  halfDuration?: number;
}> = ({ centerFrame, halfDuration = 14 }) => {
  const frame = useCurrentFrame();
  const dist = Math.abs(frame - centerFrame);
  if (dist > halfDuration) return null;

  const progress = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame + halfDuration],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // 三层错峰滚涌浪涛自下而上并带横向冲击，在 centerFrame ± 2 完全淹没全屏切镜
  const riseProg = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame - 2, centerFrame + 2, centerFrame + halfDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const eased = riseProg * riseProg * (3 - 2 * riseProg);
  const yBase = interpolate(eased, [0, 1], [1180, -145]);
  const lateralShift = interpolate(progress, [0, 1], [-180, 180]);

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 72, overflow: 'hidden' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {/* 后层深青怒涛 */}
        <g transform={`translate(${lateralShift * 0.6}, ${yBase - 45})`}>
          <path
            d="M -300 120 Q -80 -20 140 80 T 580 65 T 1020 85 T 1460 55 T 1900 85 T 2300 70 L 2300 1350 L -300 1350 Z"
            fill="#2B5263"
          />
          <path
            d="M -300 120 Q -80 -20 140 80 T 580 65 T 1020 85 T 1460 55 T 1900 85 T 2300 70"
            fill="none"
            stroke="#D6EFF5"
            strokeWidth="10"
            opacity="0.7"
          />
        </g>

        {/* 中层黄河苍黄碧浊浪 */}
        <g transform={`translate(${-lateralShift * 0.9}, ${yBase + 10})`}>
          <path
            d="M -300 110 Q -60 0 180 95 T 660 75 T 1140 105 T 1620 70 T 2100 95 L 2300 1350 L -300 1350 Z"
            fill="#486E78"
          />
          <path
            d="M -300 110 Q -60 0 180 95 T 660 75 T 1140 105 T 1620 70 T 2100 95"
            fill="none"
            stroke="#F5ECD8"
            strokeWidth="12"
            opacity="0.88"
          />
        </g>

        {/* 前层滚涌浪沫高光 */}
        <g transform={`translate(${lateralShift * 1.1}, ${yBase + 72})`}>
          <path
            d="M -300 120 Q 0 15 240 110 T 760 85 T 1280 115 T 1800 85 T 2320 110 L 2320 1350 L -300 1350 Z"
            fill="#213D4A"
          />
          <path
            d="M -300 120 Q 0 15 240 110 T 760 85 T 1280 115 T 1800 85 T 2320 110"
            fill="none"
            stroke="#FFF9EC"
            strokeWidth="14"
          />
        </g>
      </svg>
    </div>
  );
};

/**
 * 丝滑转场遮罩 8：鎏金玉玺重砸盖印转场（适合封爵晋公、皇权恩赏切镜）
 */
export const ImperialSealStampOverlay: React.FC<{
  centerFrame: number;
  halfDuration?: number;
  topText?: string;
  bottomText?: string;
}> = ({ centerFrame, halfDuration = 13, topText = '魏国', bottomText = '公印' }) => {
  const frame = useCurrentFrame();
  const dist = Math.abs(frame - centerFrame);
  if (dist > halfDuration) return null;

  const bgOpacity = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame - 2, centerFrame + 2, centerFrame + halfDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const sealScale = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame - 2, centerFrame + 2, centerFrame + halfDuration],
    [2.6, 1.0, 1.0, 0.88],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const ringRadius = interpolate(frame, [centerFrame - 2, centerFrame + halfDuration], [140, 520], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ringOpacity = interpolate(frame, [centerFrame - 2, centerFrame + 2, centerFrame + halfDuration], [0, 0.85, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 72,
        background: `radial-gradient(circle at 50% 50%, rgba(56, 22, 16, ${bgOpacity}) 0%, rgba(22, 12, 9, ${bgOpacity}) 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {ringOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            width: ringRadius * 2,
            height: ringRadius * 2,
            borderRadius: '50%',
            border: '6px solid #F2CB78',
            opacity: ringOpacity,
          }}
        />
      )}
      <div
        style={{
          width: 286,
          height: 286,
          borderRadius: 20,
          background: 'linear-gradient(135deg, #B82218 0%, #7A120B 100%)',
          border: '8px solid #F2CE82',
          boxShadow: '0 22px 54px rgba(0,0,0,0.75)',
          transform: `scale(${sealScale}) rotate(-3deg)`,
          opacity: bgOpacity,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 242,
            height: 242,
            borderRadius: 12,
            border: '3px solid rgba(248, 224, 168, 0.85)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFF6E4',
            fontFamily: FONT_FAMILIES.lishu,
            fontSize: 82,
            lineHeight: 1.08,
            fontWeight: 700,
            letterSpacing: 10,
          }}
        >
          <span>{topText}</span>
          <span>{bottomText}</span>
        </div>
      </div>
    </div>
  );
};

/**
 * 丝滑转场遮罩 9：浓墨滴纸晕染转场（适合盛世转晚年病榻、历史悬疑切镜）
 */
export const InkDropSpreadOverlay: React.FC<{
  centerFrame: number;
  halfDuration?: number;
}> = ({ centerFrame, halfDuration = 14 }) => {
  const frame = useCurrentFrame();
  const dist = Math.abs(frame - centerFrame);
  if (dist > halfDuration) return null;

  const spread = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame - 2, centerFrame + 2, centerFrame + halfDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const eased = spread * spread * (3 - 2 * spread);
  const mainR = eased * 1380;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 72, overflow: 'hidden' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="inkBlobGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#101318" />
            <stop offset="82%" stopColor="#181E26" />
            <stop offset="100%" stopColor="#1B222B" />
          </radialGradient>
        </defs>
        <circle cx="960" cy="540" r={mainR} fill="url(#inkBlobGrad)" />
        <circle cx="720" cy="420" r={mainR * 0.72} fill="#181D24" opacity="0.92" />
        <circle cx="1220" cy="640" r={mainR * 0.76} fill="#141920" opacity="0.92" />
        <circle cx="960" cy="540" r={mainR * 0.86} fill="none" stroke="rgba(180, 200, 218, 0.16)" strokeWidth="14" />
      </svg>
    </div>
  );
};

/**
 * 丝滑转场遮罩 10：古籍线装书页立体翻页转场（适合典籍辨伪切入正史铁证！）
 */
export const BookPageTurnOverlay: React.FC<{
  centerFrame: number;
  halfDuration?: number;
  pageHeader?: string;
}> = ({ centerFrame, halfDuration = 13, pageHeader = '明史 · 正史实录' }) => {
  const frame = useCurrentFrame();
  const dist = Math.abs(frame - centerFrame);
  if (dist > halfDuration) return null;

  const progress = interpolate(
    frame,
    [centerFrame - halfDuration, centerFrame + halfDuration],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const eased = progress * progress * (3 - 2 * progress);

  // 古籍宣纸书页从右向左翻掠全屏，带书脊阴影与朱红界栏
  const pageLeft = interpolate(eased, [0, 1], [1940, -2220]);

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 72, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: pageLeft,
          width: 2200,
          background: 'linear-gradient(90deg, #B8A586 0%, #E3D6BC 14%, #D9CAAE 84%, #9E8A6C 100%)',
          boxShadow: '-34px 0 60px rgba(0,0,0,0.68), 34px 0 60px rgba(0,0,0,0.58)',
          borderLeft: '8px solid #8F2016',
          borderRight: '18px solid #4A2B1B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* 仿古朱丝栏竖线 */}
        <div
          style={{
            position: 'absolute',
            inset: '46px 86px',
            border: '3px solid rgba(158, 36, 26, 0.45)',
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent 0px, transparent 108px, rgba(158, 36, 26, 0.22) 108px, rgba(158, 36, 26, 0.22) 110px)',
          }}
        />
        <div
          style={{
            padding: '18px 46px',
            border: '3px solid #9E241A',
            background: 'rgba(246, 238, 222, 0.9)',
            color: '#7A1A12',
            fontFamily: FONT_FAMILIES.kaiti,
            fontSize: 58,
            fontWeight: 700,
            letterSpacing: '0.2em',
          }}
        >
          {pageHeader}
        </div>
      </div>
    </div>
  );
};
