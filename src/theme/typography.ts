import {Platform, TextStyle} from 'react-native';

// Pretendard 폰트 패밀리
// Android: fontFamily로 파일명 (확장자 제외) 사용
// iOS: fontFamily로 PostScript 이름 사용
const fontFamily = 'Pretendard';

// Android에서는 fontWeight에 따라 적절한 폰트 파일을 선택하도록
// fontFamily를 매핑. RN은 Android에서 fontWeight 기반 자동 매핑을 지원함.
const fontWeightMap = {
  regular: Platform.select({android: 'Pretendard-Regular', ios: fontFamily}) || fontFamily,
  medium: Platform.select({android: 'Pretendard-Medium', ios: fontFamily}) || fontFamily,
  semibold: Platform.select({android: 'Pretendard-SemiBold', ios: fontFamily}) || fontFamily,
  bold: Platform.select({android: 'Pretendard-Bold', ios: fontFamily}) || fontFamily,
  extrabold: Platform.select({android: 'Pretendard-ExtraBold', ios: fontFamily}) || fontFamily,
};

export const typography = {
  // Headings
  h1: {
    fontFamily: fontWeightMap.extrabold,
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  } as TextStyle,

  h2: {
    fontFamily: fontWeightMap.extrabold,
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  } as TextStyle,

  h3: {
    fontFamily: fontWeightMap.extrabold,
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  } as TextStyle,

  h4: {
    fontFamily: fontWeightMap.bold,
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  } as TextStyle,

  // Body
  body: {
    fontFamily: fontWeightMap.regular,
    fontSize: 13,
    fontWeight: '400',
    color: '#374151',
    lineHeight: 20,
  } as TextStyle,

  bodySmall: {
    fontFamily: fontWeightMap.regular,
    fontSize: 12,
    fontWeight: '400',
    color: '#374151',
    lineHeight: 18,
  } as TextStyle,

  // Captions
  caption: {
    fontFamily: fontWeightMap.semibold,
    fontSize: 11,
    fontWeight: '600',
    color: '#9CA3AF',
  } as TextStyle,

  captionSmall: {
    fontFamily: fontWeightMap.semibold,
    fontSize: 10,
    fontWeight: '600',
    color: '#9CA3AF',
  } as TextStyle,

  captionTiny: {
    fontFamily: fontWeightMap.semibold,
    fontSize: 9,
    fontWeight: '600',
    color: '#9CA3AF',
  } as TextStyle,

  // Labels
  label: {
    fontFamily: fontWeightMap.bold,
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  } as TextStyle,

  labelSmall: {
    fontFamily: fontWeightMap.bold,
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
  } as TextStyle,

  // Monospace (터미널 스타일 UI)
  mono: {
    fontFamily: 'monospace',
    fontSize: 11,
    lineHeight: 20,
    color: '#E5E7EB',
  } as TextStyle,

  monoSmall: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#6B7280',
  } as TextStyle,

  // 버튼 텍스트
  button: {
    fontFamily: fontWeightMap.bold,
    fontSize: 13,
    fontWeight: '700',
  } as TextStyle,

  // 점수 텍스트
  score: {
    fontFamily: fontWeightMap.extrabold,
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
  } as TextStyle,

  scoreLarge: {
    fontFamily: fontWeightMap.extrabold,
    fontSize: 36,
    fontWeight: '900',
  } as TextStyle,
} as const;
