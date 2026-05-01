// BuckIt screens — all screens for the prototype.
// Globals expected: React, IOSDevice, IOSStatusBar, IOSGlassPill

const { useState, useEffect, useRef, useMemo } = React;

// ─────────────────────────────────────────────────────────────
// THEME
// ─────────────────────────────────────────────────────────────
const ACCENTS = {
  yellow: { name: 'Yellow', hex: '#F5C518', soft: '#FFE680', ink: '#1A1A1A' },
  orange: { name: 'Tangerine', hex: '#FF5A1F', soft: '#FFD0BD', ink: '#1A1A1A' },
  violet: { name: 'Violet', hex: '#7C5CFF', soft: '#D9CEFF', ink: '#1A1A1A' },
  green:  { name: 'Sap',     hex: '#16A34A', soft: '#BFE7CD', ink: '#1A1A1A' },
  pink:   { name: 'Hot Pink',hex: '#FF3D7F', soft: '#FFC9DC', ink: '#1A1A1A' },
};

function buildTheme(t) {
  const accent = ACCENTS[t.accent] || ACCENTS.yellow;
  if (t.mode === 'dark') {
    return {
      accent,
      bg: '#15140F',
      surface: '#1F1E18',
      surfaceAlt: '#26241D',
      ink: '#F4F1EA',
      inkSoft: 'rgba(244,241,234,0.62)',
      inkFaint: 'rgba(244,241,234,0.32)',
      hairline: 'rgba(244,241,234,0.10)',
      paper: '#26241D',
      stamp: '#F4F1EA',
      isDark: true,
    };
  }
  return {
    accent,
    bg: '#F4F1EA',
    surface: '#FFFFFF',
    surfaceAlt: '#EDE8DD',
    ink: '#1A1A1A',
    inkSoft: 'rgba(26,26,26,0.62)',
    inkFaint: 'rgba(26,26,26,0.30)',
    hairline: 'rgba(26,26,26,0.10)',
    paper: '#FBF8EF',
    stamp: '#1A1A1A',
    isDark: false,
  };
}

const FONT_UI = "'Inter Tight', 'Inter', -apple-system, system-ui, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace";
const FONT_DISPLAY = "'Instrument Serif', Georgia, 'Times New Roman', serif";

// ─────────────────────────────────────────────────────────────
// PRIMITIVES
// ─────────────────────────────────────────────────────────────
function Logo({ theme, size = 28, withDot = true }) {
  return (
    <span style={{
      fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontWeight: 400,
      fontSize: size, color: theme.ink, letterSpacing: -0.5,
      lineHeight: 1, display: 'inline-flex', alignItems: 'baseline',
    }}>
      BuckIt
      {withDot && <span style={{
        display: 'inline-block', width: size * 0.18, height: size * 0.18,
        borderRadius: '50%', background: theme.accent.hex,
        marginLeft: size * 0.04, transform: `translateY(-${size * 0.05}px)`,
      }}/>}
    </span>
  );
}

function MarkSquare({ theme, size = 36 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.24,
      background: theme.accent.hex, display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      <span style={{
        fontFamily: FONT_DISPLAY, fontStyle: 'italic',
        fontSize: size * 0.66, color: '#1A1A1A',
        letterSpacing: -1, lineHeight: 1, marginTop: size * 0.04,
      }}>B!</span>
    </div>
  );
}

const ACTIONS = ['Watch', 'Read', 'Do', 'Buy', 'Custom'];

function ActionTag({ kind, theme, muted = false }) {
  const isCustom = !ACTIONS.slice(0, 4).includes(kind);
  const label = (isCustom ? kind : kind).toUpperCase();
  return (
    <span style={{
      fontFamily: FONT_MONO, fontSize: 10, fontWeight: 500,
      letterSpacing: 1.4, padding: '3px 7px 2px',
      border: `1px solid ${muted ? theme.inkFaint : theme.ink}`,
      color: muted ? theme.inkFaint : theme.ink,
      background: muted ? 'transparent' : 'transparent',
      borderRadius: 3,
      textTransform: 'uppercase',
    }}>{label}</span>
  );
}

