import React, {useCallback, useEffect} from 'react';
import {View, ScrollView, StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Animated, {FadeIn} from 'react-native-reanimated';
import {useNavigation, useRoute} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RouteProp} from '@react-navigation/native';
import {colors} from '../theme/colors';
import {PhaseProgress} from '../components/ui/PhaseProgress';
import {ShareReceived} from '../components/flow/ShareReceived';
import {Parsing} from '../components/flow/Parsing';
import {SpecMatchResult} from '../components/flow/SpecMatchResult';
import {ModelSelect} from '../components/flow/ModelSelect';
import {CollectionPicker} from '../components/flow/CollectionPicker';
import {PurposeSelector} from '../components/flow/PurposeSelector';
import {FitnessLoading} from '../components/flow/FitnessLoading';
import {FitnessResult} from '../components/flow/FitnessResult';
import {PriceLoading} from '../components/flow/PriceLoading';
import {FinalResult} from '../components/flow/FinalResult';
import {ErrorCard} from '../components/ui/ErrorCard';
import {useAnalysisFlow} from '../hooks/useAnalysisFlow';
import {useCollections, useCreateCollection} from '../hooks/useCollection';
import {Linking, Share} from 'react-native';
import type {ModelCandidate} from '../lib/types';
import type {RootStackParamList} from '../navigation/RootNavigator';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'AnalysisFlow'>;
type FlowRoute = RouteProp<RootStackParamList, 'AnalysisFlow'>;

