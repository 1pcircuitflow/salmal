import {PLATFORM_URL_PATTERNS} from './constants';

export interface SharedContent {
  url: string;
  platform: string;
  text?: string;
}

// Extract URL from shared text
export function extractUrl(text: string): string | null {
  const urlRegex = /https?:\/\/[^\s)}\]"'<>]+/gi;
  const matches = text.match(urlRegex);
  return matches ? matches[0] : null;
}

// Detect platform from URL
export function detectPlatform(url: string): string {
  for (const [platform, pattern] of Object.entries(PLATFORM_URL_PATTERNS)) {
    if (pattern.test(url)) {
      return platform;
    }
  }
  return 'unknown';
}

// Parse shared intent data into structured content
export function parseSharedContent(sharedText: string): SharedContent | null {
  const url = extractUrl(sharedText);
  if (!url) return null;

  return {
    url,
    platform: detectPlatform(url),
    text: sharedText,
  };
}

// Validate that the URL is from a supported platform
export function isSupportedUrl(url: string): boolean {
  return detectPlatform(url) !== 'unknown';
}
