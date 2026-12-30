import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const SFX_DIR = 'D:/antigravity/历史Video/public/audio/sfx';
fs.mkdirSync(SFX_DIR, { recursive: true });

const SAMPLE_RATE = 48000;

function writeWavAndConvertToMp3(name, samplesFloat32) {
  const numSamples = samplesFloat32.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  // WAV Header (16-bit mono 48kHz)
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-0.98, Math.min(0.98, samplesFloat32[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  const wavPath = path.join(SFX_DIR, `_tmp_${name}.wav`);
  const mp3Path = path.join(SFX_DIR, `${name}.mp3`);
  fs.writeFileSync(wavPath, buffer);
  execSync(
    `ffmpeg -y -i "${wavPath}" -af "aecho=0.8:0.7:22:0.18,highpass=f=45" -b:a 192k "${mp3Path}"`,
    { stdio: 'ignore' }
  );
  fs.unlinkSync(wavPath);
  console.log(`[SFX] Generated ${name}.mp3`);
}

// 1. 木质战棋落盘声 (chess_drop): 清脆实木共振泛音 (780Hz + 1240Hz + 2150Hz 瞬态敲击)
{
  const dur = 0.28;
  const arr = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  for (let i = 0; i < arr.length; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 42);
    const click = Math.exp(-t * 180) * (Math.random() * 2 - 1) * 0.55;
    const wood =
      Math.sin(2 * Math.PI * 520 * t) * 0.48 +
      Math.sin(2 * Math.PI * 1160 * t) * Math.exp(-t * 65) * 0.36 +
      Math.sin(2 * Math.PI * 2280 * t) * Math.exp(-t * 110) * 0.22;
    arr[i] = (wood * env + click) * 0.85;
  }
  writeWavAndConvertToMp3('chess_drop', arr);
}

// 2. 朱砂石印重重盖章声 (stamp_hit): 厚重案板低频闷响 + 印石接触瞬态
{
  const dur = 0.42;
  const arr = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  for (let i = 0; i < arr.length; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 95 + 130 * Math.exp(-t * 38);
    const body = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 18) * 0.72;
    const slap = (Math.random() * 2 - 1) * Math.exp(-t * 75) * 0.48;
    const stone = Math.sin(2 * Math.PI * 640 * t) * Math.exp(-t * 55) * 0.25;
    arr[i] = (body + slap + stone) * 0.9;
  }
  writeWavAndConvertToMp3('stamp_hit', arr);
}

// 3. 古风竹简画卷拉开声 (scroll_unroll): 柔和宣纸摩擦扫频包络 + 木轴轻叩
{
  const dur = 0.65;
  const arr = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  let lp = 0;
  for (let i = 0; i < arr.length; i++) {
    const t = i / SAMPLE_RATE;
    const bellEnv = Math.sin(Math.PI * Math.min(1, t / 0.58)) ** 1.4;
    const white = Math.random() * 2 - 1;
    const alpha = 0.14 + 0.18 * (t / dur);
    lp = lp + alpha * (white - lp);
    const woodTap =
      t > 0.04 && t < 0.12
        ? Math.sin(2 * Math.PI * 390 * (t - 0.04)) * Math.exp(-(t - 0.04) * 55) * 0.35
        : 0;
    arr[i] = lp * bellEnv * 0.62 + woodTap;
  }
  writeWavAndConvertToMp3('scroll_unroll', arr);
}

// 4. 浑厚中国牛皮大鼓战鼓擂响 (war_drum): 渡江攻城高潮重音
{
  const dur = 1.15;
  const arr = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  for (let i = 0; i < arr.length; i++) {
    const t = i / SAMPLE_RATE;
    const f0 = 62 + 54 * Math.exp(-t * 16);
    const fundamental = Math.sin(2 * Math.PI * f0 * t) * Math.exp(-t * 4.2) * 0.78;
    const overtone = Math.sin(2 * Math.PI * f0 * 1.58 * t) * Math.exp(-t * 8.5) * 0.32;
    const skinAttack = (Math.random() * 2 - 1) * Math.exp(-t * 52) * 0.42;
    arr[i] = (fundamental + overtone + skinAttack) * 0.92;
  }
  writeWavAndConvertToMp3('war_drum', arr);
}
