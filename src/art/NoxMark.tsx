// 耳机、猫耳、薄荷绿眼睛。小尺寸图标使用同一组轮廓，不把照片压成小图。
export function NoxMark({
  size = 42,
  mono,
  title,
}: {
  size?: number;
  mono?: string;
  title?: string;
}) {
  const rim = mono ?? '#c9a5ff',
    eye = mono ?? '#7bffe0',
    face = mono ? 'transparent' : '#17121f';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role={title ? 'img' : undefined}
      aria-hidden={!title}
      aria-label={title}
    >
      {title && <title>{title}</title>}
      <path
        d="M5 36C3 15 15 5 32 5S61 15 59 36"
        stroke={rim}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M10 31 11 12Q11.5 8 15 10L25 18Q32 16 39 18L49 10Q52.5 8 53 12L54 31C61 50 50 57 32 57S3 50 10 31Z"
        stroke={rim}
        strokeWidth="3.9"
        strokeLinejoin="round"
        fill={face}
      />
      <path d="m15 16 1 8 5-3zm34 0-1 8-5-3z" fill={rim} />
      <rect x="1" y="28" width="10.5" height="20.5" rx="5" fill={rim} />
      <rect x="52.5" y="28" width="10.5" height="20.5" rx="5" fill={rim} />
      <ellipse cx="22.4" cy="35.5" rx="5.35" ry="6.5" fill={eye} />
      <ellipse cx="41.6" cy="35.5" rx="5.35" ry="6.5" fill={eye} />
      {!mono && (
        <>
          <ellipse cx="23.3" cy="34.4" rx="2.95" ry="4.25" fill={face} />
          <ellipse cx="40.7" cy="34.4" rx="2.95" ry="4.25" fill={face} />
          <circle cx="24" cy="32.5" r="1.1" fill="white" />
          <circle cx="41.4" cy="32.5" r="1.1" fill="white" />
        </>
      )}
      <path
        d="M27.2 44.8q2.6 3.1 4.8-.6 2.2 3.7 4.8.6"
        stroke={rim}
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  );
}
