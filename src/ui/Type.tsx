import type { CSSProperties, ReactNode } from 'react';
import { useShot } from '../engine/motion';
import { fit } from '../engine/typography';
import { sans, type Palette } from '../engine/theme';

export const accentStyle = (theme: Palette): CSSProperties =>
  theme.dark
    ? {
        backgroundImage: theme.nox
          ? 'linear-gradient(100deg, #e2c5ff, #c29aff 58%, #b98aff)'
          : `linear-gradient(107deg, ${theme.hot}, ${theme.accent} 49%, #c5acff 90%)`,
        color: 'transparent',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        paddingTop: '0.12em',
        paddingBottom: '0.14em',
      }
    : { color: theme.accent };

export const Rich = ({ text, theme }: { text: string; theme: Palette }) => (
  <>
    {text.split('**').map((part, i) => (
      <span key={i} style={i % 2 ? accentStyle(theme) : undefined}>
        {part.replaceAll('|', '')}
      </span>
    ))}
  </>
);

type TypeProps = {
  text: string;
  width: number;
  max: number;
  weight?: number;
  family?: string;
  spacing?: number;
  style?: CSSProperties;
  children?: ReactNode;
};
export function SingleLine({
  text,
  width,
  max,
  weight = 600,
  family = sans,
  spacing = -0.02,
  style,
  children,
}: TypeProps) {
  return (
    <div
      className="shrink-0 whitespace-pre"
      style={{
        fontFamily: family,
        fontWeight: weight,
        letterSpacing: `${spacing}em`,
        fontSize: fit([text], width, max, family, weight, spacing),
        ...style,
      }}
    >
      {children ?? text}
    </div>
  );
}

export const Eyebrow = ({
  theme,
  text,
  center = false,
}: {
  theme: Palette;
  text?: string;
  center?: boolean;
}) => {
  const { v } = useShot();
  if (!text) return null;
  return (
    <div
      className={`flex items-center ${center ? 'justify-center' : ''}`}
      style={{ gap: 18, color: theme.accent }}
    >
      <span
        style={{
          width: theme.cyber ? 22 : 52,
          height: theme.cyber ? 12 : 3,
          background: theme.cyber
            ? `repeating-linear-gradient(115deg,${theme.accent} 0px 3px,transparent 3px 6px)`
            : theme.accent,
        }}
      />
      <SingleLine
        text={text}
        width={v ? 755 : 820}
        max={v ? 25 : 22}
        spacing={0.155}
        weight={700}
      />
    </div>
  );
};

export const SceneHeading = ({
  theme,
  title,
  eyebrow,
}: {
  theme: Palette;
  title: string;
  eyebrow?: string;
}) => {
  const { v, reveal } = useShot();
  return (
    <div className="flex flex-col" style={{ gap: v ? 26 : 18 }}>
      {eyebrow && (
        <div style={reveal(0, 20)}>
          <Eyebrow text={eyebrow} theme={theme} />
        </div>
      )}
      <SingleLine
        text={title}
        width={v ? 912 : 1640}
        max={v ? 88 : 88}
        weight={theme.weight}
        family={theme.display}
        spacing={theme.warm ? -0.035 : -0.045}
        style={{ ...reveal(5), lineHeight: 1.26 }}
      >
        <Rich theme={theme} text={title} />
      </SingleLine>
    </div>
  );
};