export function AnalysisFlowScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<FlowRoute>();
  const {url, platform} = route.params;

  const flow = useAnalysisFlow();
  const {data: collections = []} = useCollections();
  const createCollection = useCreateCollection();

  // Initialize flow on mount
  useEffect(() => {
    flow.startFlow(url, platform);
  }, [url, platform]);

  // Step callbacks
  const handleShareNext = useCallback(() => {
    flow.startParsing();
  }, [flow]);

  const handleParsingComplete = useCallback(() => {
    flow.goToStep('specResult');
  }, [flow]);

  const handleStartMatching = useCallback(() => {
    flow.startModelMatching();
  }, [flow]);

  const handleModelSelect = useCallback(
    (model: ModelCandidate) => {
      flow.confirmModel(model);
    },
    [flow],
  );

  const handleModelSkip = useCallback(() => {
    flow.skipModelSelect();
  }, [flow]);

  const handleCollectionSelect = useCallback(
    (collectionId: string) => {
      flow.setCollection(collectionId);
      flow.goToPurpose();
    },
    [flow],
  );

  const handleCollectionCreate = useCallback(
    async (name: string, emoji: string) => {
      try {
        const col = await createCollection.mutateAsync({name, emoji});
        flow.setCollection(col.id);
        flow.goToPurpose();
      } catch {
        flow.goToPurpose();
      }
    },
    [flow, createCollection],
  );

  const handleCollectionSkip = useCallback(() => {
    flow.goToPurpose();
  }, [flow]);

  const handlePurposeSelect = useCallback(
    (purposeId: string, purposeLabel: string) => {
      flow.selectPurpose(purposeId, purposeLabel);
    },
    [flow],
  );

  const handlePurposeSkip = useCallback(() => {
    flow.selectPurpose(null, null);
  }, [flow]);

  const handlePurposeRetry = useCallback(() => {
    flow.goToPurpose();
  }, [flow]);

  const handleFitnessDone = useCallback(() => {
    flow.goToStep('fitness');
  }, [flow]);

  const handleFitnessContinue = useCallback(() => {
    flow.continueToPriceAnalysis();
  }, [flow]);

  const handlePriceDone = useCallback(() => {
    flow.goToStep('finalResult');
  }, [flow]);

  const handleViewSource = useCallback(() => {
    if (flow.sharedUrl) {
      Linking.openURL(flow.sharedUrl);
    }
  }, [flow.sharedUrl]);

  const handleShare = useCallback(async () => {
    if (!flow.product) return;
    const name = flow.product.identified_name || flow.product.title;
    const price = flow.product.price?.toLocaleString('ko-KR') || '?';
    let message = `[살말] ${name}\n💰 ${price}원`;
    if (flow.priceAnalysis) {
      const fairPrice = flow.priceAnalysis.fair_price?.toLocaleString('ko-KR');
      message += `\n📊 적정가: ${fairPrice}원`;
    }
    if (flow.fitnessAnalysis) {
      message += `\n🎯 적합도: ${flow.fitnessAnalysis.score}점`;
    }
    if (flow.sharedUrl) {
      message += `\n🔗 ${flow.sharedUrl}`;
    }
    try {
      await Share.share({message});
    } catch {}
  }, [flow.product, flow.priceAnalysis, flow.fitnessAnalysis, flow.sharedUrl]);

  const handleRetryParsing = useCallback(() => {
    flow.startFlow(url, platform);
    flow.startParsing();
  }, [flow, url, platform]);

  const handleRetryFitness = useCallback(() => {
    if (flow.selectedPurposeId) {
      flow.selectPurpose(flow.selectedPurposeId, flow.selectedPurposeLabel);
    }
  }, [flow]);

  const handleRetryPrice = useCallback(() => {
    flow.continueToPriceAnalysis();
  }, [flow]);

  const handleReset = useCallback(() => {
    flow.resetFlow();
    navigation.goBack();
  }, [flow, navigation]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header with phase progress */}
      <View style={styles.header}>
        <PhaseProgress currentStep={flow.step} />
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <Animated.View entering={FadeIn.duration(300)} key={flow.step}>
          {flow.step === 'share' && (
            <ShareReceived
              url={url}
              platform={platform}
              onNext={handleShareNext}
            />
          )}

          {flow.step === 'parsing' && (
            <Parsing onComplete={handleParsingComplete} />
          )}

          {flow.step === 'specResult' && flow.error && !flow.product && (
            <ErrorCard
              message={flow.error}
              onRetry={handleRetryParsing}
              onSkip={handleReset}
            />
          )}

          {flow.step === 'specResult' && flow.product && (
            <SpecMatchResult
              identifiedName={
                flow.product.identified_name || flow.product.title
              }
              description={flow.product.description || ''}
              specs={flow.specs}
              onStartMatching={handleStartMatching}
            />
          )}

          {flow.step === 'specMatching' && flow.product && (
            <SpecMatchResult
              identifiedName={
                flow.product.identified_name || flow.product.title
              }
              description={flow.product.description || ''}
              specs={flow.specs}
              onStartMatching={handleStartMatching}
              loading={flow.matchingLoading}
            />
          )}

          {flow.step === 'modelSelect' && flow.modelCandidates.length > 0 && (
            <ModelSelect
              candidates={flow.modelCandidates}
              onSelect={handleModelSelect}
              onSkip={handleModelSkip}
            />
          )}

          {flow.step === 'collectionPicker' && (
            <CollectionPicker
              collections={collections}
              onSelect={handleCollectionSelect}
              onCreate={handleCollectionCreate}
              onSkip={handleCollectionSkip}
            />
          )}

          {flow.step === 'purpose' && (
            <PurposeSelector
              purposes={flow.suggestedPurposes}
              loading={flow.purposesLoading}
              error={flow.purposesError}
              onSelect={handlePurposeSelect}
              onSkip={handlePurposeSkip}
              onRetry={handlePurposeRetry}
            />
          )}

          {flow.step === 'fitnessLoading' && flow.selectedPurposeId && (
            <FitnessLoading
              purposeIcon="🎯"
              purposeLabel={flow.selectedPurposeLabel || ''}
              onDone={handleFitnessDone}
            />
          )}

          {flow.step === 'fitness' && flow.error && !flow.fitnessAnalysis && (
            <ErrorCard
              message={flow.error}
              onRetry={handleRetryFitness}
              onSkip={handleFitnessContinue}
            />
          )}

          {flow.step === 'fitness' && flow.fitnessAnalysis && (
            <FitnessResult
              purposeIcon="🎯"
              purposeLabel={flow.selectedPurposeLabel || ''}
              fitness={flow.fitnessAnalysis}
              alternatives={flow.alternatives}
              onContinue={handleFitnessContinue}
            />
          )}

          {flow.step === 'priceLoading' && (
            <PriceLoading onDone={handlePriceDone} />
          )}

          {flow.step === 'finalResult' && flow.error && !flow.priceAnalysis && (
            <ErrorCard
              message={flow.error}
              onRetry={handleRetryPrice}
              onSkip={handleReset}
            />
          )}

          {flow.step === 'finalResult' && flow.product && (
            <FinalResult
              product={flow.product}
              fitnessAnalysis={flow.fitnessAnalysis}
              priceAnalysis={flow.priceAnalysis}
              priceReferences={flow.priceReferences}
              purposeIcon="🎯"
              purposeLabel={flow.selectedPurposeLabel || undefined}
              onViewSource={handleViewSource}
              onShare={handleShare}
              onReset={handleReset}
            />
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
});