function Btn({ children, onClick, theme, variant = 'primary', style = {}, full }) {
  const base = {
    fontFamily: FONT_UI, fontSize: 16, fontWeight: 500,
    letterSpacing: -0.2, padding: '14px 22px',
    borderRadius: 14, border: 'none', cursor: 'pointer',
    width: full ? '100%' : 'auto', display: 'inline-flex',
    alignItems: 'center', justifyContent: 'center', gap: 8,
    transition: 'transform 0.1s',
  };
  const variants = {
    primary: { background: theme.accent.hex, color: '#1A1A1A' },
    ink:     { background: theme.ink, color: theme.bg },
    ghost:   { background: 'transparent', color: theme.ink, border: `1px solid ${theme.hairline}` },
    danger:  { background: 'transparent', color: '#D7263D', border: `1px solid rgba(215,38,61,0.3)` },
  };
  return (
    <button onClick={onClick} style={{ ...base, ...variants[variant], ...style }}
      onMouseDown={e => e.currentTarget.style.transform = 'scale(0.98)'}
      onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
    >{children}</button>
  );
}

// ─────────────────────────────────────────────────────────────
// WISH CARD — three metaphors
// ─────────────────────────────────────────────────────────────
function WishCard({ wish, theme, metaphor, completedStyle, onLongPress, onTap, showMenu, onAction }) {
  const isDone = wish.done;
  const pressTimer = useRef(null);
  const [pressed, setPressed] = useState(false);

  const start = () => {
    setPressed(true);
    pressTimer.current = setTimeout(() => { onLongPress?.(wish.id); setPressed(false); }, 450);
  };
  const end = () => {
    setPressed(false);
    if (pressTimer.current) clearTimeout(pressTimer.current);
  };

  const muted = isDone;
  const strike = isDone && (completedStyle === 'strike' || completedStyle === 'stamp');

  // shared inner content
  const Inner = (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 10,
      opacity: completedStyle === 'fade' && isDone ? 0.45 : 1,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}>
        <ActionTag kind={wish.action} theme={theme} muted={muted}/>
        <span style={{
          fontFamily: FONT_MONO, fontSize: 10,
          color: theme.inkFaint, letterSpacing: 0.5,
        }}>{wish.date}</span>
      </div>
      <div style={{
        fontFamily: FONT_UI, fontSize: 19, fontWeight: 500, lineHeight: 1.25,
        color: muted ? theme.inkSoft : theme.ink,
        textDecoration: strike ? 'line-through' : 'none',
        textDecorationThickness: '1.5px',
        letterSpacing: -0.3,
      }}>{wish.name}</div>
      {wish.note && (
        <div style={{ fontFamily: FONT_UI, fontSize: 13, color: theme.inkSoft, lineHeight: 1.4 }}>
          {wish.note}
        </div>
      )}
    </div>
  );

  const handleProps = {
    onMouseDown: start, onMouseUp: end, onMouseLeave: end,
    onTouchStart: start, onTouchEnd: end, onClick: () => onTap?.(wish.id),
    style: { cursor: 'pointer', transform: pressed ? 'scale(0.985)' : 'scale(1)', transition: 'transform 0.15s' },
  };

  let card;
  if (metaphor === 'card') {
    card = (
      <div {...handleProps} style={{
        ...handleProps.style,
        background: theme.surface, borderRadius: 16, padding: 16,
        border: `1px solid ${theme.hairline}`,
        position: 'relative',
      }}>
        {Inner}
        {completedStyle === 'stamp' && isDone && <DoneStamp theme={theme}/>}
      </div>
    );
  } else if (metaphor === 'receipt') {
    card = (
      <div {...handleProps} style={{
        ...handleProps.style,
        background: theme.paper, padding: '16px 18px',
        borderRadius: 2, position: 'relative',
        boxShadow: theme.isDark
          ? '0 1px 0 rgba(255,255,255,0.04)'
          : '0 1px 2px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.04)',
        backgroundImage: `repeating-linear-gradient(0deg, transparent 0 26px, ${theme.hairline} 26px 27px)`,
      }}>
        {Inner}
        {completedStyle === 'stamp' && isDone && <DoneStamp theme={theme}/>}
      </div>
    );
  } else { // sticker
    const rot = ((wish.id * 31) % 7) - 3;
    card = (
      <div {...handleProps} style={{
        ...handleProps.style,
        background: isDone ? theme.surfaceAlt : (wish.id % 3 === 0 ? theme.accent.soft : theme.surface),
        borderRadius: 8, padding: 16, position: 'relative',
        transform: `rotate(${rot * 0.4}deg) ${pressed ? 'scale(0.985)' : 'scale(1)'}`,
        boxShadow: theme.isDark
          ? '2px 3px 0 rgba(0,0,0,0.4)'
          : '2px 3px 0 rgba(26,26,26,0.08)',
        border: `1px solid ${theme.hairline}`,
      }}>
        {Inner}
        {completedStyle === 'stamp' && isDone && <DoneStamp theme={theme}/>}
      </div>
    );
  }

  return card;
}

