// 공통 검증 유틸리티
// score/grade 불일치 방지, 가격 검증 등

export type Grade = 'great' | 'ok' | 'bad';

// score 기반 grade 재계산 (AI가 반환한 grade는 무시)
export function validateFitnessGrade(score: number): Grade {
  const clamped = clampScore(score);
  if (clamped >= 80) return 'great';
  if (clamped >= 50) return 'ok';
  return 'bad';
}

// 가격 비율 기반 grade 재계산
// listedPrice가 fairPrice보다 5% 이상 저렴 → great
// listedPrice가 fairPrice의 ±10% 이내 → ok
// listedPrice가 fairPrice보다 10% 이상 비쌈 → bad
export function validatePriceGrade(listedPrice: number, fairPrice: number): Grade {
  if (fairPrice <= 0 || listedPrice <= 0) return 'ok';
  const ratio = listedPrice / fairPrice;
  if (ratio <= 0.95) return 'great';  // 5%+ 저렴
  if (ratio <= 1.10) return 'ok';     // ±10% 이내
  return 'bad';                        // 10%+ 비쌈
}

// 0-100 범위 클램핑
export function clampScore(score: number): number {
  if (typeof score !== 'number' || isNaN(score)) return 50;
  return Math.max(0, Math.min(100, Math.round(score)));
}

// 모델명 기본 검증
// - 빈 문자열/너무 짧은 문자열 제거
// - "알 수 없음" 등 의미 없는 문자열 제거
export function validateModelName(name: string, brand?: string | null): boolean {
  if (!name || name.length < 3) return false;

  const invalidPatterns = [
    /^알\s*수\s*없/,
    /^unknown/i,
    /^N\/A$/i,
    /^없음$/,
    /^미상$/,
    /^모름$/,
  ];

  for (const pattern of invalidPatterns) {
    if (pattern.test(name.trim())) return false;
  }

  // 숫자나 영문이 최소 1개 포함 (실제 모델명은 숫자/영문 포함)
  if (!/[a-zA-Z0-9]/.test(name)) return false;

  return true;
}

// specs 배열에서 key 또는 value가 패턴에 매칭되는 항목 찾기
export function findSpec(specs: any[], pattern: RegExp) {
  return specs.find(s => pattern.test(s.key) || pattern.test(s.value));
}
