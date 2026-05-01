import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { fonts } from '../tokens/typography';

const ACTIONS = ['Watch', 'Read', 'Do', 'Buy', 'Custom'];

export const ActionTag = ({ kind, muted = false }: { kind: string; muted?: boolean }) => {
  const theme = useTheme();
  const isCustom = !ACTIONS.slice(0, 4).includes(kind);
  const label = (isCustom ? kind : kind).toUpperCase();

  const color = muted ? theme.inkFaint : theme.ink;
  
  return (
    <View style={[
      styles.container, 
      { borderColor: color }
    ]}>
      <Text style={[styles.text, { color }]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 7,
    paddingTop: 3,
    paddingBottom: 2,
    borderWidth: 1,
    borderRadius: 3,
    backgroundColor: 'transparent',
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: fonts.mono,
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  }
});
