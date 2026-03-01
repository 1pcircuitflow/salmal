import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {colors} from '../theme/colors';
import {CollectionCard} from '../components/collection/CollectionCard';
import {ProductCard} from '../components/product/ProductCard';
import {useCollections} from '../hooks/useCollection';
import {useRecentProducts} from '../hooks/useProduct';
import {useShareReceiver} from '../hooks/useShareReceiver';
import {useFlowStore} from '../stores/flowStore';
import type {RootStackParamList} from '../navigation/RootNavigator';
import type {Grade} from '../lib/types';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const startFlow = useFlowStore(s => s.startFlow);

  const {data: collections = [], isLoading: loadingCols, refetch: refetchCols} = useCollections();
  const {data: recentProducts = [], isLoading: loadingProducts, refetch: refetchProducts} = useRecentProducts();

  // 컬렉션별 제품 수 계산
  const productCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    recentProducts.forEach(p => {
      if (p.collection_id) {
        counts[p.collection_id] = (counts[p.collection_id] || 0) + 1;
      }
    });
    return counts;
  }, [recentProducts]);

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchCols(), refetchProducts()]);
    setRefreshing(false);
  };

  // Handle share intent
  useShareReceiver((content) => {
    startFlow(content.url, content.platform);
    navigation.navigate('AnalysisFlow', {
      url: content.url,
      platform: content.platform,
    });
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.appTitle}>살말 💰</Text>
          <Text style={styles.appSubtitle}>살 만한지 AI가 분석해드려요</Text>
        </View>

        {/* Collections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📁 내 컬렉션</Text>
          {collections.length === 0 && !loadingCols ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>📦</Text>
              <Text style={styles.emptyTitle}>아직 컬렉션이 없어요</Text>
              <Text style={styles.emptyDesc}>
                당근마켓에서 제품을 공유하면{'\n'}자동으로 분석이 시작됩니다
              </Text>
            </View>
          ) : (
            collections.map(col => (
              <CollectionCard
                key={col.id}
                collection={col}
                productCount={productCounts[col.id] || 0}
                onPress={() =>
                  navigation.navigate('CollectionDetail', {
                    collectionId: col.id,
                  })
                }
              />
            ))
          )}
        </View>

        {/* Recent analyses */}
        {recentProducts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🕐 최근 분석</Text>
            {recentProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onPress={() =>
                  navigation.navigate('AnalysisResult', {
                    productId: product.id,
                  })
                }
              />
            ))}
          </View>
        )}

        {/* Tip */}
        <View style={styles.tipCard}>
          <Text style={styles.tipEmoji}>💡</Text>
          <Text style={styles.tipText}>
            당근마켓 앱에서 매물 페이지의 공유 버튼을 눌러{'\n'}
            살말 앱을 선택하면 분석이 시작됩니다
          </Text>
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
  appTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  appSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptyDesc: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  tipCard: {
    flexDirection: 'row',
    gap: 10,
    marginHorizontal: 20,
    marginTop: 24,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
  },
  tipEmoji: {
    fontSize: 18,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});