function DoneStamp({ theme }) {
  return (
    <div style={{
      position: 'absolute', top: 14, right: 14,
      transform: 'rotate(-12deg)',
      fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700,
      letterSpacing: 2, color: '#D7263D',
      border: '1.5px solid #D7263D', padding: '2px 6px',
      borderRadius: 2, opacity: 0.9,
    }}>DONE</div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN: Onboarding
// ─────────────────────────────────────────────────────────────
function OnboardingScreen({ theme, step, onNext, onSkip }) {
  const slides = [
    {
      eyebrow: 'WELCOME',
      h: <>Save it<br/><em style={{ fontFamily: FONT_DISPLAY, fontStyle: 'italic' }}>before you</em><br/>forget it.</>,
      sub: 'BuckIt is a pocket-sized place for things you want to watch, read, do, or buy — someday.',
      art: 'mark',
    },
    {
      eyebrow: 'HOW IT WORKS',
      h: <>Four taps.<br/>One <em style={{ fontFamily: FONT_DISPLAY, fontStyle: 'italic' }}>wish</em>.</>,
      sub: 'Pick an action, type the thing, save. Long-press a wish to mark it done.',
      art: 'tags',
    },
    {
      eyebrow: 'KEEP IT',
      h: <>Built to be <em style={{ fontFamily: FONT_DISPLAY, fontStyle: 'italic' }}>opened often.</em></>,
      sub: 'No streaks. No nags. Just the satisfying scroll of things future-you will thank you for.',
      art: 'pile',
    },
  ];
  const s = slides[step];

  return (
    <div style={{
      flex: 1, background: theme.bg, color: theme.ink,
      display: 'flex', flexDirection: 'column',
      padding: '20px 28px 44px',
      fontFamily: FONT_UI,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Logo theme={theme} size={20}/>
        <button onClick={onSkip} style={{
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 1.5,
          color: theme.inkSoft, textTransform: 'uppercase',
        }}>Skip</button>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <OnboardingArt kind={s.art} theme={theme}/>
      </div>

      <div style={{
        fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 2,
        color: theme.inkSoft, marginBottom: 12,
      }}>{s.eyebrow} · {step + 1}/3</div>

      <h1 style={{
        fontFamily: FONT_UI, fontSize: 44, fontWeight: 500,
        lineHeight: 1.0, letterSpacing: -1.6, margin: 0,
        textWrap: 'pretty',
      }}>{s.h}</h1>

      <p style={{
        fontFamily: FONT_UI, fontSize: 16, lineHeight: 1.45,
        color: theme.inkSoft, margin: '16px 0 28px', maxWidth: 320,
      }}>{s.sub}</p>

      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {[0,1,2].map(i => (
          <div key={i} style={{
            flex: i === step ? 2 : 1, height: 4, borderRadius: 2,
            background: i === step ? theme.ink : theme.hairline,
            transition: 'flex 0.3s',
          }}/>
        ))}
      </div>

      <Btn theme={theme} variant="ink" full onClick={onNext}>
        {step === 2 ? 'Start collecting' : 'Next'}
        <span style={{ fontFamily: FONT_DISPLAY, fontStyle: 'italic' }}>→</span>
      </Btn>
    </div>
  );
}

function OnboardingArt({ kind, theme }) {
  if (kind === 'mark') {
    return (
      <div style={{ position: 'relative', width: 240, height: 240 }}>
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 56,
          background: theme.accent.hex,
          transform: 'rotate(-4deg)',
        }}/>
        <div style={{
          position: 'absolute', inset: 0, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{
            fontFamily: FONT_DISPLAY, fontStyle: 'italic',
            fontSize: 180, color: '#1A1A1A', letterSpacing: -6,
            transform: 'rotate(-4deg)', marginTop: 12,
          }}>B!</span>
        </div>
      </div>
    );
  }
  if (kind === 'tags') {
    const tags = [
      { l: 'WATCH', r: -8, t: 30, x: 0 },
      { l: 'READ',  r: 4,  t: 60, x: 70 },
      { l: 'DO',    r: -3, t: 100, x: 30 },
      { l: 'BUY',   r: 8,  t: 140, x: 100 },
    ];
    return (
      <div style={{ position: 'relative', width: 280, height: 220 }}>
        {tags.map((t, i) => (
          <div key={i} style={{
            position: 'absolute', top: t.t, left: t.x,
            transform: `rotate(${t.r}deg)`,
            background: i === 1 ? theme.accent.hex : theme.surface,
            border: `1px solid ${theme.hairline}`,
            padding: '8px 14px', borderRadius: 4,
            fontFamily: FONT_MONO, fontSize: 13, letterSpacing: 2,
            color: theme.ink, fontWeight: 500,
            boxShadow: theme.isDark ? '2px 3px 0 rgba(0,0,0,0.4)' : '2px 3px 0 rgba(26,26,26,0.08)',
          }}>{t.l}</div>
        ))}
      </div>
    );
  }
  // pile
  return (
    <div style={{ position: 'relative', width: 280, height: 220 }}>
      {[
        { y: 30, r: -5, c: theme.surface, t: 'Dune Pt. III', a: 'WATCH' },
        { y: 70, r: 3, c: theme.accent.soft, t: 'A Little Life', a: 'READ' },
        { y: 110, r: -2, c: theme.surface, t: 'Lisbon weekend', a: 'DO' },
        { y: 150, r: 6, c: theme.accent.hex, t: 'Linen overshirt', a: 'BUY' },
      ].map((c, i) => (
        <div key={i} style={{
          position: 'absolute', top: c.y, left: 30, right: 30,
          background: c.c, transform: `rotate(${c.r}deg)`,
          padding: '10px 14px', borderRadius: 6,
          border: `1px solid ${theme.hairline}`,
          boxShadow: theme.isDark ? '2px 3px 0 rgba(0,0,0,0.5)' : '2px 3px 0 rgba(26,26,26,0.10)',
          fontFamily: FONT_UI,
        }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 9, letterSpacing: 1.3, color: theme.inkSoft }}>{c.a}</div>
          <div style={{ fontSize: 15, fontWeight: 500, color: theme.ink, marginTop: 2 }}>{c.t}</div>
        </div>
      ))}
    </div>
  );
}

// Object.assign at bottom of file (continued in screens-2)
Object.assign(window, {
  buildTheme, ACCENTS, FONT_UI, FONT_MONO, FONT_DISPLAY,
  Logo, MarkSquare, ActionTag, Btn, WishCard, OnboardingScreen, OnboardingArt,
});
