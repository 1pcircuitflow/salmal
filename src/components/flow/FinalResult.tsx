import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Linking} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {colors, gradeColors} from '../../theme/colors';
import {Card} from '../ui/Card';
import {ProgressBar} from '../ui/ProgressBar';
import {Button} from '../ui/Button';
import {
  Product,
  FitnessAnalysis,
  PriceAnalysis,
  PriceReference,
  Grade,
} from '../../lib/types';
import {formatPrice} from '../../lib/format';
import {GRADE_CONFIG} from '../../lib/constants';

interface FinalResultProps {
  product: Product;
  fitnessAnalysis: FitnessAnalysis | null;
  priceAnalysis: PriceAnalysis | null;
  priceReferences: PriceReference[];
  purposeIcon?: string;
  purposeLabel?: string;
  onViewSource: () => void;
  onShare: () => void;
  onReset: () => void;
}

export function FinalResult({
  product,
  fitnessAnalysis,
  priceAnalysis,
  priceReferences,
  purposeIcon,
  purposeLabel,
  onViewSource,
  onShare,
  onReset,
}: FinalResultProps) {
  const priceGrade = (priceAnalysis?.price_grade || 'ok') as Grade;
  const priceGradeConfig = GRADE_CONFIG[priceGrade];
  const fitnessGrade = (fitnessAnalysis?.grade || 'ok') as Grade;

  const listedPrice = priceAnalysis?.listed_price || product.price;
  const fairPrice = priceAnalysis?.fair_price || product.price;
  const newPrice = priceAnalysis?.new_lowest_price || 0;
  const isNoPriceProduct = listedPrice === 0;
  const maxPrice = Math.max(listedPrice, fairPrice, newPrice);

  // 시세 데이터 출처
  const marketSource = (priceAnalysis?.raw_ai_response as any)?.market_data_source;
  const hasRealMarketData = marketSource && marketSource !== 'ai_estimate';

  const priceBarData = isNoPriceProduct
    ? [
        ...(fairPrice > 0
          ? [{label: '적정 중고가', value: fairPrice, color: colors.info}]
          : []),
        ...(newPrice > 0
          ? [{label: '신품가', value: newPrice, color: colors.textDisabled}]
          : []),
      ]
    : [
        {label: '판매가', value: listedPrice, color: colors.success},
        {label: '적정가', value: fairPrice, color: colors.info},
        ...(newPrice > 0
          ? [{label: '신품가', value: newPrice, color: colors.textDisabled}]
          : []),
      ];

  return (
    <View style={styles.container}>
      {/* Grade banner */}
      <View style={styles.banner}>
        <Text style={styles.bannerEmoji}>💻</Text>
        <Text style={styles.bannerName}>
          {product.identified_name || product.title}
        </Text>
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.gradeBadge,
              {backgroundColor: gradeColors[priceGrade].bar},
            ]}>
            <Text style={styles.gradeBadgeText}>
              {priceGradeConfig.emoji} {priceGradeConfig.label}
            </Text>
          </View>
          {fitnessAnalysis && (
            <View
              style={[
                styles.gradeBadge,
                {backgroundColor: gradeColors[fitnessGrade].bar},
              ]}>
              <Text style={styles.gradeBadgeText}>
                {purposeIcon} {fitnessAnalysis.score}점
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Price comparison */}
      <Card>
        {/* 가격 미표시 안내 */}
        {isNoPriceProduct && (
          <View style={styles.noPriceBanner}>
            <Text style={styles.noPriceText}>
              판매자가 가격을 표시하지 않은 제품입니다
            </Text>
          </View>
        )}

        {/* 시세 데이터 출처 */}
        {hasRealMarketData && (
          <View style={styles.marketSourceBadge}>
            <Text style={styles.marketSourceText}>
              {marketSource === 'naver_danawa' ? '네이버+다나와 실시세 기반' :
               marketSource === 'naver_shopping' ? '네이버 쇼핑 실시세 기반' :
               marketSource === 'danawa' ? '다나와 실시세 기반' : ''}
            </Text>
          </View>
        )}

        {/* Price summary boxes */}
        <View style={styles.priceGrid}>
          {[
            ...(isNoPriceProduct
              ? []
              : [{label: '판매가', value: formatPrice(listedPrice), color: colors.textPrimary}]),
            ...(fairPrice > 0
              ? [{label: '적정 중고가', value: formatPrice(fairPrice), color: colors.infoDark}]
              : []),
            ...(newPrice > 0
              ? [{label: '신품 최저가', value: formatPrice(newPrice), color: colors.textTertiary}]
              : []),
          ].map((item, i) => (
            <View key={i} style={styles.priceBox}>
              <Text style={styles.priceLabel}>{item.label}</Text>
              <Text style={[styles.priceValue, {color: item.color}]}>
                {item.value}
              </Text>
            </View>
          ))}
        </View>

        {/* Bar chart */}
        <Text style={styles.sectionLabel}>가격 비교</Text>
        {priceBarData.map((bar, i) => (
          <View key={i} style={styles.barRow}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>{bar.label}</Text>
              <Text style={styles.barValue}>{formatPrice(bar.value)}</Text>
            </View>
            <ProgressBar
              progress={maxPrice > 0 ? (bar.value / maxPrice) * 100 : 0}
              color={bar.color}
              height={6}
              delay={i * 150}
            />
          </View>
        ))}

        {/* AI price analysis detail */}
        {priceAnalysis && (
          <View style={styles.aiBox}>
            <Text style={styles.aiLabel}>
              {priceGradeConfig.emoji} AI 가격 분석
            </Text>
            {/* Price difference highlight */}
            {priceAnalysis.price_difference !== 0 && (
              <View style={[
                styles.priceDiffBox,
                {backgroundColor: priceAnalysis.price_difference < 0 ? colors.successLight : colors.dangerLight},
              ]}>
                <Text style={[
                  styles.priceDiffText,
                  {color: priceAnalysis.price_difference < 0 ? colors.successDarker : colors.dangerDark},
                ]}>
                  {priceAnalysis.price_difference < 0
                    ? `적정가 대비 ${formatPrice(Math.abs(priceAnalysis.price_difference))} 저렴 💰`
                    : `적정가 대비 ${formatPrice(priceAnalysis.price_difference)} 비쌈 ⚠️`}
                </Text>
              </View>
            )}
            {/* Savings from new */}
            {newPrice > 0 && listedPrice < newPrice && (
              <View style={styles.savingsRow}>
                <Text style={styles.savingsText}>
                  신품 대비 {Math.round((1 - listedPrice / newPrice) * 100)}% 절약 ({formatPrice(newPrice - listedPrice)} 차이)
                </Text>
              </View>
            )}
            {priceAnalysis.analysis_text && (
              <Text style={styles.aiText}>{priceAnalysis.analysis_text}</Text>
            )}
          </View>
        )}
      </Card>

      {/* Fitness detail */}
      {fitnessAnalysis && (
        <Card>
          <Text style={styles.sectionLabel}>
            {purposeIcon} 구매목적 분석 — {purposeLabel || fitnessAnalysis.purpose_label}
          </Text>

          {/* Score + grade row */}
          <View
            style={[
              styles.fitnessSummary,
              {backgroundColor: gradeColors[fitnessGrade].bg},
            ]}>
            <View
              style={[
                styles.fitnessScoreCircle,
                {backgroundColor: gradeColors[fitnessGrade].bar},
              ]}>
              <Text style={styles.fitnessScoreText}>
                {fitnessAnalysis.score}
              </Text>
            </View>
            <View style={styles.fitnessTitleWrap}>
              <Text style={styles.fitnessTitleText}>{fitnessAnalysis.title}</Text>
              <Text style={styles.fitnessGradeLabel}>
                {GRADE_CONFIG[fitnessGrade].emoji} {GRADE_CONFIG[fitnessGrade].label} ({fitnessAnalysis.score}/100)
              </Text>
            </View>
          </View>

          {/* Score bar */}
          <View style={styles.fitnessBarWrap}>
            <ProgressBar
              progress={fitnessAnalysis.score}
              color={gradeColors[fitnessGrade].bar}
              height={8}
              delay={0}
            />
          </View>

          {/* Analysis text */}
          {fitnessAnalysis.analysis_text && (
            <Text style={styles.fitnessAnalysisText}>
              {fitnessAnalysis.analysis_text}
            </Text>
          )}

          {/* Pros */}
          {fitnessAnalysis.pros && fitnessAnalysis.pros.length > 0 && (
            <View style={styles.prosSection}>
              <Text style={styles.prosHeader}>👍 장점</Text>
              {fitnessAnalysis.pros.map((pro, i) => (
                <View key={i} style={styles.proConItem}>
                  <Text style={styles.proIcon}>✅</Text>
                  <Text style={styles.proText}>{pro}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Cons */}
          {fitnessAnalysis.cons && fitnessAnalysis.cons.length > 0 && (
            <View style={styles.consSection}>
              <Text style={styles.consHeader}>👎 단점</Text>
              {fitnessAnalysis.cons.map((con, i) => (
                <View key={i} style={styles.proConItem}>
                  <Text style={styles.conIcon}>⚠️</Text>
                  <Text style={styles.conText}>{con}</Text>
                </View>
              ))}
            </View>
          )}
        </Card>
      )}

      {/* Reference links */}
      {priceReferences.length > 0 && (
        <Card>
          <Text style={styles.sectionLabel}>📎 가격 참고 소스</Text>
          {priceReferences.map((ref, i) => (
            <TouchableOpacity
              key={ref.id || i}
              style={styles.refItem}
              onPress={() => ref.url && Linking.openURL(ref.url)}
              activeOpacity={0.7}>
              <View style={styles.refLeft}>
                <Text style={styles.refIcon}>{ref.icon}</Text>
                <View style={styles.refInfo}>
                  <Text style={styles.refLabel} numberOfLines={1}>
                    {ref.label}
                  </Text>
                  {ref.url && (
                    <Text style={styles.refUrl} numberOfLines={1}>
                      {ref.url}
                    </Text>
                  )}
                </View>
              </View>
              <View style={styles.refRight}>
                <Text style={styles.refPrice}>{ref.price_text}</Text>
                <Text style={styles.refTag}>{ref.tag}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </Card>
      )}

      {/* Action buttons */}
      <View style={styles.actionRow}>
        <Button
          title="당근마켓에서 보기"
          icon="🥕"
          variant="daangn"
          onPress={onViewSource}
          style={styles.actionBtn}
        />
        <Button
          title="공유"
          variant="secondary"
          onPress={onShare}
          fullWidth={false}
          style={styles.shareBtn}
        />
      </View>

      <TouchableOpacity style={styles.resetBtn} onPress={onReset}>
        <Text style={styles.resetText}>← 처음으로 돌아가기</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
  },
  // Banner
  banner: {
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: colors.successGradientStart,
  },
  bannerEmoji: {
    fontSize: 36,
  },
  bannerName: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  gradeBadge: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 20,
  },
  gradeBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  // Price grid
  priceGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  priceBox: {
    flex: 1,
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    backgroundColor: colors.surfaceSecondary,
  },
  priceLabel: {
    fontSize: 9,
    color: colors.textMuted,
    marginBottom: 2,
  },
  priceValue: {
    fontSize: 12,
    fontWeight: '800',
  },
  // Bars
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 8,
  },
  barRow: {
    marginBottom: 8,
  },
  barLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  barLabel: {
    fontSize: 10,
    color: colors.textTertiary,
  },
  barValue: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  // AI box
  aiBox: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: colors.successLight,
    borderWidth: 1,
    borderColor: colors.successBorder + '40',
    marginTop: 12,
  },
  aiLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.successDarker,
    marginBottom: 4,
  },
  priceDiffBox: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 8,
  },
  priceDiffText: {
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  savingsRow: {
    marginBottom: 8,
  },
  savingsText: {
    fontSize: 11,
    color: colors.infoDark,
    fontWeight: '600',
  },
  aiText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  // Fitness summary
  fitnessSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 8,
  },
  fitnessScoreCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fitnessScoreText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#fff',
  },
  fitnessTitleWrap: {
    flex: 1,
  },
  fitnessTitleText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  fitnessGradeLabel: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  fitnessBarWrap: {
    marginTop: 10,
    marginBottom: 10,
  },
  fitnessAnalysisText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  prosSection: {
    backgroundColor: colors.successLight,
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  prosHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.successDarker,
    marginBottom: 6,
  },
  consSection: {
    backgroundColor: colors.dangerLight,
    borderRadius: 8,
    padding: 10,
  },
  consHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.dangerDark,
    marginBottom: 6,
  },
  proConItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 4,
  },
  proIcon: {
    fontSize: 10,
    marginTop: 1,
  },
  proText: {
    fontSize: 11,
    color: colors.successDarker,
    flex: 1,
    lineHeight: 17,
  },
  conIcon: {
    fontSize: 10,
    marginTop: 1,
  },
  conText: {
    fontSize: 11,
    color: colors.dangerDark,
    flex: 1,
    lineHeight: 17,
  },
  // References
  refItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 9,
    borderRadius: 8,
    backgroundColor: colors.surfaceSecondary,
    marginBottom: 4,
  },
  refLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  refIcon: {
    fontSize: 14,
  },
  refInfo: {
    flex: 1,
    minWidth: 0,
  },
  refLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  refUrl: {
    fontSize: 9,
    color: colors.textMuted,
  },
  refRight: {
    alignItems: 'flex-end',
    marginLeft: 6,
  },
  refPrice: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  refTag: {
    fontSize: 8,
    color: colors.textMuted,
  },
  // Actions
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
  },
  shareBtn: {
    paddingHorizontal: 14,
  },
  resetBtn: {
    marginTop: 8,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
  resetText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  // 가격 미표시
  noPriceBanner: {
    backgroundColor: colors.warningLight,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    alignItems: 'center' as const,
  },
  noPriceText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: colors.warningDark,
  },
  // 시세 출처 배지
  marketSourceBadge: {
    backgroundColor: colors.infoLight,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 10,
    alignSelf: 'flex-start' as const,
  },
  marketSourceText: {
    fontSize: 9,
    fontWeight: '700' as const,
    color: colors.infoDark,
  },
});
