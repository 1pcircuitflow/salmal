import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {colors} from '../../theme/colors';
import {Collection} from '../../lib/types';
import {COLLECTION_EMOJIS} from '../../lib/constants';

interface CollectionPickerProps {
  collections: Collection[];
  onSelect: (collectionId: string) => void;
  onCreate: (name: string, emoji: string) => void;
  onSkip: () => void;
}

export function CollectionPicker({
  collections,
  onSelect,
  onCreate,
  onSkip,
}: CollectionPickerProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState(COLLECTION_EMOJIS[0]);

  const handleCreate = () => {
    if (newName.trim()) {
      onCreate(newName.trim(), selectedEmoji);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📁 컬렉션에 저장</Text>
      <Text style={styles.subtitle}>
        비슷한 제품끼리 모아서 비교할 수 있어요
      </Text>

      {/* Existing collections */}
      {collections.length > 0 && (
        <View style={styles.listSection}>
          {collections.map((col, i) => (
            <Animated.View
              key={col.id}
              entering={FadeInDown.duration(300).delay(i * 50)}>
              <TouchableOpacity
                style={styles.collectionItem}
                onPress={() => onSelect(col.id)}
                activeOpacity={0.7}>
                <Text style={styles.collectionEmoji}>{col.emoji}</Text>
                <View style={styles.collectionInfo}>
                  <Text style={styles.collectionName}>{col.name}</Text>
                  {col.purpose_label && (
                    <Text style={styles.collectionPurpose}>
                      {col.purpose_label}
                    </Text>
                  )}
                </View>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      )}

      {/* Create new */}
      {isCreating ? (
        <View style={styles.createForm}>
          {/* Emoji picker */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.emojiScroll}>
            {COLLECTION_EMOJIS.map(emoji => (
              <TouchableOpacity
                key={emoji}
                style={[
                  styles.emojiOption,
                  selectedEmoji === emoji && styles.emojiSelected,
                ]}
                onPress={() => setSelectedEmoji(emoji)}>
                <Text style={styles.emojiText}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TextInput
            style={styles.input}
            placeholder="컬렉션 이름 (예: 게이밍 노트북)"
            placeholderTextColor={colors.textMuted}
            value={newName}
            onChangeText={setNewName}
            autoFocus
          />

          <View style={styles.createActions}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setIsCreating(false)}>
              <Text style={styles.cancelText}>취소</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.confirmBtn,
                !newName.trim() && styles.confirmBtnDisabled,
              ]}
              onPress={handleCreate}
              disabled={!newName.trim()}>
              <Text style={styles.confirmText}>만들기</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => setIsCreating(true)}>
          <Text style={styles.createIcon}>+</Text>
          <Text style={styles.createText}>새 컬렉션 만들기</Text>
        </TouchableOpacity>
      )}

      {/* Skip */}
      <TouchableOpacity style={styles.skipBtn} onPress={onSkip}>
        <Text style={styles.skipText}>컬렉션 없이 계속 →</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 14,
  },
  listSection: {
    gap: 8,
    marginBottom: 12,
  },
  collectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
  collectionEmoji: {
    fontSize: 22,
  },
  collectionInfo: {
    flex: 1,
  },
  collectionName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  collectionPurpose: {
    fontSize: 11,
    color: colors.textMuted,
  },
  chevron: {
    color: colors.textDisabled,
    fontSize: 18,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: 12,
    marginBottom: 10,
  },
  createIcon: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: '700',
  },
  createText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  createForm: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  emojiScroll: {
    marginBottom: 10,
  },
  emojiOption: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
    backgroundColor: colors.surface,
  },
  emojiSelected: {
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  emojiText: {
    fontSize: 18,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 10,
  },
  createActions: {
    flexDirection: 'row',
    gap: 8,
  },
  cancelBtn: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    backgroundColor: colors.surfaceTertiary,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 13,
    color: colors.textTertiary,
    fontWeight: '600',
  },
  confirmBtn: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  confirmBtnDisabled: {
    opacity: 0.5,
  },
  confirmText: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '700',
  },
  skipBtn: {
    padding: 10,
    alignItems: 'center',
  },
  skipText: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
