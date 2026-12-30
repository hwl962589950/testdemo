import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const EPISODES_DIR = path.join(ROOT, '剧集');
const TEMPLATE_DIR = path.join(EPISODES_DIR, '_剧集模板');

const [, , cmd, arg1, arg2] = process.argv;

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) throw new Error('缺少 .env 配置文件');
  return Object.fromEntries(
    fs
      .readFileSync(envPath, 'utf8')
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => {
        const idx = line.indexOf('=');
        return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
      })
  );
}

function resolveEpisodeDir(folderInput) {
  if (!folderInput) throw new Error('请指定剧集文件夹名称，例如 "【朱元璋发家史】"');
  const exact = path.join(EPISODES_DIR, folderInput);
  if (fs.existsSync(exact)) return exact;
  const bracketed = path.join(EPISODES_DIR, `【${folderInput.replace(/[【】]/g, '')}】`);
  if (fs.existsSync(bracketed)) return bracketed;
  throw new Error(`未找到剧集目录: ${exact}`);
}

function syncEpisodeAudio(epDir) {
  const meta = JSON.parse(fs.readFileSync(path.join(epDir, 'episode.meta.json'), 'utf8'));
  const pubTarget = path.join(ROOT, 'public', 'episodes', meta.id);
  fs.mkdirSync(pubTarget, { recursive: true });
  for (const f of ['master_vo.mp3', 'master_bgm.mp3']) {
    const src = path.join(epDir, 'audio', f);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(pubTarget, f));
    }
  }
  console.log(`[Sync] 已同步 ${meta.folderName} 音频至 public/episodes/${meta.id}/`);
  return meta;
}

async function callDoubao(env, textPrompt, outPath, speechRate = 0) {
  const res = await fetch(env.DOUBAO_TTS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': env.DOUBAO_TTS_API_KEY,
    },
    body: JSON.stringify({
      model: env.DOUBAO_TTS_MODEL || 'seed-audio-1.0',
      text_prompt: textPrompt,
      audio_config: {
        format: 'mp3',
        sample_rate: 48000,
        pitch_rate: 0,
        speech_rate: speechRate,
        loudness_rate: 0,
      },
      watermark: {},
    }),
  });
  if (!res.ok) throw new Error(`Doubao API Error (${res.status}): ${await res.text()}`);
  const data = await res.json();
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, Buffer.from(data.audio, 'base64'));
  return data.duration;
}

