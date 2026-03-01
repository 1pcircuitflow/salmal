// 네이버 쇼핑 검색 API 유틸리티
// API 키 없으면 null 반환 (graceful degradation)

interface NaverShoppingResult {
  lowestPrice: number;
  avgPrice: number;
  items: Array<{
    title: string;
    price: number;
    link: string;
  }>;
}

export async function searchNaverShopping(query: string): Promise<NaverShoppingResult | null> {
  const clientId = Deno.env.get('NAVER_CLIENT_ID');
  const clientSecret = Deno.env.get('NAVER_CLIENT_SECRET');

  if (!clientId || !clientSecret) {
    console.log('[naver-shopping] API 키 미설정, 스킵');
    return null;
  }

  const encodedQuery = encodeURIComponent(query);
  const url = `https://openapi.naver.com/v1/search/shop.json?query=${encodedQuery}&display=10&sort=asc`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(url, {
      headers: {
        'X-Naver-Client-Id': clientId,
        'X-Naver-Client-Secret': clientSecret,
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      console.warn(`[naver-shopping] API 오류: ${response.status}`);
      return null;
    }

    const data = await response.json();
    const items = (data.items || [])
      .filter((item: any) => item.lprice > 0)
      .map((item: any) => ({
        title: item.title.replace(/<\/?b>/g, ''),
        price: parseInt(item.lprice, 10),
        link: item.link,
      }));

    if (items.length === 0) return null;

    const prices = items.map((i: any) => i.price);
    const lowestPrice = Math.min(...prices);
    const avgPrice = Math.round(prices.reduce((a: number, b: number) => a + b, 0) / prices.length);

    return { lowestPrice, avgPrice, items: items.slice(0, 5) };
  } catch (e: any) {
    if (e.name === 'AbortError') {
      console.warn('[naver-shopping] 타임아웃');
    } else {
      console.warn('[naver-shopping] 조회 실패:', e?.message);
    }
    return null;
  } finally {
    clearTimeout(timer);
  }
}
