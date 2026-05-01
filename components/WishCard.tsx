import React, { useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { fonts } from '../tokens/typography';
import { ActionTag } from './ActionTag';
import { Wish } from '../lib/wishes';

interface WishCardProps {
  wish: Wish;
  dimmed?: boolean;
  onLongPress?: (id: string) => void;
  onPress?: (id: string) => void;
}

export const WishCard = ({ wish, dimmed = false, onLongPress, onPress }: WishCardProps) => {
  const theme = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const isDone = wish.status === 'done';
  const muted = isDone;
  const strike = isDone && (theme.completedStyle === 'strikethrough' || theme.completedStyle === 'stamp');

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.985,
      useNativeDriver: true,
      speed: 20,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
    }).start();
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.toLocaleString('default', { month: 'short' })} '${d.getFullYear().toString().substring(2)}`;
  };

  const Inner = (
    <View style={{ opacity: theme.completedStyle === 'faded' && isDone ? 0.45 : 1 }}>
      <View style={styles.header}>
        <ActionTag kind={wish.action} muted={muted} />
        <Text style={[styles.date, { color: theme.inkFaint }]}>
          {formatDate(wish.created_at)}
        </Text>
      </View>
      <Text style={[
        styles.title,
        { 
          color: muted ? theme.inkSoft : theme.ink,
          textDecorationLine: strike ? 'line-through' : 'none',
        }
      ]}>
        {wish.thing}
      </Text>
      {!!wish.description && (
        <Text style={[styles.note, { color: theme.inkSoft }]}>
          {wish.description}
        </Text>
      )}
    </View>
  );

  const DoneStamp = () => (
    <View style={styles.stamp}>
      <Text style={styles.stampText}>DONE</Text>
    </View>
  );

  // Generate stable rotation for sticker based on ID length or character codes
  const stableNum = wish.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const rot = ((stableNum * 31) % 7) - 3;

  let cardStyle = {};
  if (theme.cardStyle === 'card') {
    cardStyle = {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.hairline,
      shadowColor: theme.isDark ? '#000' : '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: theme.isDark ? 0.3 : 0.05,
      shadowRadius: 8,
      elevation: 2,
    };
  } else if (theme.cardStyle === 'receipt') {
    // simplified receipt lines
    cardStyle = {
      backgroundColor: theme.paper,
      paddingVertical: 16,
      paddingHorizontal: 18,
      borderRadius: 2,
      borderWidth: 1,
      borderColor: theme.hairline,
      shadowColor: theme.isDark ? '#fff' : '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 12,
      elevation: 1,
    };
  } else {
    // sticker
    cardStyle = {
      backgroundColor: isDone ? theme.surfaceAlt : (stableNum % 3 === 0 ? theme.accentSoft : theme.surface),
      borderRadius: 8,
      padding: 16,
      transform: [{ rotate: `${rot * 0.4}deg` }],
      borderWidth: 1,
      borderColor: theme.hairline,
      shadowColor: theme.isDark ? '#000' : '#1a1a1a',
      shadowOffset: { width: 2, height: 3 },
      shadowOpacity: theme.isDark ? 0.4 : 0.08,
      shadowRadius: 0,
      elevation: 3,
    };
  }

  return (
    <Animated.View style={[
      { transform: [{ scale: scaleAnim }] },
      dimmed && { opacity: 0.5 }
    ]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onLongPress={() => onLongPress?.(wish.id)}
        onPress={() => onPress?.(wish.id)}
        delayLongPress={450}
        style={cardStyle}
      >
        {Inner}
        {theme.completedStyle === 'stamp' && isDone && <DoneStamp />}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  date: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  title: {
    fontFamily: fonts.bodyMed,
    fontSize: 19,
    lineHeight: 23.75,
    letterSpacing: -0.3,
  },
  note: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18.2,
    marginTop: 6,
  },
  stamp: {
    position: 'absolute',
    top: 14,
    right: 14,
    transform: [{ rotate: '-12deg' }],
    borderWidth: 1.5,
    borderColor: '#D7263D',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 2,
    opacity: 0.9,
  },
  stampText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#D7263D',
  }
});
