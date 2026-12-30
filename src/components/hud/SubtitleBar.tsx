import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_FAMILIES } from '../../styles/fonts';
import { TimelineSentence } from '../../types/schema';

interface SubtitleBarProps {
  sentences: TimelineSentence[];
}

/**
 * 底部书法字幕条（复刻参考图底部圆角半透黑底 + 苍劲行楷大白字，无句末标点）
 */
export const SubtitleBar: React.FC<SubtitleBarProps> = ({ sentences }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  // 同分镜且同子镜内紧邻句间无缝衔接；首句从 0s 即亮出；子镜尾句持续至下镜切点前，彻底杜绝字幕提前消失与跨镜残影
  let activeIdx = -1;
  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    const next = sentences[i + 1];
    const prev = sentences[i - 1];
    const sameSubPrev = !prev?.subId || !s.subId || prev.subId === s.subId;
    const sameSubNext = !next?.subId || !s.subId || next.subId === s.subId;
    const hasSameScenePrev = Boolean(
      prev && prev.sceneId === s.sceneId && sameSubPrev && s.startSec - prev.endSec <= 0.65
    );
    const hasSameSceneNext = Boolean(
      next && next.sceneId === s.sceneId && sameSubNext && next.startSec - s.endSec <= 0.65
    );

    const winStart = i === 0 && s.startSec <= 0.35 ? 0 : hasSameScenePrev ? s.startSec - 0.02 : s.startSec - 0.03;
    const winEnd = hasSameSceneNext
      ? next.startSec - 0.02
      : next
        ? Math.min(Math.max(s.endSec + 0.14, (s.endSec + next.startSec) / 2 - 0.03), next.startSec - 0.06)
        : s.endSec + 0.18;

    if (currentSec >= winStart && currentSec < winEnd) {
      activeIdx = i;
      break;
    }
  }
  if (activeIdx === -1) return null;

  const active = sentences[activeIdx];
  const prev = sentences[activeIdx - 1];
  const next = sentences[activeIdx + 1];
  const sameSubPrev = !prev?.subId || !active.subId || prev.subId === active.subId;
  const sameSubNext = !next?.subId || !active.subId || next.subId === active.subId;
  const continuousFromPrev = Boolean(
    prev && prev.sceneId === active.sceneId && sameSubPrev && active.startSec - prev.endSec <= 0.65
  );
  const continuousToNext = Boolean(
    next && next.sceneId === active.sceneId && sameSubNext && next.startSec - active.endSec <= 0.65
  );

  const startFrame = Math.round(active.startSec * fps);
  const endFrame = Math.round((active.endSec + 0.06) * fps);

  const pop = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 20, stiffness: 220 },
  });

  // 同分镜内连续切句时，黑底框保持稳固不跳动，仅文字做柔和淡入；跨分镜时整体做柔和淡入淡出
  const boxFadeOut = continuousToNext
    ? 1
    : interpolate(frame, [endFrame - 4, endFrame], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const boxOpacity = (continuousFromPrev ? 1 : Math.min(1, pop * 1.4)) * boxFadeOut;
  const boxTransform = continuousFromPrev
    ? 'none'
    : `translateY(${interpolate(pop, [0, 1], [10, 0])}px) scale(${0.97 + 0.03 * pop})`;

  const textOpacity = continuousFromPrev
    ? interpolate(frame - startFrame, [-1, 3], [0.45, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  const cleanText = active.text.replace(/[，。！？；：、“”‘’,.!?;:]/g, ' ').trim();

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 52,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 55,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          padding: '13px 44px 11px',
          borderRadius: 14,
          background: 'rgba(16, 12, 9, 0.92)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.62)',
          border: '1.5px solid rgba(244, 214, 156, 0.24)',
          transform: boxTransform,
          opacity: boxOpacity,
        }}
      >
        <span
          style={{
            fontFamily: FONT_FAMILIES.calligraphy,
            fontSize: 54,
            lineHeight: 1.15,
            color: '#FFFFFF',
            letterSpacing: '0.06em',
            textShadow: '0 3px 6px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.95)',
            whiteSpace: 'nowrap',
            opacity: textOpacity,
          }}
        >
          {cleanText}
        </span>
      </div>
    </div>
  );
};
