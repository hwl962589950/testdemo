import React from 'react';
import { useCurrentFrame } from 'remotion';
import { FONT_FAMILIES } from '../../styles/fonts';

// 固定随机种子生成空气微尘粒子
const DUST_PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  x: (i * 197 + 83) % 1920,
  y: (i * 131 + 59) % 1080,
  size: 2 + (i % 3) * 1.3,
  speedX: 0.18 + (i % 4) * 0.08,
  speedY: -0.15 - (i % 3) * 0.07,
  alpha: 0.14 + (i % 4) * 0.06,
}));

export const CinematicFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        position: 'relative',
        width: 1920,
        height: 1080,
        overflow: 'hidden',
        backgroundColor: '#1E1510',
      }}
    >
      {children}

      {/* 空气微尘粒子层（复刻参考图2、3暗处微光浮尘） */}
      <svg
        width="1920"
        height="1080"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 40 }}
      >
        {DUST_PARTICLES.map((p) => {
          const cx = (p.x + frame * p.speedX + 1920) % 1920;
          const cy = (p.y + frame * p.speedY + 1080) % 1080;
          const twinkle = p.alpha * (0.65 + 0.35 * Math.sin(frame * 0.06 + p.id));
          return <circle key={p.id} cx={cx} cy={cy} r={p.size} fill="#FFF5DF" opacity={twinkle} />;
        })}
      </svg>

      {/* 全局复古宣纸肌理微噪点与电影感暗角（Vignette） */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 54%, rgba(12,8,5,0.58) 100%)',
          pointerEvents: 'none',
          zIndex: 42,
        }}
      />

      {/* 右上角专属竖版朱砂红印章：「明史闻」（复刻参考图右上角“史闻”红印） */}
      <div
        style={{
          position: 'absolute',
          top: 34,
          right: 46,
          zIndex: 60,
          pointerEvents: 'none',
          filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.45))',
        }}
      >
        <svg width="54" height="122" viewBox="0 0 54 122">
          <defs>
            <linearGradient id="sealRed" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#D4291E" />
              <stop offset="100%" stopColor="#9E1A12" />
            </linearGradient>
          </defs>
          {/* 古朴不规则椭圆柱形朱砂印泥轮廓 */}
          <path
            d="M 27 3 C 43 4, 49 16, 48 34 L 49 88 C 48 107, 41 118, 26 119 C 12 118, 5 106, 6 86 L 5 35 C 6 15, 13 4, 27 3 Z"
            fill="url(#sealRed)"
            stroke="rgba(255, 226, 210, 0.25)"
            strokeWidth="1.2"
          />
          <path
            d="M 27 8 C 39 9, 43 19, 43 35 L 43 87 C 42 103, 37 112, 26 113 C 16 112, 11 102, 11 86 L 11 36 C 11 19, 16 9, 27 8 Z"
            fill="none"
            stroke="rgba(255, 244, 230, 0.42)"
            strokeWidth="1.2"
            strokeDasharray="18 3 12 2"
          />
          <text
            x="27"
            y="34"
            textAnchor="middle"
            fill="#FAF3E6"
            fontFamily={FONT_FAMILIES.lishu}
            fontSize="24"
            fontWeight="bold"
          >
            明
          </text>
          <text
            x="27"
            y="66"
            textAnchor="middle"
            fill="#FAF3E6"
            fontFamily={FONT_FAMILIES.lishu}
            fontSize="24"
            fontWeight="bold"
          >
            史
          </text>
          <text
            x="27"
            y="98"
            textAnchor="middle"
            fill="#FAF3E6"
            fontFamily={FONT_FAMILIES.lishu}
            fontSize="24"
            fontWeight="bold"
          >
            闻
          </text>
        </svg>
      </div>
    </div>
  );
};
