export type PlatformType = 'Spotify' | 'YouTube' | 'Apple Music';

export type VinylTheme = 'classic' | 'transparent' | 'retro';

export type AppView = 'home' | 'profile' | 'dashboard' | 'export';

export type ExportFormat = '9:16' | '1:1';

export type LegalKey = 'terms' | 'privacy' | 'refund' | 'contact';

export type ReactionKey = '🥹' | '🔥' | '💔' | '👀' | '🎧';

export interface SongReply {
  title: string;
  artist: string;
  platform: PlatformType;
  url: string;
  createdAt: string;
}

export interface Drop {
  id: string;
  number: number;
  creatorHandle: string;
  message: string;
  songTitle: string;
  artist: string;
  platform: PlatformType;
  duration: string;
  url: string;
  coverImage: string;
  coverCropScale?: boolean;
  coverGradient: string;
  createdAtLabel: string;
  createdAtTs: number;
  reactions: Record<ReactionKey, number>;
  userReacted: Partial<Record<ReactionKey, boolean>>;
  featured24h: boolean;
  pinned: boolean;
  hidden: boolean;
  reports: number;
  senderHint?: string;
  hintConsent: boolean;
  hintRevealed?: boolean;
  reply?: SongReply;
  chordMood: 'warm' | 'midnight' | 'rain' | 'nostalgia';
}

export interface CreatorProfile {
  handle: string;
  displayName: string;
  initial: string;
  moodNote: string;
  baseDropsCount: number;
  vinylTheme: VinylTheme;
  isPro: boolean;
  bio: string;
}

export interface SongDropState {
  creators: Record<string, CreatorProfile>;
  drops: Drop[];
  activeCreatorHandle: string;
}
