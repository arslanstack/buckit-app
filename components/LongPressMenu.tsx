import React from 'react';
import { View, Text, StyleSheet, Pressable, Modal } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { fonts } from '../tokens/typography';

interface LongPressMenuProps {
  isOpen: boolean;
  isDone: boolean;
  onClose: () => void;
  onAction: (action: 'complete' | 'edit' | 'delete') => void;
}

export const LongPressMenu = ({ isOpen, isDone, onClose, onAction }: LongPressMenuProps) => {
  const theme = useTheme();

  if (!isOpen) return null;

  const items = [
    { id: 'complete', label: isDone ? 'Mark as open' : 'Mark complete', icon: '✓', danger: false },
    { id: 'edit', label: 'Edit', icon: '✎', danger: false },
    { id: 'delete', label: 'Delete', icon: '×', danger: true },
  ] as const;

  return (
    <Modal transparent visible={isOpen} animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose} />
      <View style={styles.centeredView}>
        <View style={[
          styles.menu, 
          { 
            backgroundColor: theme.surface, 
            borderColor: theme.hairline,
            shadowColor: theme.isDark ? '#000' : '#1a1a1a',
          }
        ]}>
          {items.map((it, i) => (
            <Pressable 
              key={it.id} 
              style={({ pressed }) => [
                styles.menuItem,
                i > 0 && { borderTopWidth: 1, borderTopColor: theme.hairline },
                pressed && { backgroundColor: theme.hairline }
              ]}
              onPress={() => onAction(it.id)}
            >
              <Text style={[
                styles.icon, 
                { color: it.danger ? '#D7263D' : theme.inkSoft }
              ]}>{it.icon}</Text>
              <Text style={[
                styles.label, 
                { color: it.danger ? '#D7263D' : theme.ink }
              ]}>{it.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  menu: {
    width: 220,
    borderRadius: 14,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 32,
    elevation: 10,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  icon: {
    width: 18,
    textAlign: 'center',
    fontSize: 14,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 15,
  }
});
