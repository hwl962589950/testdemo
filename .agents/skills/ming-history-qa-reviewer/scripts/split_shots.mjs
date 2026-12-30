#!/usr/bin/env node
/**
 * 「明史闻」第三阶段多模态成片质检 —— 通用帧精确分镜切片工具
 *
 * 用法：
 *   node split_shots.mjs --episode "【明孝宗朱祐樘】"
 *   node split_shots.mjs --timetable "<分镜时间表.md>" --video "<成片.mp4>" [--out "<输出目录>"]
 *
 * 可选参数：
 *   --fps 30            视频帧率（默认 30）
 *   --concurrency 5     ffmpeg 并发路数（默认 5）
 *   --anchor-sec 13.5   基准音色锚点音频时长上限秒数（默认自动取前 2~3 镜，上限 15s）
 *   --workspace <path>  工程根目录（默认当前工作目录）
 *   --help              显示帮助
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

function printHelp() {
  console.log(`
「明史闻」通用帧精确分镜切片工具

用法:
  node split_shots.mjs --episode "【剧集名称】" [选项]
  node split_shots.mjs --timetable <分镜时间表.md> --video <成片.mp4> [选项]

选项:
  --episode <name>      剧集文件夹名（自动定位 剧集/<name>/分镜时间表.md 与 成片输出/ 最新成片）
  --timetable <path>    显式指定 分镜时间表.md 路径
  --video <path>        显式指定源高清成片 .mp4 路径
  --out <path>          显式指定输出目录（默认 成片输出/分镜切片_YYYYMMDD）
  --fps <num>           视频帧率，默认 30
  --concurrency <num>   ffmpeg 并发切片路数，默认 5
  --anchor-sec <num>    音色锚点音频秒数（不传则自动取前 2~3 镜，约 10~15s）
  --workspace <path>    工程根目录，默认 process.cwd()
  --help                打印此帮助信息
`);
}

function parseArgs(argv) {
  const opts = {
    episode: null,
    timetable: null,
    video: null,
    out: null,
    fps: 30,
    concurrency: 5,
    anchorSec: null,
    workspace: process.cwd(),
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--episode') opts.episode = argv[++i];
    else if (a === '--timetable') opts.timetable = argv[++i];
    else if (a === '--video') opts.video = argv[++i];
    else if (a === '--out') opts.out = argv[++i];
    else if (a === '--fps') opts.fps = Number(argv[++i]);
    else if (a === '--concurrency') opts.concurrency = Math.max(1, Number(argv[++i]));
    else if (a === '--anchor-sec') opts.anchorSec = Number(argv[++i]);
    else if (a === '--workspace') opts.workspace = argv[++i];
    else throw new Error(`未知参数: ${a}（使用 --help 查看用法）`);
  }
  return opts;
}

function todayStamp() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

function stripMd(s) {
  return (s || '').replace(/\*\*/g, '').replace(/`/g, '').trim();
}

function getLastChineseChar(text) {
  const matches = (text || '').match(/[\u4e00-\u9fa5]/g);
  return matches ? matches[matches.length - 1] : '';
}

function findLatestMp4(outRoot, episodeName) {
  const preferred = path.join(outRoot, `${episodeName}_高清成片.mp4`);
  if (fs.existsSync(preferred)) return preferred;
  if (!fs.existsSync(outRoot)) {
    throw new Error(`未找到成片输出目录: ${outRoot}`);
  }
  const candidates = fs
    .readdirSync(outRoot)
    .filter((f) => f.toLowerCase().endsWith('.mp4'))
    .map((f) => {
      const full = path.join(outRoot, f);
      return { full, st: fs.statSync(full), name: f };
    })
    .filter((x) => x.st.isFile() && !x.name.includes('无口播'))
    .sort((a, b) => b.st.mtimeMs - a.st.mtimeMs);
  if (!candidates.length) {
    throw new Error(`在 ${outRoot} 下未找到可用的成片 .mp4 文件`);
  }
  return candidates[0].full;
}

function parseTimetable(mdPath, fps) {
  const md = fs.readFileSync(mdPath, 'utf8');
  const lines = md.split(/\r?\n/);
  const shots = [];
  const audioMetaMap = new Map();

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) continue;
    const cols = trimmed
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());

    // 主分镜表（8 列：镜号 | 大章 | 分级 | 帧段 | 时长 | bgId | 对应字幕句 | 视觉画面摘要）
    if (cols.length >= 8) {
      const shotId = stripMd(cols[0]);
      const frameRange = stripMd(cols[3]);
      const fm = frameRange.match(/^(\d+)\s*(?:→|->|–|-|~)\s*(\d+)$/);
      if (fm && /^[A-Za-z0-9_-]+$/.test(shotId) && !/^B\d+$/.test(shotId)) {
        const startFrame = Number(fm[1]);
        const endFrame = Number(fm[2]);
        if (endFrame <= startFrame) {
          throw new Error(`分镜 ${shotId} 帧段非法: ${frameRange}`);
        }
        const chapter = stripMd(cols[1]);
        const tier = stripMd(cols[2]);
        const durLabel = stripMd(cols[4]);
        const bgId = stripMd(cols[5]);
        const subtitles = stripMd(cols[6]);
        const visualSummary = stripMd(cols[7]);
        const subtitleClauses = subtitles
          .split('/')
          .map((p) => p.trim())
          .filter(Boolean);
        const lastClause = subtitleClauses.length
          ? subtitleClauses[subtitleClauses.length - 1]
          : subtitles;
        const lastChar = getLastChineseChar(lastClause);
        shots.push({
          idx: shots.length + 1,
          shotId,
          chapter,
          tier,
          startFrame,
          endFrame,
          frameCount: endFrame - startFrame,
          startSec: Number((startFrame / fps).toFixed(6)),
          endSec: Number((endFrame / fps).toFixed(6)),
          durationSec: Number(((endFrame - startFrame) / fps).toFixed(6)),
          durLabel,
          bgId,
          subtitles,
          subtitleClauses,
          lastClause,
          lastChar,
          visualSummary,
        });
        continue;
      }
    }

    // 配音台账表（9 列：段号 | 镜号 | 章节 | 情感标签 | 字数 | 净时长 | 语速 | 起播秒数 | 尾停顿）
    if (cols.length === 9) {
      const segId = stripMd(cols[0]);
      if (!/^B\d+$/.test(segId)) continue;
      const shotId = stripMd(cols[1]);
      audioMetaMap.set(shotId, {
        segId,
        chapter: stripMd(cols[2]),
        emotionTag: stripMd(cols[3]),
        charCount: Number(stripMd(cols[4])),
        netDuration: stripMd(cols[5]),
        speed: stripMd(cols[6]),
        voStartSec: stripMd(cols[7]),
        tailPause: stripMd(cols[8]),
      });
    }
  }

  if (!shots.length) {
    throw new Error(`未能从 ${mdPath} 解析出任何有效分镜行（检查表头是否含 镜号/帧段 列）`);
  }

  const padWidth = Math.max(2, String(shots.length).length);
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    s.fileName = `${String(s.idx).padStart(padWidth, '0')}_${s.shotId}.mp4`;
    s.audioMeta = audioMetaMap.get(s.shotId) || null;
    s.prevSummary =
      i > 0
        ? `${shots[i - 1].shotId}（${shots[i - 1].bgId}）：${shots[i - 1].visualSummary}`
        : '无（本镜为片头首镜）';
    s.nextSummary =
      i < shots.length - 1
        ? `${shots[i + 1].shotId}（${shots[i + 1].bgId}）：${shots[i + 1].visualSummary}`
        : '无（本镜为片尾末镜）';
  }
  return shots;
}

function runCmd(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { windowsHide: true });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += d.toString()));
    child.stderr.on('data', (d) => (stderr += d.toString()));
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`${cmd} exited with ${code}: ${stderr.slice(-600)}`));
    });
  });
}

async function probeDuration(filePath) {
  const { stdout } = await runCmd('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    filePath,
  ]);
  return Number(stdout.trim());
}

async function runPool(items, concurrency, fn) {
  let nextIdx = 0;
  let done = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const i = nextIdx++;
      if (i >= items.length) break;
      await fn(items[i], i);
      done++;
      if (done % 10 === 0 || done === items.length) {
        console.log(`切片进度: ${done}/${items.length}`);
      }
    }
  });
  await Promise.all(workers);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  let timetablePath = opts.timetable;
  let videoPath = opts.video;
  let outDir = opts.out;

  if (opts.episode) {
    const epDir = path.join(opts.workspace, '剧集', opts.episode);
    if (!timetablePath) timetablePath = path.join(epDir, '分镜时间表.md');
    if (!videoPath) videoPath = findLatestMp4(path.join(epDir, '成片输出'), opts.episode);
    if (!outDir) outDir = path.join(epDir, '成片输出', `分镜切片_${todayStamp()}`);
  }

  if (!timetablePath || !videoPath) {
    throw new Error('必须提供 --episode 或同时提供 --timetable 与 --video（使用 --help 查看用法）');
  }
  if (!fs.existsSync(timetablePath)) throw new Error(`分镜时间表不存在: ${timetablePath}`);
  if (!fs.existsSync(videoPath)) throw new Error(`源视频不存在: ${videoPath}`);
  if (!outDir) outDir = path.join(path.dirname(videoPath), `分镜切片_${todayStamp()}`);

  const srcStat = fs.statSync(videoPath);
  const srcDur = await probeDuration(videoPath);
  console.log(`源视频: ${videoPath}`);
  console.log(`大小: ${(srcStat.size / 1024 / 1024).toFixed(2)} MB | 时长: ${srcDur.toFixed(3)}s | 修改时间: ${srcStat.mtime.toISOString()}`);
  console.log(`时间表: ${timetablePath}`);
  console.log(`输出目录: ${outDir}`);

  fs.mkdirSync(outDir, { recursive: true });
  const shots = parseTimetable(timetablePath, opts.fps);
  console.log(`解析完成: 共 ${shots.length} 个分镜，fps=${opts.fps}`);

  // 自动计算音色锚点音频时长（前 2~3 镜，控制 10~15s）
  let anchorSec = opts.anchorSec;
  if (!anchorSec || Number.isNaN(anchorSec)) {
    anchorSec = 0;
    for (let i = 0; i < Math.min(3, shots.length); i++) {
      if (anchorSec + shots[i].durationSec <= 15.0 || i === 0) {
        anchorSec = shots[i].endSec;
      } else {
        break;
      }
    }
    anchorSec = Math.min(srcDur, Math.max(5.0, anchorSec));
  }

  const anchorPath = path.join(outDir, '00_timbre_anchor.mp3');
  console.log(`提取基准音色锚点 (0.00s → ${anchorSec.toFixed(2)}s)...`);
  await runCmd('ffmpeg', [
    '-y',
    '-i',
    videoPath,
    '-ss',
    '0',
    '-t',
    anchorSec.toFixed(3),
    '-vn',
    '-c:a',
    'libmp3lame',
    '-b:a',
    '192k',
    anchorPath,
  ]);
  const anchorStat = fs.statSync(anchorPath);
  console.log(`锚点完成: ${anchorPath} (${Math.round(anchorStat.size / 1024)} KB)`);

  // 帧精确重编码切片（禁用 -c copy 以免 GOP 漂移与尾字截断）
  console.log(`开始帧精确重编码切片（并发 ${opts.concurrency}）...`);
  const t0 = Date.now();
  await runPool(shots, opts.concurrency, async (shot) => {
    const outPath = path.join(outDir, shot.fileName);
    const preSeek = shot.startSec > 2 ? shot.startSec - 2 : 0;
    const delta = shot.startSec > 2 ? 2 : shot.startSec;
    await runCmd('ffmpeg', [
      '-y',
      '-ss',
      preSeek.toFixed(6),
      '-i',
      videoPath,
      '-ss',
      delta.toFixed(6),
      '-t',
      shot.durationSec.toFixed(6),
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '20',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-ar',
      '48000',
      '-movflags',
      '+faststart',
      outPath,
    ]);
    const st = fs.statSync(outPath);
    if (st.size === 0) throw new Error(`输出文件为 0 字节: ${shot.fileName}`);
    shot.outPath = outPath;
    shot.fileSizeBytes = st.size;
  });
  console.log(`全部 ${shots.length} 镜切片完成，耗时 ${((Date.now() - t0) / 1000).toFixed(1)}s`);

  // 抽查头 / 中 / 尾 3 镜校验时长精度
  const checkIndices = Array.from(
    new Set([0, Math.floor((shots.length - 1) / 2), shots.length - 1])
  );
  const spotChecks = [];
  for (const idx of checkIndices) {
    const s = shots[idx];
    const actualDur = await probeDuration(s.outPath);
    const diff = Math.abs(actualDur - s.durationSec);
    spotChecks.push({ fileName: s.fileName, expectedSec: s.durationSec, actualSec: actualDur, diffSec: Number(diff.toFixed(4)) });
    console.log(`校验 ${s.fileName}: 预期=${s.durationSec.toFixed(3)}s 实测=${actualDur.toFixed(3)}s 误差=${diff.toFixed(4)}s`);
    if (diff > 0.15) {
      throw new Error(`切片时长误差超限 (${s.fileName}: diff=${diff.toFixed(3)}s > 0.15s)`);
    }
  }

  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(
    manifestPath,
    JSON.stringify(
      {
        sourceVideo: videoPath,
        sourceModifiedAt: srcStat.mtime.toISOString(),
        sourceDurationSec: Number(srcDur.toFixed(3)),
        timetablePath,
        generatedAt: new Date().toISOString(),
        fps: opts.fps,
        anchorAudio: anchorPath,
        anchorDurationSec: Number(anchorSec.toFixed(3)),
        totalShots: shots.length,
        spotChecks,
        shots,
      },
      null,
      2
    ),
    'utf8'
  );
  console.log(`清单已写入: ${manifestPath}`);
}

main().catch((err) => {
  console.error(`[ERROR] ${err.message}`);
  process.exit(1);
});
