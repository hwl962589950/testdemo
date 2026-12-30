import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_FAMILIES } from '../../styles/fonts';
import { FactionTheme, THEME_PALETTE } from '../../types/schema';

interface HeaderPlaqueProps {
  title: string;
  subtitle?: string;
  theme: FactionTheme;
  enterFrame?: number;
  /** 同章后续子镜设为 true，主牌匾稳定常驻不再重播 3D 翻牌动画 */
  skipEnterAnimation?: boolean;
}

/**
 * 顶部阵营双线内描边书法牌匾 + 双线胶囊副标题（1:1 复刻参考图1/2/3顶部标志性设计）
 */
export const HeaderPlaque: React.FC<HeaderPlaqueProps> = ({
  title,
  subtitle,
  theme,
  enterFrame = 0,
  skipEnterAnimation = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = THEME_PALETTE[theme];

  const flipSpring = skipEnterAnimation
    ? 1
    : spring({
        frame: Math.max(0, frame - enterFrame),
        fps,
        config: { damping: 10.2, stiffness: 195, mass: 0.78 },
      });

  const rotateX = interpolate(flipSpring, [0, 1], [-82, 0]);
  const opacity = interpolate(flipSpring, [0, 0.28, 1], [0, 1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 62,
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 48,
        pointerEvents: 'none',
        perspective: 900,
      }}
    >
      {/* 主牌匾 */}
      <div
        style={{
          minWidth: 660,
          padding: '7px',
          background: `linear-gradient(135deg, ${palette.plaqueBgStart} 0%, ${palette.plaqueBgEnd} 100%)`,
          border: '3px solid rgba(25, 16, 10, 0.88)',
          boxShadow: '0 12px 26px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255,255,255,0.22)',
          transform: `rotateX(${rotateX}deg)`,
          transformOrigin: 'top center',
          opacity,
        }}
      >
        <div
          style={{
            padding: '12px 54px 10px',
            border: `2.5px solid ${palette.plaqueBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(0,0,0,0.12) 100%)',
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILIES.calligraphy,
              fontSize: 66,
              lineHeight: 1.08,
              color: '#FAF6EE',
              letterSpacing: '0.1em',
              textShadow: '0 4px 8px rgba(0, 0, 0, 0.55)',
              whiteSpace: 'nowrap',
            }}
          >
            {title}
          </span>
        </div>
      </div>

      {/* 双线胶囊副标题（复刻参考图2“丞相主簿”、图3“借用颍川士族”） */}
      {subtitle && (
        <div
          style={{
            marginTop: 22,
            padding: '4px',
            borderRadius: 999,
            background: `linear-gradient(180deg, ${palette.badgeBg}F0, ${palette.plaqueBgEnd}F8)`,
            border: '2px solid rgba(25,18,12,0.75)',
            boxShadow: '0 8px 18px rgba(0,0,0,0.45)',
            transform: `scale(${0.85 + 0.15 * flipSpring})`,
            opacity,
          }}
        >
          <div
            style={{
              padding: '6px 36px',
              borderRadius: 999,
              border: `2px solid ${palette.plaqueBorder}`,
              color: '#FAF6EE',
              fontFamily: FONT_FAMILIES.kaiti,
              fontSize: 33,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textShadow: '0 2px 4px rgba(0,0,0,0.5)',
              whiteSpace: 'nowrap',
            }}
          >
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
};
