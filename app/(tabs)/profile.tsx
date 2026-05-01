import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../store/useAuthStore';
import { useThemeStore } from '../../store/useThemeStore';
import { useWishes } from '../../hooks/useWishes';
import { authApi } from '../../lib/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fonts } from '../../tokens/typography';

const ACCENT_OPTIONS = ['yellow', 'tangerine', 'violet', 'sap', 'hotpink'] as const;
const CARD_OPTIONS = ['card', 'receipt', 'sticker'] as const;
const COMPLETED_OPTIONS = ['strikethrough', 'faded', 'stamp', 'moved'] as const;

export default function ProfileScreen() {
  const theme = useTheme();
  const { isGuest, user } = useAuthStore();
  const logout = useAuthStore((s) => s.logout);

  // Use raw keys from the theme store for settings rows — theme.accent is the
  // hex value which cannot be looked up in ACCENT_OPTIONS by index.
  const {
    mode,
    accent: accentKey,
    cardStyle,
    completedStyle,
    toggleMode,
    setAccent,
    setCardStyle,
    setCompletedStyle,
  } = useThemeStore();

  const { wishes } = useWishes();

  const stats = {
    total: wishes.length,
    done: wishes.filter((w) => w.status === 'done').length,
    open: wishes.filter((w) => w.status === 'pending').length,
  };

  // Bug fix: call the API logout (fire-and-forget), then clear local auth state
  // and set isGuest:true so the UI falls back to guest mode, then navigate.
  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Server-side logout failure is non-critical; clear client state anyway.
    }
    logout();
    router.replace('/(tabs)/main');
  };

  const Stat = ({
    label,
    value,
    row,
    last,
  }: {
    label: string;
    value: string | number;
    row?: boolean;
    last?: boolean;
  }) => {
    if (row) {
      return (
        <View
          style={[
            styles.statRow,
            !last && { borderBottomWidth: 1, borderBottomColor: theme.hairline },
          ]}
        >
          <Text style={[styles.statRowLabel, { color: theme.inkSoft }]}>{label}</Text>
          <Text style={[styles.statRowValue, { color: theme.ink }]}>{value}</Text>
        </View>
      );
    }
    return (
      <View>
        <Text style={[styles.statValue, { color: theme.ink }]}>{value}</Text>
        <Text style={[styles.statLabel, { color: theme.inkSoft }]}>{label}</Text>
      </View>
    );
  };

  const Row = ({
    label,
    hint,
    onPress,
  }: {
    label: string;
    hint: string;
    onPress?: () => void;
  }) => (
    <Pressable
      style={({ pressed }) => [
        styles.settingsRow,
        {
          backgroundColor: theme.surface,
          borderColor: theme.hairline,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
      onPress={onPress}
    >
      <View>
        <Text style={[styles.settingsRowLabel, { color: theme.ink }]}>{label}</Text>
        <Text style={[styles.settingsRowHint, { color: theme.inkSoft }]}>{hint}</Text>
      </View>
      <Text style={{ color: theme.inkFaint, fontSize: 18 }}>›</Text>
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={{ padding: 8, marginLeft: -8 }}>
          <Text style={[styles.backBtn, { color: theme.ink }]}>← Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.inkSoft }]}>PROFILE</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {isGuest ? (
          <>
            <View style={[styles.guestPromo, { backgroundColor: theme.accent }]}>
              <Text style={styles.guestPromoLabel}>GUEST MODE</Text>
              <Text style={styles.guestPromoHeading}>
                Don't lose{'\n'}
                <Text style={styles.italic}>everything</Text>
                {'\n'}
                when your phone dies.
              </Text>
              <Text style={styles.guestPromoSub}>
                Sign up free — sync wishes across devices, share lists with friends, never lose your bucket.
              </Text>
            </View>

            <Pressable
              style={[styles.btn, { backgroundColor: theme.ink, marginBottom: 10 }]}
              onPress={() => router.push('/auth/register')}
            >
              <Text style={[styles.btnText, { color: theme.bg }]}>Create an account</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, styles.ghostBtn, { borderColor: theme.hairline }]}
              onPress={() => router.push('/auth/login')}
            >
              <Text style={[styles.btnText, { color: theme.ink }]}>I already have one</Text>
            </Pressable>

            <View style={[styles.statsContainer, { borderTopColor: theme.hairline }]}>
              <Stat label="WISHES" value={stats.total} />
              <Stat label="DONE" value={stats.done} />
              <Stat label="OPEN" value={stats.open} />
            </View>
          </>
        ) : (
          <>
            <View style={styles.userHeader}>
              <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
                <Text style={styles.avatarInitial}>
                  {user?.name?.substring(0, 2).toUpperCase() || 'U'}
                </Text>
              </View>
              <View>
                <Text style={[styles.userName, { color: theme.ink }]}>{user?.name || 'User'}</Text>
                <Text style={[styles.userEmail, { color: theme.inkSoft }]}>
                  {user?.email || 'user@example.com'}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.userStatsCard,
                { backgroundColor: theme.surface, borderColor: theme.hairline },
              ]}
            >
              <Stat row label="WISHES SAVED" value={stats.total} />
              <Stat row label="COMPLETED" value={stats.done} />
              <Stat row label="OPEN" value={stats.open} />
              <Stat row last label="MEMBER SINCE" value="Recently" />
            </View>

            <View style={styles.settingsGroup}>
              <Row label="Dark mode" hint={mode === 'dark' ? 'On' : 'Off'} onPress={toggleMode} />

              {/* Bug fix: cycle uses accentKey (e.g. 'yellow') from useThemeStore,
                  not theme.accent which is the resolved hex colour. */}
              <Pressable
                style={[
                  styles.settingsRow,
                  { backgroundColor: theme.surface, borderColor: theme.hairline },
                ]}
                onPress={() => {
                  const nextIdx =
                    (ACCENT_OPTIONS.indexOf(accentKey) + 1) % ACCENT_OPTIONS.length;
                  setAccent(ACCENT_OPTIONS[nextIdx]);
                }}
              >
                <View>
                  <Text style={[styles.settingsRowLabel, { color: theme.ink }]}>Accent color</Text>
                  <Text style={[styles.settingsRowHint, { color: theme.inkSoft }]}>{accentKey}</Text>
                </View>
              </Pressable>

              <Pressable
                style={[
                  styles.settingsRow,
                  { backgroundColor: theme.surface, borderColor: theme.hairline },
                ]}
                onPress={() => {
                  const nextIdx = (CARD_OPTIONS.indexOf(cardStyle) + 1) % CARD_OPTIONS.length;
                  setCardStyle(CARD_OPTIONS[nextIdx]);
                }}
              >
                <View>
                  <Text style={[styles.settingsRowLabel, { color: theme.ink }]}>Card style</Text>
                  <Text style={[styles.settingsRowHint, { color: theme.inkSoft }]}>{cardStyle}</Text>
                </View>
              </Pressable>

              <Pressable
                style={[
                  styles.settingsRow,
                  { backgroundColor: theme.surface, borderColor: theme.hairline },
                ]}
                onPress={() => {
                  const nextIdx =
                    (COMPLETED_OPTIONS.indexOf(completedStyle) + 1) % COMPLETED_OPTIONS.length;
                  setCompletedStyle(COMPLETED_OPTIONS[nextIdx]);
                }}
              >
                <View>
                  <Text style={[styles.settingsRowLabel, { color: theme.ink }]}>
                    Completed style
                  </Text>
                  <Text style={[styles.settingsRowHint, { color: theme.inkSoft }]}>
                    {completedStyle}
                  </Text>
                </View>
              </Pressable>
            </View>

            <Pressable
              style={[styles.btn, styles.ghostBtn, { borderColor: theme.hairline, marginBottom: 10 }]}
              onPress={handleLogout}
            >
              <Text style={[styles.btnText, { color: theme.ink }]}>Log out</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, styles.dangerBtn, { borderColor: 'rgba(215,38,61,0.3)' }]}
            >
              <Text style={[styles.btnText, { color: '#D7263D' }]}>Delete account</Text>
            </Pressable>

            <Text style={[styles.footerText, { color: theme.inkFaint }]}>
              BUCKIT v1.0 · MADE WITH <Text style={{ color: theme.accent }}>●</Text>
            </Text>
          </>
        )}

        {/* DEV ONLY — remove before shipping */}
        <Pressable
          style={styles.devBtn}
          onPress={async () => {
            try {
              await AsyncStorage.multiRemove(['@buckit/auth', '@buckit/wishes', '@buckit/theme']);
            } catch {
              // Already clear — nothing to remove.
            }
          }}
        >
          <Text style={styles.devBtnText}>DEV: CLEAR ALL DATA & RESTART</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backBtn: {
    fontFamily: fonts.body,
    fontSize: 16,
  },
  headerTitle: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.5,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 44,
  },
  guestPromo: {
    borderRadius: 24,
    padding: 26,
    marginBottom: 24,
  },
  guestPromoLabel: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.6,
    color: 'rgba(26,26,26,0.7)',
    marginBottom: 12,
  },
  guestPromoHeading: {
    fontFamily: fonts.bodyMed,
    fontSize: 30,
    letterSpacing: -0.8,
    lineHeight: 33,
    color: '#1A1A1A',
  },
  italic: {
    fontFamily: fonts.display,
  },
  guestPromoSub: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: 'rgba(26,26,26,0.75)',
    marginTop: 14,
    lineHeight: 19.6,
    maxWidth: 280,
  },
  btn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  btnText: {
    fontFamily: fonts.bodyMed,
    fontSize: 16,
    letterSpacing: -0.2,
  },
  ghostBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  dangerBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  statsContainer: {
    marginTop: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statValue: {
    fontFamily: fonts.display,
    fontSize: 38,
    lineHeight: 38,
  },
  statLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.6,
    marginTop: 4,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingTop: 4,
    paddingBottom: 22,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontFamily: fonts.display,
    fontSize: 32,
    color: '#1A1A1A',
  },
  userName: {
    fontFamily: fonts.bodyMed,
    fontSize: 22,
    letterSpacing: -0.4,
  },
  userEmail: {
    fontFamily: fonts.mono,
    fontSize: 12,
    marginTop: 2,
  },
  userStatsCard: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 6,
    marginBottom: 24,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  statRowLabel: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.5,
  },
  statRowValue: {
    fontFamily: fonts.bodyMed,
    fontSize: 16,
  },
  settingsGroup: {
    gap: 8,
    marginBottom: 24,
  },
  settingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderRadius: 14,
  },
  settingsRowLabel: {
    fontFamily: fonts.bodyMed,
    fontSize: 15,
  },
  settingsRowHint: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 0.8,
    marginTop: 2,
  },
  footerText: {
    marginTop: 28,
    textAlign: 'center',
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.6,
  },
  devBtn: {
    marginTop: 44,
    alignItems: 'center',
    paddingVertical: 12,
  },
  devBtnText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.4,
    color: '#D7263D',
  },
});
