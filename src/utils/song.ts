import type { PlatformType } from '../types';
import { BLOCKED_WORDS } from '../data/seed';

export function detectPlatform(rawUrl: string): PlatformType | null {
  const url = rawUrl.toLowerCase();
  if (url.includes('spotify.com')) return 'Spotify';
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'YouTube';
  if (url.includes('music.apple.com')) return 'Apple Music';
  return null;
}

export function getPlatformShortLabel(platform: PlatformType): string {
  if (platform === 'Apple Music') return 'Apple';
  return platform;
}

export function getPlatformMessage(platform: PlatformType): string {
  return `تم التعرف على رابط ${platform} — جاهز للتضمين`;
}

export function containsBlockedWord(text: string): boolean {
  const normalized = text.toLowerCase().trim();
  return BLOCKED_WORDS.some((word) => normalized.includes(word));
}

export function sanitizeHandle(input: string): string {
  return input
    .trim()
    .replace(/^@+/, '')
    .replace(/\s+/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .toLowerCase();
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function extractSpotifyEmbedUrl(rawUrl: string): string | null {
  const match = rawUrl.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist)\/([a-zA-Z0-9]+)/);
  if (!match) return null;
  return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
}

export function extractYouTubeEmbedUrl(rawUrl: string): string | null {
  const shortMatch = rawUrl.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;
  const longMatch = rawUrl.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (longMatch) return `https://www.youtube.com/embed/${longMatch[1]}`;
  return null;
}

export function formatNumber(n: number): string {
  return n.toLocaleString('en-US');
}
