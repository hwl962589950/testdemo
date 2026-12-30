import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_FAMILIES } from '../../styles/fonts';

interface EvidenceCardProps {
  sourceBook: string; // 如：《明太祖实录·卷一》
  prefixText: string;
  highlightText: string; // 动态划出朱红下划线的核心考据词
  suffixText: string;
  enterFrame?: number;
  highlightStartFrame?: number;
  exitFrame?: number;
  side?: 'right' | 'left';
  top?: number;
  leftBannerText?: string; // 默认“史料”，钩子镜可传“传闻”/“秘闻”
  stampText?: string;      // 默认“证”，钩子镜可传“疑”/“伪”/“秘”
}

/**
 * 「史料·证」竹简宣纸考据弹窗卡（1:1 复刻参考图1右侧核心信任背书组件，兼容黄金5秒野史暴击钩）
 */
export const EvidenceCard: React.FC<EvidenceCardProps> = ({
  sourceBook,
  prefixText,
  highlightText,
  suffixText,
  enterFrame = 12,
  highlightStartFrame = 34,
  exitFrame,
  side = 'right',
  top = 392,
  leftBannerText = '史料',
  stampText = '证',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < enterFrame) return null;
  if (exitFrame !== undefined && frame >= exitFrame + 10) return null;

  const cardSpring = spring({
    frame: frame - enterFrame,
    fps,
    config: { damping: 9.5, stiffness: 205, mass: 0.78 },
  });
  const exitFade =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + 8], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  // 右上角 [证] 字方印重重盖下动画（强弹性回弹 + 朱砂墨环冲击波！）
  const stampDelay = enterFrame + 10;
  const stampSpring = spring({
    frame: Math.max(0, frame - stampDelay),
    fps,
    config: { damping: 7.4, stiffness: 290, mass: 0.65 },
  });
  const stampScale = frame < stampDelay ? 0 : interpolate(stampSpring, [0, 1], [2.45, 1]);
  const stampOpacity = frame < stampDelay ? 0 : Math.min(1, (frame - stampDelay) / 3);
  const stampRingT = frame < stampDelay ? 0 : Math.min(1, (frame - stampDelay) / 14);

  // 朱红关键词下划线从左向右划出
  const underlineProg = interpolate(
    frame - highlightStartFrame,
    [0, 18],
    [0, 100],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const slideOffset = side === 'left' ? -108 : 108;
  const startRot = side === 'left' ? -4.2 : 4.2;
  const endRot = side === 'left' ? -0.6 : 0.6;

  return (
    <div
      style={{
        position: 'absolute',
        ...(side === 'left' ? { left: 92 } : { right: 92 }),
        top,
        width: 642,
        minHeight: 236,
        display: 'flex',
        borderRadius: 10,
        overflow: 'hidden',
        border: '2.5px solid #241911',
        boxShadow: '0 16px 34px rgba(0, 0, 0, 0.55)',
        transform: `translateX(${interpolate(cardSpring, [0, 1], [slideOffset, 0]).toFixed(1)}px) rotate(${interpolate(cardSpring, [0, 1], [startRot, endRot]).toFixed(2)}deg) scale(${(0.86 + 0.14 * cardSpring).toFixed(4)})`,
        opacity: Math.min(1, cardSpring * 1.45) * exitFade,
        zIndex: 35,
      }}
    >
      {/* 左侧朱砂红竖栏：“史料” */}
      <div
        style={{
          width: 62,
          background: 'linear-gradient(180deg, #AD281D 0%, #851A12 100%)',
          borderRight: '2px solid #59120C',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          padding: '16px 0',
        }}
      >
        {leftBannerText.slice(0, 2).split('').map((ch, idx) => (
          <span
            key={idx}
            style={{
              fontFamily: FONT_FAMILIES.kaiti,
              fontSize: 32,
              fontWeight: 700,
              color: '#FAF3E6',
              lineHeight: 1.15,
            }}
          >
            {ch}
          </span>
        ))}
      </div>

      {/* 右侧古籍宣纸正文区 */}
      <div
        style={{
          flex: 1,
          background: 'linear-gradient(135deg, #DFD4BE 0%, #CBC0A6 100%)',
          padding: '18px 28px 22px',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        {/* 顶部史书出处与分割细线 */}
        <div
          style={{
            paddingBottom: 10,
            marginBottom: 14,
            borderBottom: '1.5px solid rgba(90, 72, 52, 0.35)',
            fontFamily: FONT_FAMILIES.kaiti,
            fontSize: 23,
            fontWeight: 700,
            color: '#3B2E22',
            letterSpacing: 1,
          }}
        >
          {sourceBook}
        </div>

        {/* 右上角 [证] 字朱红方印 + 盖印冲击波环 */}
        {stampRingT > 0.02 && stampRingT < 0.98 && (
          <div
            style={{
              position: 'absolute',
              top: 37,
              right: 45,
              width: 56 + stampRingT * 86,
              height: 56 + stampRingT * 86,
              borderRadius: '50%',
              transform: 'translate(50%, -50%)',
              border: `3px solid rgba(176, 36, 26, ${((1 - stampRingT) * 0.72).toFixed(3)})`,
              pointerEvents: 'none',
            }}
          />
        )}
        <div
          style={{
            position: 'absolute',
            top: 12,
            right: 20,
            width: 50,
            height: 50,
            border: '3px solid #A3241A',
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `rotate(8deg) scale(${stampScale})`,
            opacity: stampOpacity,
            background: 'rgba(163, 36, 26, 0.06)',
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              border: '1.5px solid #A3241A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#A3241A',
              fontFamily: FONT_FAMILIES.lishu,
              fontSize: stampText.length > 1 ? 18 : 30,
              fontWeight: 700,
            }}
          >
            {stampText}
          </div>
        </div>

        {/* 史料原文 + 关键句朱红高亮与生长下划线（手机端大字号优化） */}
        <div
          style={{
            fontFamily: FONT_FAMILIES.kaiti,
            fontSize: 34,
            lineHeight: 1.48,
            color: '#1F1812',
            fontWeight: 700,
            letterSpacing: 1.1,
          }}
        >
          <span>{prefixText}</span>
          <span
            style={{
              position: 'relative',
              color: '#9E1F16',
              display: 'inline',
              backgroundImage: 'linear-gradient(#A62217, #A62217)',
              backgroundPosition: '0 100%',
              backgroundRepeat: 'no-repeat',
              backgroundSize: `${underlineProg}% 3.5px`,
              paddingBottom: 3,
            }}
          >
            {highlightText}
          </span>
          <span>{suffixText}</span>
        </div>
      </div>
    </div>
  );
};
