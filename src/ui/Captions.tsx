import { Sequence } from 'remotion';
import { clamp, ease, useShot } from '../engine/motion';
import { sans, tint, type Palette } from '../engine/theme';
import type { Cue } from '../engine/timeline';
import { captionLines, fit } from '../engine/typography';

function Page({ cue, theme }: { cue: Cue; theme: Palette }) {
  const { v, frame, frames } = useShot();
  const lines = captionLines(cue.text);
  const size = fit(lines, v ? 846 : 1380, v ? 43 : 34, sans, 550, 0.008);
  const rise = ease(frame + 1, 0, Math.min(21, frames / 3), 'snap');
  const fade = ease(frames - frame, 0, Math.min(12, frames / 4));
  return (
    <div
      className="absolute inset-x-0 flex justify-center"
      style={{
        bottom: v ? 227 : 48,
        opacity: clamp(rise * 1.35) * fade,
        transform: `translateY(${(1 - rise) * 14}px)`,
      }}
    >
      <div
        className="flex flex-col items-center whitespace-pre text-center"
        style={{
          padding: v ? '15px 35px 19px' : '10px 27px 13px',
          fontSize: size,
          fontFamily: sans,
          letterSpacing: '0.008em',
          color: theme.dark ? '#eef3ff' : theme.ink,
          fontWeight: 550,
          lineHeight: 1.4,
          borderRadius: theme.warm ? 5 : theme.cyber ? 12 : 22,
          border: `1.4px solid ${tint(theme.muted, theme.dark ? 0.18 : 0.2)}`,
          backgroundColor: theme.dark ? '#0c1020dc' : theme.warm ? '#fffaf0eb' : '#ffffffee',
          boxShadow: theme.dark ? '0 8px 28px #0003' : '0 5px 20px #26345108',
        }}
      >
        {lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </div>
  );
}

export const Captions = ({ cues, theme }: { cues: Cue[]; theme: Palette }) => (
  <>
    {cues.map((cue) => (
      <Sequence
        key={cue.from}
        from={cue.from}
        durationInFrames={cue.frames}
        name={cue.text.replace('\n', ' / ')}
        layout="none"
      >
        <Page cue={cue} theme={theme} />
      </Sequence>
    ))}
  </>
);
