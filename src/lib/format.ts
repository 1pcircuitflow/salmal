// Korean won formatting
export function formatPrice(price: number): string {
  return price.toLocaleString('ko-KR') + '원';
}

// Shortened price (e.g., 1,290,000 → 129만원)
export function formatPriceShort(price: number): string {
  if (price >= 10000) {
    const man = Math.round(price / 10000);
    return man.toLocaleString('ko-KR') + '만원';
  }
  return formatPrice(price);
}

// Price difference with sign
export function formatPriceDiff(diff: number): string {
  if (diff > 0) {
    return '+' + formatPrice(diff);
  }
  if (diff < 0) {
    return '-' + formatPrice(Math.abs(diff));
  }
  return '0원';
}

// Relative time (e.g., "3분 전", "2시간 전", "1일 전")
export function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return '방금 전';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}분 전`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}시간 전`;
  if (diffSec < 2592000) return `${Math.floor(diffSec / 86400)}일 전`;
  if (diffSec < 31536000) return `${Math.floor(diffSec / 2592000)}개월 전`;
  return `${Math.floor(diffSec / 31536000)}년 전`;
}

// Format date as YYYY.MM.DD
export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

// Truncate text with ellipsis
export function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 1) + '…';
}
