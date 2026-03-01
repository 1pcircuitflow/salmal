import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Linking,
  Alert,
  Switch,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useQueryClient} from '@tanstack/react-query';
import {colors} from '../theme/colors';

interface SettingItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
}

function SettingItem({icon, title, subtitle, onPress}: SettingItemProps) {
  return (
    <TouchableOpacity
      style={styles.item}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}>
      <Text style={styles.itemIcon}>{icon}</Text>
      <View style={styles.itemInfo}>
        <Text style={styles.itemTitle}>{title}</Text>
        {subtitle && <Text style={styles.itemSubtitle}>{subtitle}</Text>}
      </View>
      {onPress && <Text style={styles.chevron}>›</Text>}
    </TouchableOpacity>
  );
}

export function SettingsScreen() {
  const queryClient = useQueryClient();
  const [notificationsOn, setNotificationsOn] = React.useState(true);

  const handleClearCache = () => {
    Alert.alert('캐시 삭제', '분석 캐시 데이터를 삭제할까요?', [
      {text: '취소', style: 'cancel'},
      {
        text: '삭제',
        style: 'destructive',
        onPress: () => {
          queryClient.clear();
          Alert.alert('완료', '캐시가 삭제되었습니다.');
        },
      },
    ]);
  };

  const handleFeedback = () => {
    Linking.openURL('mailto:salmal.feedback@gmail.com?subject=[살말] 피드백');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>설정</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>일반</Text>
          <View style={styles.sectionCard}>
            <SettingItem
              icon="🤖"
              title="AI 모델"
              subtitle="Gemini 2.0 Flash"
            />
            <View style={styles.item}>
              <Text style={styles.itemIcon}>🔔</Text>
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle}>알림</Text>
                <Text style={styles.itemSubtitle}>분석 완료 시 알림</Text>
              </View>
              <Switch
                value={notificationsOn}
                onValueChange={setNotificationsOn}
                trackColor={{false: colors.border, true: colors.primary}}
                thumbColor="#fff"
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>데이터</Text>
          <View style={styles.sectionCard}>
            <SettingItem
              icon="📦"
              title="캐시 삭제"
              subtitle="분석 캐시 데이터 삭제"
              onPress={handleClearCache}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>정보</Text>
          <View style={styles.sectionCard}>
            <SettingItem
              icon="📄"
              title="버전"
              subtitle="0.1.0"
            />
            <SettingItem
              icon="💬"
              title="피드백 보내기"
              onPress={handleFeedback}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  itemIcon: {
    fontSize: 20,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  itemSubtitle: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  chevron: {
    fontSize: 18,
    color: colors.textDisabled,
  },
});
