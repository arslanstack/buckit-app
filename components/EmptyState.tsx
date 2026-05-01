import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { fonts, typeScale } from '../tokens/typography';

export const EmptyState = ({ onAdd }: { onAdd: () => void }) => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.markWrapper, { backgroundColor: theme.accentSoft }]}>
        <Text style={styles.markText}>B!</Text>
      </View>
      
      <View style={styles.textContainer}>
        <Text style={[styles.heading, { color: theme.ink }]}>
          The bucket is <Text style={styles.italic}>empty.</Text>
        </Text>
        <Text style={[styles.sub, { color: theme.inkSoft }]}>
          Add the first thing future-you will want. A book, a film, a city, anything.
        </Text>
      </View>

      <Pressable 
        style={({ pressed }) => [
          styles.btn, 
          { backgroundColor: theme.ink, transform: [{ scale: pressed ? 0.98 : 1 }] }
        ]}
        onPress={onAdd}
      >
        <Text style={[styles.btnText, { color: theme.bg }]}>+ Add your first wish</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    minHeight: 360,
    gap: 18,
  },
  markWrapper: {
    width: 96,
    height: 96,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-4deg' }],
  },
  markText: {
    fontFamily: fonts.display,
    fontSize: 64,
    color: '#1A1A1A',
    letterSpacing: -3,
    marginTop: 6,
  },
  textContainer: {
    alignItems: 'center',
  },
  heading: {
    fontFamily: fonts.bodyMed,
    fontSize: typeScale.displayM.fontSize,
    letterSpacing: typeScale.displayM.letterSpacing,
    lineHeight: typeScale.displayM.lineHeight,
    textAlign: 'center',
  },
  italic: {
    fontFamily: fonts.display,
  },
  sub: {
    fontFamily: fonts.body,
    fontSize: typeScale.bodyS.fontSize,
    lineHeight: typeScale.bodyS.lineHeight,
    marginTop: 10,
    maxWidth: 260,
    textAlign: 'center',
  },
  btn: {
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontFamily: fonts.bodyMed,
    fontSize: typeScale.body.fontSize,
    letterSpacing: typeScale.body.letterSpacing,
  }
});
