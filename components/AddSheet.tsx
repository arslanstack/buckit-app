import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Keyboard } from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { useTheme } from '../hooks/useTheme';
import { fonts, typeScale } from '../tokens/typography';

// Canonical values are lowercase to match the API contract.
// Display labels are capitalised separately for the UI.
const ACTIONS = ['watch', 'read', 'do', 'buy', 'custom'] as const;
const ACTION_LABEL: Record<string, string> = {
  watch: 'Watch', read: 'Read', do: 'Do', buy: 'Buy', custom: 'Custom',
};
const STANDARD_ACTIONS = ACTIONS.slice(0, 4) as readonly string[];

interface AddSheetProps {
  sheetRef: React.RefObject<BottomSheet>;
  onClose: () => void;
  onSave: (data: { action: string; name: string; note?: string }) => void;
  editingWish?: { id: string; action: string; name: string; note?: string } | null;
}

export const AddSheet = ({ sheetRef, onClose, onSave, editingWish }: AddSheetProps) => {
  const theme = useTheme();

  const [action, setAction] = useState('watch');
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [customLabel, setCustomLabel] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  const resetForm = useCallback(() => {
    setAction('watch');
    setName('');
    setNote('');
    setCustomLabel('');
    setShowCustom(false);
  }, []);

  // Populate form when editing an existing wish; reset when opening for a new one.
  useEffect(() => {
    if (editingWish) {
      // Normalise to lowercase so both locally-created ('Watch') and
      // server-returned ('watch') values are handled identically.
      const normalised = editingWish.action.toLowerCase();
      const isCustom = !STANDARD_ACTIONS.includes(normalised);
      if (isCustom) {
        setAction('custom');
        setCustomLabel(editingWish.action);
        setShowCustom(true);
      } else {
        setAction(normalised);
        setShowCustom(false);
      }
      setName(editingWish.name);
      setNote(editingWish.note || '');
    } else {
      resetForm();
    }
  }, [editingWish, resetForm]);

  const finalAction = action === 'custom' && customLabel ? customLabel.trim().slice(0, 12) : action;
  const canSave = name.trim().length > 0 && (action !== 'custom' || customLabel.trim().length > 0);

  const handleSave = () => {
    if (!canSave) return;
    onSave({ action: finalAction, name: name.trim(), note: note.trim() || undefined });
    // Reset immediately so reopening the sheet is always clean.
    resetForm();
    Keyboard.dismiss();
    onClose();
  };

  // Also reset when the sheet is fully dismissed (drag-to-close, Cancel tap, etc.)
  const handleSheetChange = useCallback(
    (index: number) => {
      if (index === -1) {
        resetForm();
      }
    },
    [resetForm]
  );

  const renderBackdrop = (props: any) => (
    <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} opacity={0.4} />
  );

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={['75%']}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: theme.bg, borderRadius: 28 }}
      handleIndicatorStyle={{ backgroundColor: theme.hairline, width: 40, height: 4 }}
      animationConfigs={{ damping: 20, stiffness: 150, mass: 1 }}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      onChange={handleSheetChange}
    >
      <BottomSheetView style={[styles.contentContainer, { backgroundColor: theme.bg }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.ink }]}>
            {editingWish ? 'Edit wish' : 'New wish'}
          </Text>
          <Pressable onPress={onClose}>
            <Text style={[styles.cancelBtn, { color: theme.inkSoft }]}>CANCEL</Text>
          </Pressable>
        </View>

        <Text style={[styles.sectionLabel, { color: theme.inkSoft }]}>I WANT TO</Text>

        <View style={styles.chipsContainer}>
          {ACTIONS.map((a) => {
            const sel = action === a;
            return (
              <Pressable
                key={a}
                onPress={() => {
                  setAction(a);
                  setShowCustom(a === 'custom');
                }}
                style={[
                  styles.chip,
                  {
                    backgroundColor: sel ? theme.ink : 'transparent',
                    borderColor: sel ? theme.ink : theme.hairline,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: sel ? theme.bg : theme.ink }]}>
                  {ACTION_LABEL[a]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {action === 'custom' && (
          <BottomSheetTextInput
            value={customLabel}
            onChangeText={setCustomLabel}
            placeholder="Custom action (max 12 chars)"
            placeholderTextColor={theme.inkFaint}
            maxLength={12}
            style={[
              styles.input,
              styles.monoInput,
              {
                borderColor: theme.hairline,
                color: theme.ink,
                backgroundColor: theme.surface,
              },
            ]}
          />
        )}

        <Text style={[styles.sectionLabel, { color: theme.inkSoft }]}>THE THING</Text>
        <BottomSheetTextInput
          value={name}
          onChangeText={setName}
          placeholder="Dune Pt. III, Lisbon, that linen shirt…"
          placeholderTextColor={theme.inkFaint}
          style={[
            styles.input,
            {
              borderColor: theme.hairline,
              color: theme.ink,
              backgroundColor: theme.surface,
              fontFamily: fonts.body,
              fontSize: 17,
            },
          ]}
        />

        <Text style={[styles.sectionLabel, { color: theme.inkSoft }]}>NOTES (OPTIONAL)</Text>
        <BottomSheetTextInput
          value={note}
          onChangeText={setNote}
          placeholder="Why, where, links..."
          placeholderTextColor={theme.inkFaint}
          multiline
          style={[
            styles.input,
            {
              borderColor: theme.hairline,
              color: theme.ink,
              backgroundColor: theme.surface,
              fontFamily: fonts.body,
              fontSize: 15,
              minHeight: 60,
              marginBottom: 22,
            },
          ]}
        />

        <Pressable
          onPress={handleSave}
          disabled={!canSave}
          style={({ pressed }) => [
            styles.primaryBtn,
            { backgroundColor: theme.accent },
            !canSave && { opacity: 0.5 },
            pressed && canSave && { transform: [{ scale: 0.98 }] },
          ]}
        >
          <Text style={[styles.primaryBtnText, { color: '#1A1A1A' }]}>
            {editingWish ? 'Save changes' : 'BuckIt'}
            <Text style={styles.primaryBtnItalic}>!</Text>
          </Text>
        </Pressable>
      </BottomSheetView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    paddingHorizontal: 22,
    paddingBottom: 28,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 18,
    marginTop: 12,
  },
  title: {
    fontFamily: fonts.bodyMed,
    fontSize: typeScale.title.fontSize,
    letterSpacing: typeScale.title.letterSpacing,
  },
  cancelBtn: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.5,
  },
  sectionLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.6,
    marginBottom: 10,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 22,
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: fonts.bodyMed,
    fontSize: 14,
    letterSpacing: -0.2,
  },
  input: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 14,
    marginBottom: 14,
  },
  monoInput: {
    fontFamily: fonts.mono,
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  primaryBtn: {
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  primaryBtnText: {
    fontFamily: fonts.bodyMed,
    fontSize: 16,
    letterSpacing: -0.2,
  },
  primaryBtnItalic: {
    fontFamily: fonts.display,
  },
});
