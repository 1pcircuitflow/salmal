import React from 'react';
import {View, Text, ScrollView, StyleSheet, Linking, ActivityIndicator, Share} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRoute} from '@react-navigation/native';
import type {RouteProp} from '@react-navigation/native';
import {colors} from '../theme/colors';
import {FinalResult} from '../components/flow/FinalResult';
import {useProductDetail} from '../hooks/useProduct';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../navigation/RootNavigator';

type ResultRoute = RouteProp<RootStackParamList, 'AnalysisResult'>;

export function AnalysisResultScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<ResultRoute>();
  const {productId} = route.params;

  const {data, isLoading} = useProductDetail(productId);

  const handleShare = async () => {
    if (!data?.product) return;
    const name = data.product.identified_name || data.product.title;
    const price = data.product.price?.toLocaleString('ko-KR') || '?';
    let message = `[살말] ${name}\n💰 ${price}원`;
    if (data.priceAnalysis) {
      const fairPrice = data.priceAnalysis.fair_price?.toLocaleString('ko-KR');
      message += `\n📊 적정가: ${fairPrice}원`;
    }
    if (data.fitnessAnalysis) {
      message += `\n🎯 적합도: ${data.fitnessAnalysis.score}점`;
    }
    if (data.product.source_url) {
      message += `\n🔗 ${data.product.source_url}`;
    }
    try {
      await Share.share({message});
    } catch {}
  };

  if (isLoading || !data?.product) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}>
        {/* Full result */}
        <FinalResult
          product={data.product}
          fitnessAnalysis={data.fitnessAnalysis}
          priceAnalysis={data.priceAnalysis}
          priceReferences={data.priceReferences}
          purposeIcon="🎯"
          purposeLabel={data.fitnessAnalysis?.purpose_label || undefined}
          onViewSource={() =>
            data.product?.source_url &&
            Linking.openURL(data.product.source_url)
          }
          onShare={handleShare}
          onReset={() => navigation.goBack()}
        />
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
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
