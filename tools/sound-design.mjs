// 固定种子的 48 kHz PCM 合成。无需声卡、网络或 Web Audio 实时播放。
import { mkdirSync, writeFileSync } from 'node:fs';
const rate = 48000;
const tau = Math.PI * 2;
let state = 0x1aafc337;
function noise() {
  state ^= state << 13;
  state ^= state >>> 17;
  state ^= state << 5;
  return (state >>> 0) / 2147483648 - 1;
}
mkdirSync('public/audio', { recursive: true });
function wave(name, seconds, sample, peak) {
  const count = Math.round(rate * seconds),
    buf = Buffer.alloc(44 + count * 4);
  buf.write('RIFF');
  buf.writeUInt32LE(buf.length - 8, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(count * 4, 40);
  const signal = new Float32Array(count * 2);
  let max = 1e-9;
  for (let i = 0; i < count; i++) {
    const [l, r] = sample(i / rate, i / count);
    const fade = Math.min(1, i / 72, (count - 1 - i) / 360);
    signal[2 * i] = l * fade;
    signal[2 * i + 1] = r * fade;
    max = Math.max(max, Math.abs(l * fade), Math.abs(r * fade));
  }
  for (let i = 0; i < count * 2; i++)
    buf.writeInt16LE(Math.round((peak * 32767 * signal[i]) / max), 44 + i * 2);
  writeFileSync(`public/audio/${name}.wav`, buf);
}

const air = () => {
  let a = 0,
    b = 0,
    c = 0;
  return (t) => {
    const center = 320 + 2100 * Math.exp(-36 * (t - 0.44) ** 2);
    a += (noise() - a) * (1 - Math.exp((-tau * center) / rate));
    b += (a - b) * (1 - Math.exp((-tau * center) / rate));
    c += (b - c) * (1 - Math.exp((-tau * center * 0.27) / rate));
    return b - c;
  };
};
const left = air(),
  right = air();
wave(
  'whoosh',
  0.56,
  (t, p) => {
    const env = Math.exp(-(p < 0.48 ? 24 : 37) * (p - 0.48) ** 2);
    const low = 0.046 * Math.sin(tau * (126 * t - 80 * t * t));
    const pan = (p - 0.5) * 1.45;
    return [env * (left(p) * (1 - pan) + low), env * (right(p) * (1 + pan) + low)];
  },
  0.46,
);

wave(
  'pop',
  0.28,
  (t) => {
    const phase = tau * (462 * t + 3.9 * (1 - Math.exp(-t * 54)));
    const tone = (Math.sin(phase) + 0.19 * Math.sin(phase * 1.5)) * Math.exp(-28 * t);
    const chime = Math.sin(tau * 1386 * t) * Math.exp(-23 * t) * 0.065;
    const env = 1 - Math.exp(-t * 320);
    return [(tone + chime) * env, (tone + chime * 0.67) * env];
  },
  0.35,
);
