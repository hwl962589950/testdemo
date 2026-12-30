import React from 'react';
import ep01Meta from '../剧集/【朱元璋发家史】/episode.meta.json';
import { EpisodeScene as Ep01Scene } from '../剧集/【朱元璋发家史】/EpisodeScene';
import ep02Meta from '../剧集/【徐达的一生】/episode.meta.json';
import { EpisodeScene as Ep02Scene } from '../剧集/【徐达的一生】/EpisodeScene';
import ep03Meta from '../剧集/【马皇后的一生】/episode.meta.json';
import { EpisodeScene as Ep03Scene } from '../剧集/【马皇后的一生】/EpisodeScene';
import ep04Meta from '../剧集/【蓝玉传】/episode.meta.json';
import { EpisodeScene as Ep04Scene } from '../剧集/【蓝玉传】/EpisodeScene';
import ep05Meta from '../剧集/【朱允炆的一生】/episode.meta.json';
import ep05PacedTimeline from '../剧集/【朱允炆的一生】/timeline_emo.json';
import { EpisodeScene as Ep05Scene } from '../剧集/【朱允炆的一生】/EpisodeScene';
import { EpisodeSceneFastCut as Ep05SceneFastCut } from '../剧集/【朱允炆的一生】/EpisodeSceneFastCut';
import { EpisodeSceneTiered as Ep05SceneTiered } from '../剧集/【朱允炆的一生】/EpisodeSceneTiered';
import ep06Meta from '../剧集/【大明战神朱祁镇】/episode.meta.json';
import { EpisodeScene as Ep06Scene } from '../剧集/【大明战神朱祁镇】/EpisodeScene';
import ep07Meta from '../剧集/【明宪宗朱见深】/episode.meta.json';
import { EpisodeScene as Ep07Scene } from '../剧集/【明宪宗朱见深】/EpisodeScene';
import ep08Meta from '../剧集/【明孝宗朱祐樘】/episode.meta.json';
import { EpisodeScene as Ep08Scene } from '../剧集/【明孝宗朱祐樘】/EpisodeScene';

export interface RegisteredEpisode {
  id: string;
  folderName: string;
  title: string;
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.FC<any>;
  defaultProps?: Record<string, unknown>;
}

/**
 * 全局剧集注册表
 * 每当通过 `npm run ep:new` 创建新剧集（如【徐达的一生】）时，在此数组追加注册即可在 Remotion Studio 独立预览与渲染。
 */
export const EPISODES_REGISTRY: RegisteredEpisode[] = [
  {
    ...ep01Meta,
    component: Ep01Scene,
  },
  {
    ...ep02Meta,
    component: Ep02Scene,
  },
  {
    ...ep03Meta,
    component: Ep03Scene,
  },
  {
    ...ep04Meta,
    component: Ep04Scene,
  },
  {
    ...ep05Meta,
    component: Ep05Scene,
  },
  {
    ...ep05Meta,
    id: `${ep05Meta.id}-FastCut`,
    title: `${ep05Meta.title}（3秒快切版）`,
    component: Ep05SceneFastCut,
  },
  {
    ...ep05Meta,
    id: `${ep05Meta.id}-Tiered`,
    title: `${ep05Meta.title}（分级舒适版）`,
    durationInFrames: ep05PacedTimeline.totalFrames,
    component: Ep05SceneTiered,
  },
  {
    ...ep06Meta,
    component: Ep06Scene,
    defaultProps: {
      showSubtitles: true,
      enableVo: true,
      enableSfx: true,
      showShotHud: false,
    },
  },
  {
    ...ep07Meta,
    component: Ep07Scene,
    defaultProps: {
      showSubtitles: true,
      enableVo: true,
      enableSfx: true,
      showShotHud: false,
    },
  },
  {
    ...ep08Meta,
    component: Ep08Scene,
    defaultProps: {
      showSubtitles: true,
      enableVo: true,
      enableSfx: true,
      showShotHud: false,
    },
  },
];
