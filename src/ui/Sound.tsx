import { Audio } from '@remotion/media';
import { Sequence, staticFile } from 'remotion';
import { FPS, type Script } from '../engine/schema';
import { frameAt, musicGain, nodeBeats, type Plan } from '../engine/timeline';

export function Sound({ script, plan }: { script: Script; plan: Plan }) {
  const { music, voiceover, sfx } = script.audio;
  const effects = plan.shots.flatMap(({ scene, from, index, frames }) => {
    const sound = scene.sfx ?? (index === 0 ? 'none' : scene.type === 'outro' ? 'pop' : 'whoosh');
    const cues: { name: 'whoosh' | 'pop'; at: number; volume: number }[] = [];
    if (sound !== 'none') {
      cues.push({ name: sound, at: Math.max(0, from + (sound === 'pop' ? 12 : -15)), volume: sfx });
    }
    if (scene.sfx !== 'none' && scene.type === 'timeline') {
      for (const at of nodeBeats(scene.nodes, frames)) {
        cues.push({ name: 'pop', at: from + at, volume: sfx * 0.56 });
      }
    }
    return cues;
  });
  return (
    <>
      {music && music.volume > 0 && (
        <Audio
          name="配乐"
          src={staticFile(music.src)}
          loop={music.loop}
          loopBehavior="extend"
          volume={(f) => music.volume * musicGain(f, plan.frames, music.fadeIn, music.fadeOut)}
        />
      )}
      {voiceover && voiceover.volume > 0 && (
        <Sequence from={frameAt(voiceover.start)} name="旁白" layout="none">
          <Audio src={staticFile(voiceover.src)} volume={voiceover.volume} />
        </Sequence>
      )}
      {sfx > 0 &&
        effects.map(({ name, at, volume }, i) => (
          <Sequence
            from={at}
            durationInFrames={Math.ceil((name === 'pop' ? 0.28 : 0.56) * FPS)}
            key={i}
            name={name === 'whoosh' ? '转场 · 掠过' : '节点 · 轻点'}
            layout="none"
          >
            <Audio src={staticFile(`audio/${name}.wav`)} volume={volume} />
          </Sequence>
        ))}
    </>
  );
}
