import React, { useState, useEffect } from 'react';
import {
  Lock,
  Eye,
  EyeOff,
  Pin,
  Reply,
  Copy,
  Check,
  Share2,
  RotateCcw,
} from 'lucide-react';
import type { CreatorProfile, Drop, VinylTheme } from '../types';
import { copyToClipboard, formatNumber } from '../utils/song';

interface DashboardViewProps {
  creator: CreatorProfile;
  drops: Drop[];
  onUpdateMood: (mood: string) => void;
  onSelectTheme: (theme: VinylTheme) => void;
  onOpenProModal: () => void;
  onRevealHint: (dropId: string) => void;
  onTogglePin: (dropId: string) => void;
  onToggleHide: (dropId: string) => void;
  onResetReports: (dropId: string) => void;
  onOpenReplyModal: (drop: Drop) => void;
  onExportDrop: (dropId: string) => void;
  onNotify: (msg: string) => void;
}

const VINYL_OPTIONS: { id: VinylTheme; label: string; pro: boolean }[] = [
  { id: 'classic', label: 'كلاسيك', pro: false },
  { id: 'transparent', label: 'شفاف', pro: true },
  { id: 'retro', label: 'ريترو', pro: true },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  creator,
  drops,
  onUpdateMood,
  onSelectTheme,
  onOpenProModal,
  onRevealHint,
  onTogglePin,
  onToggleHide,
  onResetReports,
  onOpenReplyModal,
  onExportDrop,
  onNotify,
}) => {
  const [moodDraft, setMoodDraft] = useState(creator.moodNote);
  const [moodSaved, setMoodSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMoodDraft(creator.moodNote);
  }, [creator.moodNote, creator.handle]);

  const handleCopy = async () => {
    await copyToClipboard(`https://songdrop.app/${creator.handle}`);
    setCopied(true);
    onNotify('تم نسخ رابط البايو');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSaveMood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!moodDraft.trim()) return;
    onUpdateMood(moodDraft.trim());
    setMoodSaved(true);
    window.setTimeout(() => setMoodSaved(false), 2200);
  };

  const totalReactions = drops.reduce(
    (sum, d) =>
      sum +
      Object.values(d.reactions).reduce((acc, val) => acc + val, 0),
    0
  );
  const visibleCount = drops.filter((d) => !d.hidden && d.reports < 3).length;

  return (
    <div className="max-w-6xl mx-auto px-5 lg:px-10 py-8 lg:py-12 pb-16 flex flex-col gap-8">
      {/* Header Row */}
      <section className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-on-surface">لوحة التحكم</h1>
          <p className="text-sm text-on-surface-variant mt-1">
            إدارة رابطك ومزاجك والإهداءات الواردة لحساب{' '}
            <span className="font-editorial text-on-surface" dir="ltr">
              @{creator.handle}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenProModal}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
            creator.isPro
              ? 'bg-primary text-on-primary border-primary hover:opacity-90'
              : 'bg-white/5 border-white/15 text-on-surface hover:bg-white/10'
          }`}
        >
          {creator.isPro ? 'SongDrop+ ✓' : 'الباقة المجانية — ترقية'}
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Right Column (RTL Start): Settings & Stats */}
        <aside className="lg:col-span-5 flex flex-col gap-5 lg:sticky lg:top-24">
          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-1">
              <span className="text-xs text-on-surface-variant">الواردة</span>
              <span className="text-2xl font-semibold text-on-surface tabular-nums">
                {formatNumber(drops.length)}
              </span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-1">
              <span className="text-xs text-on-surface-variant">الظاهرة</span>
              <span className="text-2xl font-semibold text-on-surface tabular-nums">
                {formatNumber(visibleCount)}
              </span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-1">
              <span className="text-xs text-on-surface-variant">التفاعلات</span>
              <span className="text-2xl font-semibold text-on-surface tabular-nums">
                {formatNumber(totalReactions)}
              </span>
            </div>
          </div>

          {/* Link, Mood, Vinyl Theme Card */}
          <section className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 flex flex-col gap-5">
            {/* Personal Link Copy */}
            <div className="flex flex-col gap-2">
              <span className="text-xs text-on-surface-variant">رابطك الشخصي للبايو</span>
              <div className="flex items-center justify-between gap-2 p-2.5 pr-3.5 rounded-2xl bg-surface-container border border-white/10">
                <span className="font-editorial text-sm text-on-surface truncate" dir="ltr">
                  songdrop.app/{creator.handle}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary text-on-primary text-xs font-medium shrink-0 hover:opacity-90 cursor-pointer whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>نسخ الرابط</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Mood Note Form */}
            <form onSubmit={handleSaveMood} className="flex flex-col gap-2">
              <label htmlFor="moodNoteInput" className="text-xs text-on-surface-variant">
                مزاجك الحالي (Mood Note)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="moodNoteInput"
                  type="text"
                  value={moodDraft}
                  onChange={(e) => setMoodDraft(e.target.value)}
                  className="flex-1 min-w-0 bg-surface-container border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-tertiary"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-surface-container-high border border-white/10 text-xs font-medium text-on-surface hover:bg-white/10 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  حفظ
                </button>
              </div>
              {moodSaved && (
                <span className="text-xs text-tertiary">
                  تم تحديث المزاج في صفحتك العامة.
                </span>
              )}
            </form>

            {/* Exclusive Vinyl Themes */}
            <div className="flex flex-col gap-2.5 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-xs text-on-surface-variant">ثيم أسطوانة الفينيل</span>
                <span className="font-editorial text-[13px] text-on-surface-variant" dir="ltr">
                  SongDrop+
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {VINYL_OPTIONS.map((opt) => {
                  const isActive = creator.vinylTheme === opt.id;
                  const locked = opt.pro && !creator.isPro;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (locked) {
                          onOpenProModal();
                          return;
                        }
                        onSelectTheme(opt.id);
                      }}
                      className={`py-2.5 rounded-xl border text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                        isActive
                          ? 'bg-white/12 border-tertiary text-on-surface'
                          : 'bg-white/5 border-white/10 text-on-surface-variant hover:text-on-surface hover:bg-white/10'
                      }`}
                    >
                      {locked && <Lock className="w-3 h-3" aria-hidden="true" />}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </aside>

        {/* Left Column: Inbox Received Drops */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between border-y border-white/10 py-2.5">
            <span className="text-xs font-medium text-on-surface">الإهداءات الواردة</span>
            <span className="font-editorial text-[13px] text-on-surface-variant tabular-nums" dir="ltr">
              INBOX \\ {String(drops.length).padStart(2, '0')}
            </span>
          </div>

          {drops.map((drop) => {
            const isHidden = drop.hidden;
            const isFlagged = drop.reports >= 3;
            const canShowHint = drop.hintConsent && drop.senderHint;
            const hintVisible = creator.isPro && drop.hintRevealed;

            return (
              <article
                key={drop.id}
                className={`bg-white/5 backdrop-blur-2xl border rounded-3xl p-5 sm:p-6 flex flex-col gap-4 transition-opacity ${
                  isHidden || isFlagged
                    ? 'border-white/5 opacity-70'
                    : 'border-white/10'
                }`}
              >
                <header className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[15px] font-medium text-on-surface truncate">
                      {drop.songTitle} — {drop.artist}
                    </span>
                    {drop.pinned && (
                      <span className="text-[11px] text-tertiary whitespace-nowrap">
                        · مثبت
                      </span>
                    )}
                    {isHidden && (
                      <span className="text-[11px] text-on-surface-variant whitespace-nowrap">
                        · مخفي
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-on-surface-variant tabular-nums shrink-0 whitespace-nowrap">
                    {drop.createdAtLabel}
                  </span>
                </header>

                <p className="text-sm leading-relaxed text-on-surface text-pretty">
                  &ldquo;{drop.message}&rdquo;
                </p>

                {drop.reply && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-white/10 flex items-center gap-2 text-xs text-on-surface-variant">
                    <Reply className="w-3.5 h-3.5 text-tertiary shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      ردّك: <span className="text-on-surface">{drop.reply.title} — {drop.reply.artist}</span>
                    </span>
                  </div>
                )}

                {isFlagged && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-error/10 border border-error/25 flex items-center justify-between gap-2 text-xs">
                    <span className="text-error">أُخفي تلقائياً بعد ٣ بلاغات</span>
                    <button
                      type="button"
                      onClick={() => onResetReports(drop.id)}
                      className="inline-flex items-center gap-1 text-on-surface hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>استعادة</span>
                    </button>
                  </div>
                )}

                {/* Consented Sender Hint */}
                {canShowHint && (
                  <div className="p-3 rounded-xl bg-surface-container border border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Eye className="w-4 h-4 text-on-surface-variant shrink-0" aria-hidden="true" />
                      <span className="text-xs text-on-surface-variant shrink-0">
                        تلميح المرسل:
                      </span>
                      <span
                        className={`text-xs text-on-surface truncate transition-all ${
                          hintVisible ? '' : 'blur-sm select-none'
                        }`}
                      >
                        {drop.senderHint}
                      </span>
                    </div>
                    {!hintVisible && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!creator.isPro) {
                            onOpenProModal();
                            return;
                          }
                          onRevealHint(drop.id);
                        }}
                        className="text-xs text-tertiary hover:underline shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        كشف
                      </button>
                    )}
                  </div>
                )}

                {/* Actions */}
                <footer className="flex items-center justify-between gap-2 pt-3 border-t border-white/10 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onOpenReplyModal(drop)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-on-surface hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Reply className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{drop.reply ? 'تعديل الرد' : 'رد بأغنية'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!creator.isPro) {
                          onOpenProModal();
                          return;
                        }
                        onTogglePin(drop.id);
                      }}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-xs transition-colors cursor-pointer whitespace-nowrap ${
                        drop.pinned
                          ? 'bg-white/12 border-tertiary text-on-surface'
                          : 'bg-white/5 border-white/10 text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {!creator.isPro && <Lock className="w-3 h-3" aria-hidden="true" />}
                      <Pin className="w-3 h-3" aria-hidden="true" />
                      <span>{drop.pinned ? 'إلغاء التثبيت' : 'تثبيت'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onExportDrop(drop.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Share2 className="w-3 h-3" aria-hidden="true" />
                      <span>تصدير</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!creator.isPro) {
                        onOpenProModal();
                        return;
                      }
                      onToggleHide(drop.id);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {!creator.isPro ? (
                      <Lock className="w-3 h-3" aria-hidden="true" />
                    ) : isHidden ? (
                      <Eye className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-3 h-3" aria-hidden="true" />
                    )}
                    <span>{isHidden ? 'إظهار في صفحتي' : 'إخفاء من صفحتي'}</span>
                  </button>
                </footer>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
};
