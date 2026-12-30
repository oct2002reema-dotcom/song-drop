import React from 'react';
import {
  Play,
  Pause,
  Share2,
  Flag,
  Reply,
  Pin,
  ExternalLink,
  ArrowLeft,
} from 'lucide-react';
import type { Drop, ReactionKey, VinylTheme } from '../types';
import { REACTION_EMOJIS } from '../data/seed';
import { AlbumVinyl } from './AlbumVinyl';
import { getPlatformShortLabel, formatNumber } from '../utils/song';

interface DropCardProps {
  drop: Drop;
  creatorDisplayName: string;
  vinylTheme?: VinylTheme;
  isPlaying: boolean;
  variant?: 'home' | 'profile';
  onTogglePlay: (drop: Drop) => void;
  onReact: (dropId: string, emoji: ReactionKey) => void;
  onReport?: (dropId: string) => void;
  onExport: (dropId: string) => void;
  onOpenCreator?: (handle: string) => void;
}

export const DropCard: React.FC<DropCardProps> = ({
  drop,
  creatorDisplayName,
  vinylTheme = 'classic',
  isPlaying,
  variant = 'profile',
  onTogglePlay,
  onReact,
  onReport,
  onExport,
  onOpenCreator,
}) => {
  if (drop.reports >= 3) {
    return (
      <article className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 text-center">
        <p className="text-sm text-on-surface-variant">
          تم إخفاء هذا الإهداء تلقائياً بعد ٣ بلاغات.
        </p>
      </article>
    );
  }

  return (
    <article className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 sm:p-6 flex flex-col gap-4 transition-colors duration-150 hover:border-white/20">
      {/* Header */}
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-on-surface-variant min-w-0">
          {drop.featured24h ? (
            <>
              <span className="text-on-surface font-medium whitespace-nowrap">مثبت ٢٤ ساعة</span>
              <span aria-hidden="true">·</span>
            </>
          ) : drop.pinned ? (
            <>
              <span className="inline-flex items-center gap-1 text-on-surface font-medium whitespace-nowrap">
                <Pin className="w-3 h-3" aria-hidden="true" />
                مثبت
              </span>
              <span aria-hidden="true">·</span>
            </>
          ) : null}

          {variant === 'home' && onOpenCreator ? (
            <button
              type="button"
              onClick={() => onOpenCreator(drop.creatorHandle)}
              className="font-editorial text-sm text-on-surface hover:underline whitespace-nowrap shrink-0"
              dir="ltr"
            >
              @{drop.creatorHandle}
            </button>
          ) : (
            <span className="tabular-nums whitespace-nowrap">{drop.createdAtLabel}</span>
          )}

          {variant === 'home' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums whitespace-nowrap">{drop.createdAtLabel}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onExport(drop.id)}
            aria-label="مشاركة وتصدير القصة"
            title="تصدير القصة"
            className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
          </button>
          {variant === 'profile' && onReport && (
            <button
              type="button"
              onClick={() => onReport(drop.id)}
              aria-label="إبلاغ عن المحتوى"
              title="إبلاغ عن المحتوى"
              className={`w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center transition-colors cursor-pointer ${
                drop.reports > 0
                  ? 'text-error border-error/40'
                  : 'text-on-surface-variant hover:text-error hover:bg-white/10'
              }`}
            >
              <Flag className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {/* Message Body */}
      <p className="text-[16px] leading-relaxed text-on-surface text-pretty">
        &ldquo;{drop.message}&rdquo;
      </p>

      {/* Embedded Player + Spinning Vinyl */}
      <div
        className={`flex items-center gap-3 p-3 rounded-2xl border transition-colors ${
          isPlaying
            ? 'bg-surface-container-high border-tertiary/40'
            : 'bg-surface-container border-white/10'
        }`}
      >
        <AlbumVinyl
          coverImage={drop.coverImage}
          coverGradient={drop.coverGradient}
          coverCropScale={drop.coverCropScale}
          label={`${drop.songTitle} — ${drop.artist}`}
          theme={vinylTheme}
          isPlaying={isPlaying}
          size="md"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <p className="text-[15px] font-medium text-on-surface truncate">
              {drop.songTitle} — {drop.artist}
            </p>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="font-editorial text-[13px] text-on-surface-variant tabular-nums" dir="ltr">
              {getPlatformShortLabel(drop.platform)} \\ {drop.duration}
            </span>
            <a
              href={drop.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-on-surface-variant hover:text-on-surface transition-colors whitespace-nowrap"
              title={`فتح في ${drop.platform}`}
            >
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
              <span className="sr-only">فتح الرابط</span>
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onTogglePlay(drop)}
          aria-label={isPlaying ? 'إيقاف المعاينة' : 'تشغيل المعاينة'}
          className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 fill-current translate-x-[1px]" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Optional Song Reply Paired Card */}
      {drop.reply && (
        <div className="bg-surface-container-low border border-white/10 rounded-2xl p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Reply className="w-4 h-4 text-tertiary shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs text-on-surface-variant">رد {creatorDisplayName.split(' ')[0]} بأغنية:</p>
              <p className="text-sm font-medium text-on-surface truncate">
                {drop.reply.title} — {drop.reply.artist}
              </p>
            </div>
          </div>
          <a
            href={drop.reply.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-editorial text-[13px] text-on-surface-variant hover:text-on-surface shrink-0 whitespace-nowrap"
            dir="ltr"
          >
            {getPlatformShortLabel(drop.reply.platform)}
          </a>
        </div>
      )}

      {/* Footer Reactions / Home Action */}
      <footer className="flex items-center justify-between gap-2 pt-3 border-t border-white/10 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(variant === 'home' ? (['🥹', '🎧'] as const) : REACTION_EMOJIS).map((emoji) => {
            const reacted = Boolean(drop.userReacted[emoji]);
            return (
              <button
                key={emoji}
                type="button"
                onClick={() => onReact(drop.id, emoji)}
                className={`px-2.5 py-1.5 min-h-[34px] rounded-full text-xs tabular-nums transition-colors cursor-pointer flex items-center gap-1 border whitespace-nowrap ${
                  reacted
                    ? 'bg-white/15 border-tertiary text-on-surface'
                    : 'bg-white/5 border-white/10 text-on-surface-variant hover:bg-white/10 hover:text-on-surface'
                }`}
              >
                <span aria-hidden="true">{emoji}</span>
                <span>{formatNumber(drop.reactions[emoji])}</span>
              </button>
            );
          })}
        </div>

        {variant === 'home' && onOpenCreator && (
          <button
            type="button"
            onClick={() => onOpenCreator(drop.creatorHandle)}
            className="inline-flex items-center gap-1 text-xs text-on-surface-variant hover:text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>أهدِ {creatorDisplayName.split(' ')[0]} أغنية</span>
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </footer>
    </article>
  );
};
