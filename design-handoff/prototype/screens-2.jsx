// BuckIt screens part 2 — Main, Add, Profile, Search, Empty
// Globals expected: React, IOSStatusBar, plus everything from screens.jsx

const { useState: useState2, useEffect: useEffect2, useRef: useRef2, useMemo: useMemo2 } = React;

// ─────────────────────────────────────────────────────────────
// SCREEN: Main / Home
// ─────────────────────────────────────────────────────────────
function MainScreen({
  theme, wishes, onAdd, onProfile, onSearch, onLongPress, onTap,
  metaphor, completedStyle, openMenuId, onCloseMenu, onAction,
}) {
  const active = wishes.filter(w => !w.done);
  const done = wishes.filter(w => w.done);
  const showMoved = completedStyle === 'moved';

  const empty = wishes.length === 0;

  return (
    <div style={{
      flex: 1, background: theme.bg, color: theme.ink,
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '8px 22px 14px', display: 'flex',
        justifyContent: 'space-between', alignItems: 'center',
        flexShrink: 0,
      }}>
        <Logo theme={theme} size={26}/>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <IconBtn theme={theme} onClick={onSearch} aria="Search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>
            </svg>
          </IconBtn>
          <button onClick={onProfile} style={{
            width: 36, height: 36, borderRadius: '50%',
            border: `1px solid ${theme.hairline}`,
            background: theme.surface, cursor: 'pointer',
            fontFamily: FONT_UI, fontSize: 14, fontWeight: 500,
            color: theme.ink, padding: 0,
          }}>JT</button>
        </div>
      </div>

      {/* Add input */}
      <div style={{ padding: '0 22px 16px', flexShrink: 0 }}>
        <button onClick={onAdd} style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 12,
          background: theme.accent.hex, border: 'none', cursor: 'pointer',
          padding: '18px 18px 18px 20px', borderRadius: 18,
          fontFamily: FONT_UI, fontSize: 17, color: '#1A1A1A',
          fontWeight: 500, letterSpacing: -0.3, textAlign: 'left',
          boxShadow: '0 1px 0 rgba(255,255,255,0.4) inset, 0 8px 24px rgba(245,197,24,0.25)',
        }}>
          <span style={{
            width: 28, height: 28, borderRadius: '50%',
            background: '#1A1A1A', color: theme.accent.hex,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, fontWeight: 500, lineHeight: 1,
          }}>+</span>
          <span style={{ flex: 1 }}>Add a wish<span style={{ fontFamily: FONT_DISPLAY, fontStyle: 'italic' }}>…</span></span>
          <span style={{
            fontFamily: FONT_MONO, fontSize: 10,
            letterSpacing: 1.4, color: 'rgba(26,26,26,0.55)',
          }}>QUICK</span>
        </button>
      </div>

      {/* Section header */}
      {!empty && (
        <div style={{
          padding: '4px 22px 10px', display: 'flex',
          justifyContent: 'space-between', alignItems: 'baseline',
          flexShrink: 0,
        }}>
          <span style={{
            fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 1.8,
            color: theme.inkSoft, textTransform: 'uppercase',
          }}>The Bucket</span>
          <span style={{
            fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 1.4,
            color: theme.inkFaint,
          }}>{active.length} open · {done.length} done</span>
        </div>
      )}

      {/* List */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: '0 22px 24px',
        display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        {empty && <EmptyState theme={theme} onAdd={onAdd}/>}
        {!empty && (showMoved ? active : wishes).map(w => (
          <div key={w.id} style={{ position: 'relative' }}>
            <WishCard
              wish={w} theme={theme} metaphor={metaphor}
              completedStyle={completedStyle}
              onLongPress={onLongPress} onTap={onTap}
            />
            {openMenuId === w.id && (
              <ActionMenu wish={w} theme={theme} onAction={onAction} onClose={onCloseMenu}/>
            )}
          </div>
        ))}
        {!empty && showMoved && done.length > 0 && (
          <>
            <div style={{
              fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 1.8,
              color: theme.inkFaint, textTransform: 'uppercase',
              padding: '12px 0 4px',
            }}>Done · {done.length}</div>
            {done.map(w => (
              <div key={w.id} style={{ position: 'relative', opacity: 0.5 }}>
                <WishCard wish={w} theme={theme} metaphor={metaphor}
                  completedStyle="fade" onLongPress={onLongPress} onTap={onTap}/>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function IconBtn({ children, onClick, theme, aria }) {
  return (
    <button onClick={onClick} aria-label={aria} style={{
      width: 36, height: 36, borderRadius: '50%',
      border: `1px solid ${theme.hairline}`,
      background: theme.surface, cursor: 'pointer',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: theme.ink, padding: 0,
    }}>{children}</button>
  );
}

function EmptyState({ theme, onAdd }) {
  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '32px 24px', textAlign: 'center', gap: 18,
      minHeight: 360,
    }}>
      <div style={{
        width: 96, height: 96, borderRadius: 24,
        background: theme.accent.soft,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transform: 'rotate(-4deg)',
      }}>
        <span style={{
          fontFamily: FONT_DISPLAY, fontStyle: 'italic',
          fontSize: 64, color: '#1A1A1A', letterSpacing: -3,
          marginTop: 6,
        }}>B!</span>
      </div>
      <div>
        <div style={{
          fontFamily: FONT_UI, fontSize: 26, fontWeight: 500,
          letterSpacing: -0.8, color: theme.ink, lineHeight: 1.1,
        }}>
          The bucket is <em style={{ fontFamily: FONT_DISPLAY, fontStyle: 'italic' }}>empty.</em>
        </div>
        <div style={{
          fontFamily: FONT_UI, fontSize: 15, color: theme.inkSoft,
          marginTop: 10, lineHeight: 1.45, maxWidth: 260,
        }}>
          Add the first thing future-you will want. A book, a film, a city, anything.
        </div>
      </div>
      <Btn theme={theme} variant="ink" onClick={onAdd}>+ Add your first wish</Btn>
    </div>
  );
}

function ActionMenu({ wish, theme, onAction, onClose }) {
  const items = [
    { id: 'complete', label: wish.done ? 'Mark as open' : 'Mark complete', icon: '✓' },
    { id: 'edit', label: 'Edit', icon: '✎' },
    { id: 'delete', label: 'Delete', icon: '×', danger: true },
  ];
  return (
    <>
      <div onClick={onClose} style={{
        position: 'absolute', inset: '-200px -200px',
        zIndex: 5,
      }}/>
      <div style={{
        position: 'absolute', top: '60%', right: 8, zIndex: 10,
        background: theme.surface, borderRadius: 14,
        border: `1px solid ${theme.hairline}`,
        boxShadow: theme.isDark
          ? '0 12px 32px rgba(0,0,0,0.6)'
          : '0 12px 32px rgba(26,26,26,0.18)',
        minWidth: 180, overflow: 'hidden',
        animation: 'menuIn 0.15s ease-out',
      }}>
        {items.map((it, i) => (
          <button key={it.id} onClick={() => onAction(wish.id, it.id)} style={{
            width: '100%', padding: '12px 16px', display: 'flex',
            alignItems: 'center', gap: 12, background: 'none',
            border: 'none', borderTop: i === 0 ? 'none' : `1px solid ${theme.hairline}`,
            cursor: 'pointer', fontFamily: FONT_UI, fontSize: 14,
            color: it.danger ? '#D7263D' : theme.ink, textAlign: 'left',
          }}>
            <span style={{
              width: 18, textAlign: 'center', fontSize: 14,
              color: it.danger ? '#D7263D' : theme.inkSoft,
            }}>{it.icon}</span>
            {it.label}
          </button>
        ))}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN: Add wish (bottom sheet)
// ─────────────────────────────────────────────────────────────
function AddSheet({ theme, onClose, onSave, editing }) {
  const [action, setAction] = useState2(editing?.action || 'Watch');
  const [name, setName] = useState2(editing?.name || '');
  const [customLabel, setCustomLabel] = useState2('');
  const [showCustom, setShowCustom] = useState2(false);
  const inputRef = useRef2(null);

  useEffect2(() => {
    setTimeout(() => inputRef.current?.focus(), 250);
  }, []);

  const finalAction = action === 'Custom' && customLabel
    ? customLabel.trim().slice(0, 12)
    : action;

  const canSave = name.trim().length > 0 && (action !== 'Custom' || customLabel.trim().length > 0);

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 100,
      display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
    }}>
      <div onClick={onClose} style={{
        position: 'absolute', inset: 0,
        background: 'rgba(0,0,0,0.4)', animation: 'fadeIn 0.2s',
      }}/>
      <div style={{
        position: 'relative', background: theme.bg,
        borderTopLeftRadius: 28, borderTopRightRadius: 28,
        padding: '12px 22px 28px',
        boxShadow: '0 -8px 32px rgba(0,0,0,0.2)',
        animation: 'sheetUp 0.28s cubic-bezier(0.2, 0.9, 0.3, 1.1)',
      }}>
        <div style={{
          width: 40, height: 4, borderRadius: 2,
          background: theme.hairline, margin: '0 auto 18px',
        }}/>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18 }}>
          <h2 style={{
            fontFamily: FONT_UI, fontSize: 24, fontWeight: 500,
            letterSpacing: -0.6, margin: 0, color: theme.ink,
          }}>{editing ? 'Edit wish' : 'New wish'}</h2>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 1.5,
            color: theme.inkSoft, textTransform: 'uppercase',
          }}>Cancel</button>
        </div>

        {/* action chips */}
        <div style={{
          fontFamily: FONT_MONO, fontSize: 10, letterSpacing: 1.6,
          color: theme.inkSoft, marginBottom: 10, textTransform: 'uppercase',
        }}>I want to</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 22 }}>
          {ACTIONS.map(a => {
            const sel = action === a;
            return (
              <button key={a} onClick={() => {
                setAction(a);
                if (a === 'Custom') setShowCustom(true);
                else setShowCustom(false);
              }} style={{
                padding: '10px 16px', borderRadius: 999,
                border: `1px solid ${sel ? theme.ink : theme.hairline}`,
                background: sel ? theme.ink : 'transparent',
                color: sel ? theme.bg : theme.ink,
                fontFamily: FONT_UI, fontSize: 14, fontWeight: 500,
                letterSpacing: -0.2, cursor: 'pointer',
              }}>{a}</button>
            );
          })}
        </div>

        {showCustom && (
          <input
            value={customLabel}
            onChange={e => setCustomLabel(e.target.value)}
            placeholder="Custom action (max 12 chars)"
            maxLength={12}
            style={{
              width: '100%', padding: '12px 14px',
              border: `1px solid ${theme.hairline}`,
              borderRadius: 10, fontFamily: FONT_MONO, fontSize: 13,
              letterSpacing: 1, textTransform: 'uppercase',
              color: theme.ink, background: theme.surface,
              marginBottom: 14, boxSizing: 'border-box', outline: 'none',
            }}
          />
        )}

        <div style={{
          fontFamily: FONT_MONO, fontSize: 10, letterSpacing: 1.6,
          color: theme.inkSoft, marginBottom: 10, textTransform: 'uppercase',
        }}>The thing</div>
        <input
          ref={inputRef}
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Dune Pt. III, Lisbon, that linen shirt…"
          style={{
            width: '100%', padding: '14px 16px',
            border: `1px solid ${theme.hairline}`,
            borderRadius: 14, fontFamily: FONT_UI, fontSize: 17,
            letterSpacing: -0.3, color: theme.ink, background: theme.surface,
            marginBottom: 22, boxSizing: 'border-box', outline: 'none',
          }}
        />

        <Btn theme={theme} variant="primary" full
          onClick={() => canSave && onSave({ action: finalAction, name: name.trim() })}
          style={{ opacity: canSave ? 1 : 0.5, pointerEvents: canSave ? 'auto' : 'none', padding: '16px' }}>
          {editing ? 'Save changes' : 'BuckIt'}
          <span style={{ fontFamily: FONT_DISPLAY, fontStyle: 'italic' }}>!</span>
        </Btn>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN: Profile
