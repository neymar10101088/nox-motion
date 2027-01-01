import { useMemo } from 'react';
import { Sequence, useCurrentFrame } from 'remotion';
import { ease, ShotLength } from './engine/motion';
import type { Script, Scene } from './engine/schema';
import { colors, type Palette } from './engine/theme';
import { planFilm, shotNames, type Shot } from './engine/timeline';
import { KineticTitleScene } from './scenes/KineticTitleScene';
import { StatCounterScene } from './scenes/StatCounterScene';
import { SplitCompareScene } from './scenes/SplitCompareScene';
import { TimelineScene } from './scenes/TimelineScene';
import { QuoteCardScene } from './scenes/QuoteCardScene';
import { OutroCTAScene } from './scenes/OutroCTAScene';
import { Fonts } from './ui/Fonts';
import { Stage, Masthead } from './ui/Stage';
import { Captions } from './ui/Captions';
import { Sound } from './ui/Sound';

function Layout({ scene, theme, logo }: { scene: Scene; theme: Palette; logo: Script['logo'] }) {
  switch (scene.type) {
    case 'title':
      return <KineticTitleScene scene={scene} theme={theme} />;
    case 'stat':
      return <StatCounterScene scene={scene} theme={theme} />;
    case 'compare':
      return <SplitCompareScene scene={scene} theme={theme} />;
    case 'timeline':
      return <TimelineScene scene={scene} theme={theme} />;
    case 'quote':
      return <QuoteCardScene scene={scene} theme={theme} />;
    case 'outro':
      return <OutroCTAScene scene={scene} theme={theme} logo={logo} />;
  }
}

const TAIL = 15;
function ShotLayer({
  shot,
  theme,
  last,
  logo,
}: {
  shot: Shot;
  theme: Palette;
  last: boolean;
  logo: Script['logo'];
}) {
  const frame = useCurrentFrame();
  const out = last ? 0 : ease(frame, shot.frames - 6, TAIL + 6);
  const intro = shot.index === 0 ? 1 : ease(frame, 0, 22);
  return (
    <div
      className="absolute inset-0"
      style={{
        opacity: (1 - out) * intro,
        transform: `translateY(${-29 * out}px) scale(${1 - 0.032 * out})`,
      }}
    >
      <ShotLength.Provider value={shot.frames}>
        <Layout scene={shot.scene} theme={theme} logo={logo} />
      </ShotLength.Provider>
    </div>
  );
}

export function Film({ script }: { script: Script }) {
  const plan = useMemo(() => planFilm(script), [script]);
  const theme = colors(script.theme);
  return (
    <div
      className="film absolute inset-0 overflow-hidden font-sans"
      style={{ backgroundColor: theme.bg, color: theme.ink }}
    >
      <Fonts script={script}>
        <Stage theme={theme} />
        {plan.shots.map((shot, i) => {
          const last = i === plan.shots.length - 1;
          return (
            <Sequence
              key={i}
              name={`${i + 1} · ${shotNames[shot.scene.type]}`}
              from={shot.from}
              durationInFrames={shot.frames + (last ? 0 : TAIL)}
            >
              <ShotLayer shot={shot} theme={theme} last={last} logo={script.logo} />
            </Sequence>
          );
        })}
        {script.logo !== 'none' && <Masthead theme={theme} script={script} plan={plan} />}
        {script.subtitles && <Captions cues={plan.cues} theme={theme} />}
        <Sound script={script} plan={plan} />
      </Fonts>
    </div>
  );
}
