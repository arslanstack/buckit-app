import React, { useState, useMemo, useRef, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, FlatList } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../hooks/useTheme';
import { useWishes } from '../hooks/useWishes';
import { WishCard } from '../components/WishCard';
import { CloseIcon } from '../components/icons/CloseIcon';
import { fonts } from '../tokens/typography';

// Lowercase values match the canonical action stored on wishes.
const FILTER_ACTIONS = ['watch', 'read', 'do', 'buy'] as const;
const FILTER_LABEL: Record<string, string> = {
  watch: 'Watch', read: 'Read', do: 'Do', buy: 'Buy',
};

export default function SearchScreen() {
  const theme = useTheme();
  const { wishes } = useWishes();
  
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('All');
  
  const inputRef = useRef<TextInput>(null);
  
  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 200);
  }, []);

  const filtered = useMemo(() => {
    return wishes.filter(w => {
      if (filter !== 'All' && w.action.toLowerCase() !== filter) return false;
      if (q && !w.thing.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [q, filter, wishes]);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <CloseIcon size={24} color={theme.ink} />
        </Pressable>
        <TextInput
          ref={inputRef}
          value={q}
          onChangeText={setQ}
          placeholder="Search the bucket…"
          placeholderTextColor={theme.inkFaint}
          style={[
            styles.input, 
            { 
              borderColor: theme.hairline, 
              color: theme.ink, 
              backgroundColor: theme.surface 
            }
          ]}
        />
      </View>

      <View style={styles.filtersWrapper}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={['All', ...FILTER_ACTIONS]}
          keyExtractor={item => item}
          contentContainerStyle={styles.filtersContent}
          renderItem={({ item }) => {
            const sel = filter === item;
            return (
              <Pressable
                onPress={() => setFilter(item)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: sel ? theme.ink : 'transparent',
                    borderColor: sel ? theme.ink : theme.hairline,
                  }
                ]}
              >
                <Text style={[
                  styles.filterText,
                  { color: sel ? theme.bg : theme.ink }
                ]}>
                  {item === 'All' ? 'All' : FILTER_LABEL[item]}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={w => w.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={() => (
          <Text style={[styles.resultCount, { color: theme.inkFaint }]}>
            {filtered.length} result{filtered.length === 1 ? '' : 's'}
          </Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <WishCard wish={item} />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingBottom: 12,
    gap: 12,
  },
  closeBtn: {
    padding: 4,
    marginLeft: -4,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: 12,
    fontFamily: fonts.body,
    fontSize: 15,
  },
  filtersWrapper: {
    marginBottom: 14,
  },
  filtersContent: {
    paddingHorizontal: 22,
    gap: 6,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 6,
  },
  filterText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  listContent: {
    paddingBottom: 24,
  },
  resultCount: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.4,
    paddingHorizontal: 22,
    paddingVertical: 4,
    marginBottom: 8,
  },
  cardWrapper: {
    paddingHorizontal: 22,
    marginBottom: 10,
  }
});