if (cmd === 'list') {
  const dirs = fs
    .readdirSync(EPISODES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_'));
  console.log('=== 明史闻 · 剧集列表 ===');
  for (const d of dirs) {
    const metaPath = path.join(EPISODES_DIR, d.name, 'episode.meta.json');
    if (fs.existsSync(metaPath)) {
      const m = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      const mp4 = path.join(EPISODES_DIR, d.name, '成片输出', m.outputFileName);
      console.log(
        `- ${d.name} | ID: ${m.id} | 帧数: ${m.durationInFrames} (${(m.durationInFrames / m.fps).toFixed(1)}s) | 成片: ${fs.existsSync(mp4) ? '已生成' : '待渲染'}`
      );
    }
  }
} else if (cmd === 'new') {
  if (!arg1 || !arg2) {
    throw new Error('用法: npm run ep:new -- "【徐达的一生】" Ep02-XuDaLife');
  }
  const cleanTitle = arg1.replace(/[【】]/g, '');
  const folderName = `【${cleanTitle}】`;
  const epId = arg2;
  if (!/^[A-Za-z0-9-]+$/.test(epId)) {
    throw new Error('Composition ID 只能包含英文字母、数字与连字符 (-)，例如 Ep02-XuDaLife');
  }
  const targetDir = path.join(EPISODES_DIR, folderName);
  const existingPlan = path.join(targetDir, '文案分镜策划案.md');
  const metaExists = fs.existsSync(path.join(targetDir, 'episode.meta.json'));
  if (metaExists) {
    throw new Error(`剧集工程已初始化: ${targetDir}`);
  }
  fs.mkdirSync(path.join(targetDir, 'audio'), { recursive: true });
  fs.mkdirSync(path.join(targetDir, '成片输出', '抽帧质检'), { recursive: true });

  for (const file of ['episode.meta.json', 'script.json', 'timeline.json', 'EpisodeScene.tsx']) {
    const content = fs
      .readFileSync(path.join(TEMPLATE_DIR, file), 'utf8')
      .replaceAll('__EPISODE_ID__', epId)
      .replaceAll('__FOLDER_NAME__', folderName)
      .replaceAll('__CLEAN_TITLE__', cleanTitle);
    fs.writeFileSync(path.join(targetDir, file), content, 'utf8');
  }
  if (fs.existsSync(existingPlan)) {
    console.log(`[Info] 已保留前置阶段生成的《文案分镜策划案.md》`);
  }
  console.log(`[Success] 已初始化新剧集目录: 剧集/${folderName} (ID: ${epId})`);
  console.log(`下一步: 1) 在 src/episodesRegistry.ts 注册该剧集; 2) 编写 script.json 与 EpisodeScene.tsx`);
} else if (cmd === 'sync') {
  const epDir = resolveEpisodeDir(arg1);
  syncEpisodeAudio(epDir);
} else if (cmd === 'tts') {
  const epDir = resolveEpisodeDir(arg1);
  const env = loadEnv();
  const meta = JSON.parse(fs.readFileSync(path.join(epDir, 'episode.meta.json'), 'utf8'));
  const script = JSON.parse(fs.readFileSync(path.join(epDir, 'script.json'), 'utf8'));

  const allLines = script.scenes.flatMap((s) => s.lines).join('');
  const voPrompt = `安静专业录音棚，无背景音乐，无环境杂音。${script.voicePersona}用沉稳凝重、节奏分明的语气朗读，句号处留出清晰停顿：“${allLines}”`;

  console.log(`[TTS] 正在为 ${meta.folderName} 合成豆包旁白与专属 BGM...`);
  const rawVoPath = path.join(epDir, 'audio', 'raw_vo.mp3');
  const rawBgmPath = path.join(epDir, 'audio', 'raw_bgm.mp3');

  await Promise.all([
    callDoubao(env, voPrompt, rawVoPath, 0),
    callDoubao(env, meta.bgmPrompt, rawBgmPath, 0),
  ]);
  console.log(`[TTS] 原始音频已保存至 剧集/${meta.folderName}/audio/`);
} else if (cmd === 'render') {
  const epDir = resolveEpisodeDir(arg1);
  const meta = syncEpisodeAudio(epDir);
  const outDir = path.join(epDir, '成片输出');
  const qaDir = path.join(outDir, '抽帧质检');
  fs.mkdirSync(qaDir, { recursive: true });
  const mp4Path = path.join(outDir, meta.outputFileName);

  console.log(`[Render] 开始渲染 ${meta.folderName} (${meta.id}) -> ${mp4Path}`);
  execSync(`npx tsc --noEmit`, { stdio: 'inherit' });
  execSync(
    `npx remotion render src/index.ts ${meta.id} "${mp4Path}" --codec=h264 --crf=18`,
    { stdio: 'inherit' }
  );

  // 自动按比例抽取 5 张关键帧供 AI 视觉质检
  const totalSec = meta.durationInFrames / meta.fps;
  const sampleRatios = [0.16, 0.36, 0.56, 0.74, 0.92];
  sampleRatios.forEach((r, idx) => {
    const t = (totalSec * r).toFixed(2);
    const jpg = path.join(qaDir, `qa_frame_${idx + 1}_${t}s.jpg`);
    try {
      execSync(`ffmpeg -y -ss ${t} -i "${mp4Path}" -frames:v 1 "${jpg}"`, { stdio: 'ignore' });
    } catch {
      // ignore non-critical stderr
    }
  });
  console.log(`[QA] 已自动抽取 5 张质检关键帧至: 剧集/${meta.folderName}/成片输出/抽帧质检/`);
} else {
  console.log('支持命令: list | new | sync | tts | render');
}
