import React, {useMemo} from 'react';
import {ScrollView, StyleSheet, RefreshControl} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RouteProp} from '@react-navigation/native';
import {colors} from '../theme/colors';
import {CollectionHeader} from '../components/collection/CollectionHeader';
import {RankingList} from '../components/collection/RankingList';
import {ComparisonTable} from '../components/collection/ComparisonTable';
import {ScoreChart} from '../components/collection/ScoreChart';
import {AiRecommendation} from '../components/collection/AiRecommendation';
import {useCollection} from '../hooks/useCollection';
import {useCollectionProducts} from '../hooks/useProduct';
import type {RootStackParamList} from '../navigation/RootNavigator';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'CollectionDetail'>;
type DetailRoute = RouteProp<RootStackParamList, 'CollectionDetail'>;

export function CollectionDetailScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<DetailRoute>();
  const {collectionId} = route.params;

  const {data: collection} = useCollection(collectionId);
  const {
    data: products = [],
    isLoading,
    refetch,
  } = useCollectionProducts(collectionId);

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleProductPress = (productId: string) => {
    navigation.navigate('AnalysisResult', {productId});
  };

  // Generate AI recommendation text
  const aiRecommendation = useMemo(() => {
    if (products.length === 0) return '';
    const top = products[0];
    if (products.length === 1) {
      return `현재 ${top.identified_name || top.title} 하나만 등록되어 있습니다. 더 많은 제품을 추가하면 비교 분석이 가능합니다.`;
    }
    return `이 중에서는 ${top.identified_name || top.title}이(가) 종합 ${top.combinedScore}점으로 가장 높은 점수를 받았습니다. 적합도와 가격을 종합적으로 고려했을 때 가장 좋은 선택입니다.`;
  }, [products]);

  if (!collection) return null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <CollectionHeader
          collection={collection}
          productCount={products.length}
        />

        {products.length > 0 && (
          <>
            <RankingList
              products={products}
              onProductPress={handleProductPress}
            />

            <ComparisonTable products={products} />

            <ScoreChart products={products} />

            {aiRecommendation && (
              <AiRecommendation recommendation={aiRecommendation} />
            )}
          </>
        )}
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
});
