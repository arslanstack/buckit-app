import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../hooks/useTheme';
import { useAuthStore } from '../store/useAuthStore';
import { fonts, typeScale } from '../tokens/typography';

const slides = [
  {
    eyebrow: 'WELCOME',
    h: ['Save it\n', 'before you\n', 'forget it.'],
    sub: 'BuckIt is a pocket-sized place for things you want to watch, read, do, or buy — someday.',
    art: 'mark',
  },
  {
    eyebrow: 'HOW IT WORKS',
    h: ['Four taps.\nOne ', 'wish\n', '.'],
    sub: 'Pick an action, type the thing, save. Long-press a wish to mark it done.',
    art: 'tags',
  },
  {
    eyebrow: 'KEEP IT',
    h: ['Built to be\n', 'opened often.', ''],
    sub: 'No streaks. No nags. Just the satisfying scroll of things future-you will thank you for.',
    art: 'pile',
  },
];

export default function Onboarding() {
  const theme = useTheme();
  const setOnboarded = useAuthStore(s => s.setOnboarded);
  const [step, setStep] = useState(0);

  const s = slides[step];

  const handleNext = () => {
    if (step === 2) {
      setOnboarded(true);
      router.replace('/(tabs)/main');
    } else {
      setStep(s => s + 1);
    }
  };

  const handleSkip = () => {
    setOnboarded(true);
    router.replace('/(tabs)/main');
  };

  const ArtMark = () => (
    <View style={{ width: 240, height: 240, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{
        position: 'absolute', width: 240, height: 240, borderRadius: 56,
        backgroundColor: theme.accent, transform: [{ rotate: '-4deg' }]
      }} />
      <Text style={{
        fontFamily: fonts.display, fontSize: 180, color: '#1A1A1A',
        letterSpacing: -6, transform: [{ rotate: '-4deg' }], marginTop: 12
      }}>B!</Text>
    </View>
  );

  const ArtTags = () => {
    const tags = [
      { l: 'WATCH', r: '-8deg', t: 30, x: 0, b: theme.surface },
      { l: 'READ',  r: '4deg',  t: 60, x: 70, b: theme.accent },
      { l: 'DO',    r: '-3deg', t: 100, x: 30, b: theme.surface },
      { l: 'BUY',   r: '8deg',  t: 140, x: 100, b: theme.surface },
    ];
    return (
      <View style={{ width: 280, height: 220, position: 'relative' }}>
        {tags.map((t, i) => (
          <View key={i} style={{
            position: 'absolute', top: t.t, left: t.x, transform: [{ rotate: t.r }],
            backgroundColor: t.b, borderWidth: 1, borderColor: theme.hairline,
            paddingVertical: 8, paddingHorizontal: 14, borderRadius: 4,
            shadowColor: theme.isDark ? '#000' : '#1a1a1a', shadowOffset: { width: 2, height: 3 }, shadowOpacity: theme.isDark ? 0.4 : 0.08,
          }}>
            <Text style={{ fontFamily: fonts.mono, fontSize: 13, letterSpacing: 2, color: theme.ink, fontWeight: '500' }}>{t.l}</Text>
          </View>
        ))}
      </View>
    );
  };

  const ArtPile = () => {
    const p = [
      { y: 30, r: '-5deg', c: theme.surface, t: 'Dune Pt. III', a: 'WATCH' },
      { y: 70, r: '3deg', c: theme.accentSoft, t: 'A Little Life', a: 'READ' },
      { y: 110, r: '-2deg', c: theme.surface, t: 'Lisbon weekend', a: 'DO' },
      { y: 150, r: '6deg', c: theme.accent, t: 'Linen overshirt', a: 'BUY' },
    ];
    return (
      <View style={{ width: 280, height: 220, position: 'relative' }}>
        {p.map((it, i) => (
          <View key={i} style={{
            position: 'absolute', top: it.y, left: 30, right: 30,
            backgroundColor: it.c, transform: [{ rotate: it.r }],
            paddingVertical: 10, paddingHorizontal: 14, borderRadius: 6,
            borderWidth: 1, borderColor: theme.hairline,
            shadowColor: theme.isDark ? '#000' : '#1a1a1a', shadowOffset: { width: 2, height: 3 }, shadowOpacity: theme.isDark ? 0.5 : 0.1,
          }}>
            <Text style={{ fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.3, color: theme.inkSoft }}>{it.a}</Text>
            <Text style={{ fontFamily: fonts.bodyMed, fontSize: 15, color: theme.ink, marginTop: 2 }}>{it.t}</Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.header}>
        <Text style={[styles.logo, { color: theme.ink }]}>BuckIt</Text>
        <Pressable onPress={handleSkip}>
          <Text style={[styles.skip, { color: theme.inkSoft }]}>SKIP</Text>
        </Pressable>
      </View>

      <View style={styles.artContainer}>
        {step === 0 && <ArtMark />}
        {step === 1 && <ArtTags />}
        {step === 2 && <ArtPile />}
      </View>

      <Text style={[styles.eyebrow, { color: theme.inkSoft }]}>
        {s.eyebrow} · {step + 1}/3
      </Text>

      <Text style={[styles.h, { color: theme.ink }]}>
        {s.h[0]}<Text style={styles.italic}>{s.h[1]}</Text>{s.h[2]}
      </Text>

      <Text style={[styles.sub, { color: theme.inkSoft }]}>{s.sub}</Text>

      <View style={styles.dots}>
        {[0, 1, 2].map(i => (
          <View key={i} style={[
            styles.dot, 
            { backgroundColor: i === step ? theme.ink : theme.hairline },
            i === step && { flex: 2 }
          ]} />
        ))}
      </View>

      <Pressable 
        style={({ pressed }) => [
          styles.btn, 
          { backgroundColor: theme.ink, transform: [{ scale: pressed ? 0.98 : 1 }] }
        ]} 
        onPress={handleNext}
      >
        <Text style={[styles.btnText, { color: theme.bg }]}>
          {step === 2 ? 'Start collecting ' : 'Next '}
          <Text style={styles.italic}>→</Text>
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 28,
    paddingBottom: 44,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontFamily: fonts.display,
    fontSize: 20,
    letterSpacing: -0.5,
  },
  skip: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.5,
  },
  artContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 12,
  },
  h: {
    fontFamily: fonts.bodyMed,
    fontSize: typeScale.displayXl.fontSize,
    lineHeight: typeScale.displayXl.lineHeight,
    letterSpacing: typeScale.displayXl.letterSpacing,
    marginBottom: 16,
  },
  italic: {
    fontFamily: fonts.display,
  },
  sub: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23.2,
    marginBottom: 28,
    maxWidth: 320,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 16,
  },
  dot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  btn: {
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  btnText: {
    fontFamily: fonts.bodyMed,
    fontSize: 16,
  }
});
