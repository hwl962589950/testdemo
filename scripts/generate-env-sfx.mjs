import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const SFX_DIR = path.join(ROOT, 'public', 'audio', 'sfx');
fs.mkdirSync(SFX_DIR, { recursive: true });

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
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

async function generateFoley(env, name, prompt, maxSec) {
  console.log(`[Doubao Foley] Generating ${name}.mp3 ...`);
  const res = await fetch(env.DOUBAO_TTS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': env.DOUBAO_TTS_API_KEY,
    },
    body: JSON.stringify({
      model: env.DOUBAO_TTS_MODEL || 'seed-audio-1.0',
      text_prompt: prompt,
      audio_config: {
        format: 'mp3',
        sample_rate: 48000,
        pitch_rate: 0,
        speech_rate: 0,
        loudness_rate: 0,
      },
      watermark: {},
    }),
  });
  if (!res.ok) {
    throw new Error(`Doubao API Error (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  const rawPath = path.join(SFX_DIR, `_raw_${name}.mp3`);
  const outPath = path.join(SFX_DIR, `${name}.mp3`);
  fs.writeFileSync(rawPath, Buffer.from(data.audio, 'base64'));

  // 去头尾静音 + 裁剪至精准时长 + 响度均衡与平滑淡入淡出
  const fadeOutStart = Math.max(0.2, maxSec - 0.35).toFixed(2);
  execSync(
    `ffmpeg -y -i "${rawPath}" -af "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-42dB,atrim=0:${maxSec},afade=t=in:st=0:d=0.08,afade=t=out:st=${fadeOutStart}:d=0.35,loudnorm=I=-16:TP=-1.5:LRA=9" -b:a 192k "${outPath}"`,
    { stdio: 'ignore' }
  );
  fs.unlinkSync(rawPath);
  const stat = fs.statSync(outPath);
  console.log(`[Doubao Foley] Saved ${name}.mp3 (${stat.size} bytes)`);
}

const env = loadEnv();

await Promise.all([
  generateFoley(
    env,
    'fire_crackle',
    '纯环境音效，无人声，无背景音乐。真实电影级古代木构宫殿冲天大火燃烧声：厚重低沉的熊熊烈焰呼啸轰鸣铺底，夹杂干木梁柱爆裂噼啪燃烧声与火星迸溅，充满真实火场压迫感。',
    4.0
  ),
  generateFoley(
    env,
    'horse_horn',
    '纯环境音效，无人声，无背景音乐。古代战场上十余匹战马在夯土路上急促清脆奔跑的真实马蹄哒哒声，伴随一声由远及近苍凉浑厚的古代青铜战角号声长鸣。',
    3.2
  ),
  generateFoley(
    env,
    'heavy_gate_creak',
    '纯环境音效，无人声，无背景音乐。古代城楼极其沉重巨大的包铁木质城门被缓缓推开的真实声响：厚重木门轴与铁环摩擦发出深沉绵长的吱呀嘎吱声，伴随木门低频震动回响。',
    2.8
  ),
]);