// ─────────────────────────────────────────────────────────────
function ProfileScreen({ theme, isGuest, onBack, onLogout, onSignIn, stats }) {
  return (
    <div style={{
      flex: 1, background: theme.bg, color: theme.ink,
      display: 'flex', flexDirection: 'column', overflow: 'auto',
    }}>
      <div style={{ padding: '8px 22px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={onBack} style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: theme.ink, fontFamily: FONT_UI, fontSize: 16,
          padding: 8, marginLeft: -8,
        }}>← Back</button>
        <span style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 1.5, color: theme.inkSoft }}>PROFILE</span>
        <span style={{ width: 50 }}/>
      </div>

      {isGuest ? (
        <div style={{ flex: 1, padding: '24px 22px 32px', display: 'flex', flexDirection: 'column' }}>
          <div style={{
            background: theme.accent.hex, borderRadius: 24, padding: 26,
            marginBottom: 24, position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 1.6, color: 'rgba(26,26,26,0.7)', marginBottom: 12 }}>
              GUEST MODE
            </div>
            <div style={{
              fontFamily: FONT_UI, fontSize: 30, fontWeight: 500,
              letterSpacing: -0.8, lineHeight: 1.1, color: '#1A1A1A',
            }}>
              Don't lose<br/>
              <em style={{ fontFamily: FONT_DISPLAY, fontStyle: 'italic' }}>everything</em><br/>
              when your phone dies.
            </div>
            <div style={{
              fontFamily: FONT_UI, fontSize: 14, color: 'rgba(26,26,26,0.75)',
              marginTop: 14, lineHeight: 1.4, maxWidth: 280,
            }}>
              Sign up free — sync wishes across devices, share lists with friends, never lose your bucket.
            </div>
          </div>

          <Btn theme={theme} variant="ink" full style={{ marginBottom: 10 }} onClick={onSignIn}>
            Create an account
          </Btn>
          <Btn theme={theme} variant="ghost" full onClick={onSignIn}>
            I already have one
          </Btn>

          <div style={{
            marginTop: 30, padding: '20px 0', borderTop: `1px solid ${theme.hairline}`,
            display: 'flex', justifyContent: 'space-between',
          }}>
            <Stat label="WISHES" value={stats.total} theme={theme}/>
            <Stat label="DONE" value={stats.done} theme={theme}/>
            <Stat label="OPEN" value={stats.open} theme={theme}/>
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, padding: '24px 22px 32px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 16,
            padding: '4px 0 22px',
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: theme.accent.hex,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: FONT_DISPLAY, fontStyle: 'italic',
              fontSize: 32, color: '#1A1A1A',
            }}>JT</div>
            <div>
              <div style={{ fontFamily: FONT_UI, fontSize: 22, fontWeight: 500, letterSpacing: -0.4, color: theme.ink }}>
                Juno Tate
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 12, color: theme.inkSoft, marginTop: 2 }}>
                juno@buckit.app
              </div>
            </div>
          </div>

          <div style={{
            background: theme.surface, borderRadius: 18,
            border: `1px solid ${theme.hairline}`,
            padding: '6px 18px', marginBottom: 24,
          }}>
            <Stat row label="WISHES SAVED" value={stats.total} theme={theme}/>
            <Stat row label="COMPLETED"   value={stats.done} theme={theme}/>
            <Stat row label="OPEN"        value={stats.open} theme={theme}/>
            <Stat row last label="MEMBER SINCE" value="Mar '26" theme={theme}/>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
            <Row theme={theme} label="Edit profile" hint="Name, email, avatar"/>
            <Row theme={theme} label="Notifications" hint="Weekly nudge: off"/>
            <Row theme={theme} label="Export data" hint="JSON or CSV"/>
            <Row theme={theme} label="Help & feedback" hint="hello@buckit.app"/>
          </div>

          <Btn theme={theme} variant="ghost" full style={{ marginBottom: 10 }} onClick={onLogout}>
            Log out
          </Btn>
          <Btn theme={theme} variant="danger" full>
            Delete account
          </Btn>

          <div style={{
            marginTop: 28, textAlign: 'center',
            fontFamily: FONT_MONO, fontSize: 10, letterSpacing: 1.6,
            color: theme.inkFaint,
          }}>
            BUCKIT v1.0 · MADE WITH <span style={{ color: theme.accent.hex }}>●</span>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, theme, row, last }) {
  if (row) {
    return (
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '14px 0', borderBottom: last ? 'none' : `1px solid ${theme.hairline}`,
      }}>
        <span style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 1.5, color: theme.inkSoft }}>{label}</span>
        <span style={{ fontFamily: FONT_UI, fontSize: 16, fontWeight: 500, color: theme.ink }}>{value}</span>
      </div>
    );
  }
  return (
    <div>
      <div style={{ fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontSize: 38, color: theme.ink, lineHeight: 1 }}>{value}</div>
      <div style={{ fontFamily: FONT_MONO, fontSize: 10, letterSpacing: 1.6, color: theme.inkSoft, marginTop: 4 }}>{label}</div>
    </div>
  );
}

