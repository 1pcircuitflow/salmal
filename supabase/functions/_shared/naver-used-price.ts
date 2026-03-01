// 네이버 카페/블로그에서 중고 매물 검색 + 가격 추출
// API 키 없으면 빈 결과 반환

export interface UsedListingResult {
  medianPrice: number | null;
  prices: number[];
  listings: Array<{
    title: string;
    price: number;
    source: 'cafe' | 'blog';
  }>;
  searchQuery: string;
}

// 한국어 가격 추출 ("95만원", "1,000,000원", "95만5천원" 등)
function extractPricesFromText(text: string): number[] {
  const prices: number[] = [];
  const clean = text.replace(/<\/?b>/g, '');

  // "95만원", "95만", "100만원", "95만 5천원", "95만5천"
  const manPattern = /(\d{1,4})\s*만\s*(?:(\d{1,2})\s*천)?\s*원?/g;
  let m;
  while ((m = manPattern.exec(clean)) !== null) {
    const man = parseInt(m[1], 10);
    const cheon = m[2] ? parseInt(m[2], 10) : 0;
    const price = man * 10000 + cheon * 1000;
    if (price >= 50000 && price <= 50000000) prices.push(price);
  }

  // "1,000,000원", "1000000원", "950,000원"
  const fullPattern = /(\d{1,3}(?:,\d{3})+)\s*원/g;
  while ((m = fullPattern.exec(clean)) !== null) {
    const price = parseInt(m[1].replace(/,/g, ''), 10);
    if (price >= 50000 && price <= 50000000) prices.push(price);
  }

  return prices;
}

// 이상치 제거 + 중고 가격만 필터
function filterUsedPrices(prices: number[], newLowestPrice?: number): number[] {
  if (prices.length === 0) return [];

  let filtered = [...new Set(prices)]; // 중복 제거

  if (newLowestPrice && newLowestPrice > 0) {
    // 신품가의 95% 이상 → 신품 매물이므로 제외
    filtered = filtered.filter(p => p < newLowestPrice * 0.95);
    // 신품가의 20% 미만 → 부품/고장품이므로 제외
    filtered = filtered.filter(p => p > newLowestPrice * 0.2);
  }

  return filtered.sort((a, b) => a - b);
}

function median(numbers: number[]): number {
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export async function searchUsedListings(
  productName: string,
  newLowestPrice?: number,
): Promise<UsedListingResult> {
  const clientId = Deno.env.get('NAVER_CLIENT_ID');
  const clientSecret = Deno.env.get('NAVER_CLIENT_SECRET');
  const emptyResult: UsedListingResult = { medianPrice: null, prices: [], listings: [], searchQuery: '' };

  if (!clientId || !clientSecret) {
    console.log('[naver-used-price] API 키 미설정, 스킵');
    return emptyResult;
  }

  // "Zenbook A14 중고 판매" 형태로 검색
  const searchQuery = `${productName} 중고 판매`;
  const encodedQuery = encodeURIComponent(searchQuery);
  const headers = {
    'X-Naver-Client-Id': clientId,
    'X-Naver-Client-Secret': clientSecret,
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  try {
    // 카페 + 블로그 병렬 검색 (각 20개)
    const [cafeRes, blogRes] = await Promise.all([
      fetch(
        `https://openapi.naver.com/v1/search/cafearticle.json?query=${encodedQuery}&display=20&sort=date`,
        { headers, signal: controller.signal },
      ).catch(() => null),
      fetch(
        `https://openapi.naver.com/v1/search/blog.json?query=${encodedQuery}&display=20&sort=date`,
        { headers, signal: controller.signal },
      ).catch(() => null),
    ]);

    const listings: UsedListingResult['listings'] = [];

    // 카페 결과 파싱
    if (cafeRes?.ok) {
      const data = await cafeRes.json();
      for (const item of (data.items || [])) {
        const text = `${item.title} ${item.description}`;
        const prices = extractPricesFromText(text);
        if (prices.length > 0) {
          listings.push({
            title: item.title.replace(/<\/?b>/g, ''),
            price: prices[0],
            source: 'cafe',
          });
        }
      }
    }

    // 블로그 결과 파싱
    if (blogRes?.ok) {
      const data = await blogRes.json();
      for (const item of (data.items || [])) {
        const text = `${item.title} ${item.description}`;
        const prices = extractPricesFromText(text);
        if (prices.length > 0) {
          listings.push({
            title: item.title.replace(/<\/?b>/g, ''),
            price: prices[0],
            source: 'blog',
          });
        }
      }
    }

    // 중고 가격만 필터링
    const allPrices = listings.map(l => l.price);
    const filteredPrices = filterUsedPrices(allPrices, newLowestPrice);
    const filteredListings = listings.filter(l => filteredPrices.includes(l.price));

    // 최소 2개 이상이어야 중앙값 의미 있음
    const medianPrice = filteredPrices.length >= 2 ? median(filteredPrices) : null;

    console.log(`[naver-used-price] 검색: "${searchQuery}" → 전체 ${allPrices.length}건, 필터 후 ${filteredPrices.length}건, 중앙값: ${medianPrice}`);

    return {
      medianPrice,
      prices: filteredPrices,
      listings: filteredListings.slice(0, 10),
      searchQuery,
    };
  } catch (e: any) {
    console.warn('[naver-used-price] 조회 실패:', e?.message);
    return { ...emptyResult, searchQuery };
  } finally {
    clearTimeout(timer);
  }
}
