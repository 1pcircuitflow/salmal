// 다나와 검색 HTML 크롤링 유틸리티
// API 키 불필요, HTML에서 가격 정보 추출
// 실패 시 null 반환 (graceful degradation)

interface DanawaResult {
  lowestPrice: number;
  priceRange: { min: number; max: number } | null;
  productName: string;
}

export async function searchDanawa(query: string): Promise<DanawaResult | null> {
  const encodedQuery = encodeURIComponent(query);
  const url = `https://search.danawa.com/dsearch.php?query=${encodedQuery}&tab=goods`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'ko-KR,ko;q=0.9',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      console.warn(`[danawa] HTTP 오류: ${response.status}`);
      return null;
    }

    const html = await response.text();

    // 가격 추출 패턴들
    const prices: number[] = [];

    // 패턴 1: "최저 N원" 또는 "최저가 N원"
    const lowestPriceMatch = html.match(/최저[가]?\s*(\d{1,3}(,\d{3})+)\s*원/);

    // 패턴 2: class="price_sect" 내부 가격
    const priceSectMatches = html.matchAll(/class="price_sect"[^>]*>[\s\S]*?(\d{1,3}(,\d{3})+)\s*<span[^>]*>원/gi);
    for (const match of priceSectMatches) {
      const p = parseInt(match[1].replace(/,/g, ''), 10);
      if (!isNaN(p) && p > 0) prices.push(p);
    }

    // 패턴 3: data-price 속성
    const dataPriceMatches = html.matchAll(/data-price="(\d+)"/g);
    for (const match of dataPriceMatches) {
      const p = parseInt(match[1], 10);
      if (!isNaN(p) && p > 0) prices.push(p);
    }

    // 패턴 4: class="price" 내부 숫자
    const priceClassMatches = html.matchAll(/class="price"[^>]*>\s*(\d{1,3}(,\d{3})+)/g);
    for (const match of priceClassMatches) {
      const p = parseInt(match[1].replace(/,/g, ''), 10);
      if (!isNaN(p) && p > 0) prices.push(p);
    }

    // 최저가 추출
    let lowestPrice = 0;
    if (lowestPriceMatch) {
      lowestPrice = parseInt(lowestPriceMatch[1].replace(/,/g, ''), 10);
    }

    if (prices.length > 0) {
      const minFromPrices = Math.min(...prices);
      if (lowestPrice === 0 || minFromPrices < lowestPrice) {
        lowestPrice = minFromPrices;
      }
    }

    if (lowestPrice === 0) return null;

    // 제품명 추출
    const nameMatch = html.match(/class="prod_name"[^>]*>\s*<a[^>]*>([^<]+)/);
    const productName = nameMatch ? nameMatch[1].trim() : query;

    // 가격 범위
    let priceRange: { min: number; max: number } | null = null;
    if (prices.length >= 2) {
      priceRange = {
        min: Math.min(...prices),
        max: Math.max(...prices),
      };
    }

    return { lowestPrice, priceRange, productName };
  } catch (e: any) {
    if (e.name === 'AbortError') {
      console.warn('[danawa] 타임아웃');
    } else {
      console.warn('[danawa] 크롤링 실패:', e?.message);
    }
    return null;
  } finally {
    clearTimeout(timer);
  }
}