function Row({ theme, label, hint }) {
  return (
    <button style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '14px 18px', background: theme.surface,
      border: `1px solid ${theme.hairline}`, borderRadius: 14,
      cursor: 'pointer', textAlign: 'left',
    }}>
      <div>
        <div style={{ fontFamily: FONT_UI, fontSize: 15, fontWeight: 500, color: theme.ink }}>{label}</div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 0.8, color: theme.inkSoft, marginTop: 2 }}>{hint}</div>
      </div>
      <span style={{ color: theme.inkFaint, fontSize: 18 }}>›</span>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN: Search
// ─────────────────────────────────────────────────────────────
function SearchScreen({ theme, wishes, onBack, onTap, metaphor, completedStyle }) {
  const [q, setQ] = useState2('');
  const [filter, setFilter] = useState2('All');
  const inputRef = useRef2(null);
  useEffect2(() => { setTimeout(() => inputRef.current?.focus(), 200); }, []);

  const filtered = useMemo2(() => {
    return wishes.filter(w => {
      if (filter !== 'All' && w.action !== filter) return false;
      if (q && !w.name.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [q, filter, wishes]);

  return (
    <div style={{ flex: 1, background: theme.bg, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '8px 22px 12px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={onBack} style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: theme.ink, fontSize: 22, padding: 0, lineHeight: 1,
        }}>×</button>
        <input
          ref={inputRef}
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search the bucket…"
          style={{
            flex: 1, padding: '12px 14px',
            border: `1px solid ${theme.hairline}`,
            borderRadius: 12, fontFamily: FONT_UI, fontSize: 15,
            color: theme.ink, background: theme.surface,
            boxSizing: 'border-box', outline: 'none',
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: 6, padding: '0 22px 14px', overflowX: 'auto' }}>
        {['All', ...ACTIONS.slice(0,4)].map(f => {
          const sel = filter === f;
          return (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '6px 12px', borderRadius: 999,
              border: `1px solid ${sel ? theme.ink : theme.hairline}`,
              background: sel ? theme.ink : 'transparent',
              color: sel ? theme.bg : theme.ink,
              fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 1.4,
              textTransform: 'uppercase', cursor: 'pointer', whiteSpace: 'nowrap',
            }}>{f}</button>
          );
        })}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 22px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 1.4, color: theme.inkFaint, padding: '4px 0' }}>
          {filtered.length} result{filtered.length === 1 ? '' : 's'}
        </div>
        {filtered.map(w => (
          <WishCard key={w.id} wish={w} theme={theme} metaphor={metaphor}
            completedStyle={completedStyle} onTap={onTap}/>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, {
  MainScreen, AddSheet, ProfileScreen, SearchScreen,
  EmptyState, ActionMenu, IconBtn,
});
