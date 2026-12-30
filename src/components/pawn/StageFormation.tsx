import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { CharacterAppearance, ExpressionType } from '../../types/schema';
import {
  PawnCharacter,
  PawnGesture,
  PawnMoveSegment,
  SpeechBubbleCue,
} from './PawnCharacter';

export interface StageActorSlot {
  charId: string;
  skinName?: string;
  overrides?: Partial<CharacterAppearance>;
  expressionOverride?: ExpressionType;
  badgeName?: string;
  groupTag?: string;
  x: number; // 基于 1920 画幅的中心 X 坐标
  y: number; // 基于 1080 画幅的脚底基准 Y 坐标
  scale?: number;
  enterFrame?: number;
  propRevealFrame?: number;
  upgradeFlashFrame?: number;
  grayOutAtFrame?: number;

  // === v2.1 活态人物微动效与角色交互直通槽位 ===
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

export interface FocusScheduleItem {
  startFrame: number; // 相对当前分镜的本地起始帧
  actorId?: string;   // undefined 表示全员中性提亮，无单独压暗
}

interface StageFormationProps {
  actors: StageActorSlot[];
  focusedActorId?: string;
  focusSchedule?: FocusScheduleItem[];
  focusTransitionFrames?: number;
}

const getTargetBlend = (actorId: string, focusedId?: string): number => {
  if (!focusedId) return 0;
  return focusedId === actorId ? 1 : -1;
};

/**
 * 计算单角色在当前本地帧上的 C1 连续平滑焦点混合值（-1 ~ +1），彻底消除句间空隙导致的 1 帧闪跳
 */
const computeSmoothFocusBlend = (
  charId: string,
  frame: number,
  schedule: FocusScheduleItem[],
  transitionFrames: number
): number => {
  if (schedule.length === 0) return 0;
  let blend = getTargetBlend(charId, schedule[0].actorId);
  for (let i = 1; i < schedule.length; i++) {
    const seg = schedule[i];
    if (frame < seg.startFrame) break;
    const target = getTargetBlend(charId, seg.actorId);
    const t = interpolate(frame - seg.startFrame, [0, Math.max(1, transitionFrames)], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const smooth = t * t * (3 - 2 * t);
    blend = blend + (target - blend) * smooth;
  }
  return blend;
};

/**
 * 多人同屏梯队排布引擎（自动按 Y 坐标实现前后景深遮挡，支持连续焦点流转与全套活态角色交互）
 */
export const StageFormation: React.FC<StageFormationProps> = ({
  actors,
  focusedActorId,
  focusSchedule,
  focusTransitionFrames = 10,
}) => {
  const frame = useCurrentFrame();
  const sorted = [...actors].sort((a, b) => a.y - b.y);
  const hasActiveFocus = Boolean(focusedActorId);

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {sorted.map((actor) => {
        const focusBlend = focusSchedule
          ? computeSmoothFocusBlend(actor.charId, frame, focusSchedule, focusTransitionFrames)
          : undefined;
        const isFocused =
          focusBlend !== undefined ? focusBlend > 0.35 : focusedActorId === actor.charId;

        return (
          <div
            key={`${actor.charId}-${actor.x}`}
            style={{
              position: 'absolute',
              left: actor.x - 140,
              top: actor.y - 340,
              zIndex: Math.round(actor.y) + (isFocused ? 50 : 0),
            }}
          >
            <PawnCharacter
              charId={actor.charId}
              skinName={actor.skinName}
              overrides={actor.overrides}
              expressionOverride={actor.expressionOverride}
              customBadgeName={actor.badgeName}
              groupTag={actor.groupTag}
              enterFrame={actor.enterFrame ?? 0}
              propRevealFrame={actor.propRevealFrame}
              upgradeFlashFrame={actor.upgradeFlashFrame}
              grayOutAtFrame={actor.grayOutAtFrame}
              scale={actor.scale ?? 1}
              isFocused={isFocused}
              dimUnfocused={hasActiveFocus}
              focusBlend={focusBlend}
              blinkFrames={actor.blinkFrames}
              disableBlink={actor.disableBlink}
              lookX={actor.lookX}
              lookY={actor.lookY}
              headTiltDeg={actor.headTiltDeg}
              nodFrames={actor.nodFrames}
              isSpeaking={actor.isSpeaking}
              gesture={actor.gesture}
              gestureStartFrame={actor.gestureStartFrame}
              tallBoost={actor.tallBoost}
              auraGlow={actor.auraGlow}
              moveSegment={actor.moveSegment}
              speechBubble={actor.speechBubble}
            />
          </div>
        );
      })}
    </div>
  );
};
