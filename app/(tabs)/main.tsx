import React, { useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, LayoutAnimation, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import BottomSheet from '@gorhom/bottom-sheet';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../hooks/useTheme';
import { useWishes } from '../../hooks/useWishes';
import { fonts } from '../../tokens/typography';
import { WishCard } from '../../components/WishCard';
import { EmptyState } from '../../components/EmptyState';
import { AddSheet } from '../../components/AddSheet';
import { SearchIcon } from '../../components/icons/SearchIcon';
import { LongPressMenu } from '../../components/LongPressMenu';
import { useAuthStore } from '../../store/useAuthStore';

export default function MainScreen() {
  const theme = useTheme();
  const { wishes, addWish, updateWish, deleteWish, markComplete, syncWishes } = useWishes();
  const isGuest = useAuthStore((s) => s.isGuest);

  const sheetRef = useRef<BottomSheet>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // editingWishId tracks which wish is being edited in the sheet.
  // Kept separate from openMenuId so clearing the menu doesn't lose the ref.
  const [editingWishId, setEditingWishId] = useState<string | null>(null);

  const active = wishes.filter((w) => w.status === 'pending');
  const done = wishes.filter((w) => w.status === 'done');
  const showMoved = theme.completedStyle === 'moved';
  const listData = showMoved ? active : wishes;

  // Bug fix: derive editingWish from editingWishId, NOT from openMenuId.
  // openMenuId is cleared (set to null) in handleActionMenu before the sheet
  // opens, so using it here would always resolve to undefined → empty fields.
  const editingWish = wishes.find((w) => w.id === editingWishId);
  const openWish = wishes.find((w) => w.id === openMenuId);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (!isGuest) {
      await syncWishes(false);
    }
    setTimeout(() => setRefreshing(false), 1000);
  }, [isGuest, syncWishes]);

  const handleAdd = () => {
    setEditingWishId(null);
    sheetRef.current?.expand();
  };

  const handleSaveSheet = (data: { action: string; name: string; note?: string }) => {
    LayoutAnimation.easeInEaseOut();
    if (editingWishId) {
      updateWish(editingWishId, { action: data.action, thing: data.name, description: data.note });
    } else {
      addWish(data);
    }
    setEditingWishId(null);
  };

  const handleLongPress = (id: string) => {
    Haptics.selectionAsync();
    setOpenMenuId(id);
  };

  const handleActionMenu = (action: 'complete' | 'edit' | 'delete') => {
    if (!openMenuId) return;
    const id = openMenuId;
    setOpenMenuId(null);

    if (action === 'complete') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      LayoutAnimation.easeInEaseOut();
      markComplete(id);
    } else if (action === 'edit') {
      // Set editingWishId BEFORE clearing openMenuId (already cleared above).
      // The sheet reads from editingWishId, so this order is safe.
      setEditingWishId(id);
      sheetRef.current?.expand();
    } else if (action === 'delete') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      LayoutAnimation.easeInEaseOut();
      deleteWish(id);
    }
  };

  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      <View style={styles.header}>
        <Text style={[styles.logo, { color: theme.ink }]}>BuckIt</Text>
        <View style={styles.headerRight}>
          <Pressable
            style={[styles.iconBtn, { backgroundColor: theme.surface, borderColor: theme.hairline }]}
            onPress={() => router.push('/search')}
          >
            <SearchIcon color={theme.ink} />
          </Pressable>
          <Pressable
            style={[styles.avatarBtn, { backgroundColor: theme.surface, borderColor: theme.hairline }]}
            onPress={() => router.push('/(tabs)/profile')}
          >
            <Text style={[styles.avatarText, { color: theme.ink }]}>
              {useAuthStore.getState().user?.name?.substring(0, 2).toUpperCase() || 'JT'}
            </Text>
          </Pressable>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.addBtn,
          { backgroundColor: theme.accent, transform: [{ scale: pressed ? 0.98 : 1 }] },
        ]}
        onPress={handleAdd}
      >
        <View style={styles.addBtnPlus}>
          <Text style={[styles.addBtnPlusText, { color: theme.accent }]}>+</Text>
        </View>
        <Text style={styles.addBtnText}>
          Add a wish<Text style={{ fontFamily: fonts.display }}>…</Text>
        </Text>
        <Text style={styles.addBtnQuick}>QUICK</Text>
      </Pressable>

      {wishes.length > 0 && (
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.inkSoft }]}>THE BUCKET</Text>
          <Text style={[styles.sectionCount, { color: theme.inkFaint }]}>
            {active.length} open · {done.length} done
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <FlatList
        data={listData}
        keyExtractor={(w) => w.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={<EmptyState onAdd={handleAdd} />}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.ink} />
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <WishCard
              wish={item}
              dimmed={!!openMenuId && openMenuId !== item.id}
              onLongPress={handleLongPress}
            />
          </View>
        )}
        ListFooterComponent={() => {
          if (showMoved && done.length > 0 && listData.length > 0) {
            return (
              <View>
                <Text style={[styles.doneHeader, { color: theme.inkFaint }]}>
                  DONE · {done.length}
                </Text>
                {done.map((w) => (
                  <View key={w.id} style={styles.cardWrapper}>
                    <WishCard
                      wish={w}
                      dimmed={!!openMenuId && openMenuId !== w.id}
                      onLongPress={handleLongPress}
                    />
                  </View>
                ))}
              </View>
            );
          }
          return null;
        }}
      />

      <AddSheet
        sheetRef={sheetRef}
        onClose={() => sheetRef.current?.close()}
        onSave={handleSaveSheet}
        editingWish={
          editingWish
            ? {
                id: editingWish.id,
                action: editingWish.action,
                name: editingWish.thing,
                note: editingWish.description,
              }
            : null
        }
      />

      <LongPressMenu
        isOpen={!!openMenuId}
        isDone={openWish?.status === 'done'}
        onClose={() => setOpenMenuId(null)}
        onAction={handleActionMenu}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
    minHeight: '100%',
  },
  headerWrapper: {
    paddingHorizontal: 22,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  logo: {
    fontFamily: fonts.display,
    fontSize: 26,
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.bodyMed,
    fontSize: 14,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingLeft: 20,
    paddingRight: 18,
    borderRadius: 18,
    marginBottom: 16,
    shadowColor: '#F5C518',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 4,
  },
  addBtnPlus: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  addBtnPlusText: {
    fontSize: 18,
    fontWeight: '500',
    lineHeight: 18,
  },
  addBtnText: {
    flex: 1,
    fontFamily: fonts.bodyMed,
    fontSize: 17,
    letterSpacing: -0.3,
    color: '#1A1A1A',
  },
  addBtnQuick: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.4,
    color: 'rgba(26,26,26,0.55)',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingVertical: 4,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.8,
  },
  sectionCount: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.4,
  },
  cardWrapper: {
    paddingHorizontal: 22,
    marginBottom: 12,
  },
  doneHeader: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.8,
    paddingHorizontal: 22,
    paddingVertical: 12,
    paddingBottom: 4,
  },
});
