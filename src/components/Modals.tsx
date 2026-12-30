import React, { useState, useEffect } from 'react';
import {
  X,
  Disc3,
  Dices,
  Check,
  Music2,
  ShieldCheck,
  CreditCard,
} from 'lucide-react';
import type { CreatorProfile, Drop, LegalKey, PlatformType } from '../types';
import { LEGAL_CONTENT, PROMPT_SUGGESTIONS } from '../data/seed';
import {
  containsBlockedWord,
  detectPlatform,
  getPlatformMessage,
} from '../utils/song';

/* ==================== Toast Banner ==================== */
export const ToastBanner: React.FC<{ message: string | null }> = ({ message }) => {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 left-1/2 -translate-x-1/2 z-50 toast-enter max-w-[90vw]"
    >
      <div className="px-5 py-2.5 rounded-full bg-surface-container-high border border-white/20 text-on-surface text-sm shadow-2xl flex items-center gap-2 whitespace-nowrap">
        <Check className="w-4 h-4 text-tertiary shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
    </div>
  );
};

/* ==================== Modal Shell ==================== */
const ModalOverlay: React.FC<{
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ open, onClose, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-enter w-full max-w-md bg-surface-container border border-white/15 rounded-3xl p-6 text-on-surface shadow-2xl max-h-[90vh] overflow-y-auto">
        {children}
      </div>
    </div>
  );
};

/* ==================== Legal Modal ==================== */
export const LegalModal: React.FC<{
  legalKey: LegalKey | null;
  onClose: () => void;
}> = ({ legalKey, onClose }) => {
  const item = legalKey ? LEGAL_CONTENT[legalKey] : null;
  return (
    <ModalOverlay open={Boolean(legalKey)} onClose={onClose}>
      {item && (
        <>
          <header className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-lg font-semibold text-on-surface">{item.title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-on-surface hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </header>
          <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
            {item.body}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-full bg-primary text-on-primary text-sm font-medium hover:opacity-90 cursor-pointer"
          >
            حسناً
          </button>
        </>
      )}
    </ModalOverlay>
  );
};

/* ==================== Send Drop Modal ==================== */
export interface NewDropPayload {
  creatorHandle: string;
  url: string;
  platform: PlatformType;
  songTitle: string;
  artist: string;
  message: string;
  senderHint?: string;
  hintConsent: boolean;
  featured24h: boolean;
}

export const SendDropModal: React.FC<{
  open: boolean;
  creator: CreatorProfile;
  allCreators: CreatorProfile[];
  onClose: () => void;
  onSubmit: (payload: NewDropPayload) => void;
}> = ({ open, creator, allCreators, onClose, onSubmit }) => {
  const [targetHandle, setTargetHandle] = useState(creator.handle);
  const [url, setUrl] = useState('');
  const [songTitle, setSongTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [message, setMessage] = useState('');
  const [senderHint, setSenderHint] = useState('');
  const [hintConsent, setHintConsent] = useState(false);
  const [featured24h, setFeatured24h] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [checkoutStep, setCheckoutStep] = useState(false);

  useEffect(() => {
    if (open) {
      setTargetHandle(creator.handle);
      setError(null);
      setCheckoutStep(false);
    }
  }, [open, creator.handle]);

  const detected = detectPlatform(url);
  const selectedCreator =
    allCreators.find((c) => c.handle === targetHandle) || creator;

  const rollPrompt = () => {
    const text = `${PROMPT_SUGGESTIONS[promptIndex % PROMPT_SUGGESTIONS.length]}: `;
    setMessage(text);
    setPromptIndex((prev) => prev + 1);
    setError(null);
  };

  const finalizeSubmit = () => {
    const platform: PlatformType = detected || 'Spotify';
    onSubmit({
      creatorHandle: selectedCreator.handle,
      url: url.trim(),
      platform,
      songTitle: songTitle.trim() || 'إهداء خاص',
      artist: artist.trim() || platform,
      message: message.trim(),
      senderHint: hintConsent && senderHint.trim() ? senderHint.trim() : undefined,
      hintConsent,
      featured24h,
    });
    // Reset form
    setUrl('');
    setSongTitle('');
    setArtist('');
    setMessage('');
    setSenderHint('');
    setHintConsent(false);
    setFeatured24h(false);
    setCheckoutStep(false);
    setError(null);
    onClose();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('فضلاً أضف رابط الأغنية.');
      return;
    }
    if (!message.trim()) {
      setError('فضلاً اكتب رسالة قصيرة مع الأغنية.');
      return;
    }
    if (containsBlockedWord(message) || containsBlockedWord(senderHint)) {
      setError('فضلاً استخدم كلمات لطيفة تناسب الجميع.');
      return;
    }
    setError(null);
    if (featured24h && !checkoutStep) {
      setCheckoutStep(true);
      return;
    }
    finalizeSubmit();
  };

  return (
    <ModalOverlay open={open} onClose={onClose}>
      <header className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h2 className="text-lg font-semibold text-on-surface">
            أهدِ {selectedCreator.displayName.split(' ')[0]} أغنية
          </h2>
          <p className="text-sm text-on-surface-variant mt-0.5">
            بدون تسجيل دخول — يظهر إهداؤك على صفحته فوراً.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-on-surface hover:bg-white/10 shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </header>

      {checkoutStep ? (
        <div className="flex flex-col gap-4">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-on-surface-variant">تثبيت الإهداء لمدة ٢٤ ساعة</span>
              <span className="text-sm font-semibold text-on-surface tabular-nums">9.00 ر.س</span>
            </div>
            <p className="text-xs text-on-surface-variant">
              سيظهر إهداؤك في أعلى صفحة @{selectedCreator.handle} وقسم أبرز الإهداءات في الرئيسية.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={finalizeSubmit}
              className="py-3 rounded-full bg-primary text-on-primary text-sm font-medium hover:opacity-90 cursor-pointer"
            >
              Apple Pay
            </button>
            <button
              type="button"
              onClick={finalizeSubmit}
              className="py-3 rounded-full bg-white/10 border border-white/15 text-on-surface text-sm font-medium hover:bg-white/15 cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <CreditCard className="w-4 h-4" aria-hidden="true" />
              <span>بطاقة مدى</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-xs text-on-surface-variant pt-1">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>بوابة دفع تجريبية (Moyasar)</span>
            </span>
            <button
              type="button"
              onClick={() => setCheckoutStep(false)}
              className="hover:text-on-surface underline cursor-pointer"
            >
              تعديل
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
          {/* Recipient Selector */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs text-on-surface-variant shrink-0">إلى:</span>
            {allCreators.map((c) => (
              <button
                key={c.handle}
                type="button"
                onClick={() => setTargetHandle(c.handle)}
                dir="ltr"
                className={`px-3 py-1 rounded-full font-editorial text-[13px] border transition-colors shrink-0 cursor-pointer ${
                  targetHandle === c.handle
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-white/5 border-white/10 text-on-surface-variant hover:text-on-surface'
                }`}
              >
                @{c.handle}
              </button>
            ))}
          </div>

          {/* Song URL */}
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-on-surface">
              رابط الأغنية (Spotify / YouTube / Apple Music)
            </span>
            <input
              type="url"
              dir="ltr"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://open.spotify.com/track/..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-tertiary"
            />
          </label>

          {/* Live Embed Preview */}
          {detected && (
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2.5">
              <Disc3 className="w-4 h-4 text-tertiary shrink-0" aria-hidden="true" />
              <span className="text-xs text-on-surface">{getPlatformMessage(detected)}</span>
            </div>
          )}

          {/* Optional Track Title & Artist */}
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={songTitle}
              onChange={(e) => setSongTitle(e.target.value)}
              placeholder="اسم الأغنية (اختياري)"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-tertiary"
            />
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="اسم الفنان (اختياري)"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-tertiary"
            />
          </div>

          {/* Prompt Dice + Message */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="dropMessageInput" className="text-sm font-medium text-on-surface">
                رسالتك
              </label>
              <button
                type="button"
                onClick={rollPrompt}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-on-surface hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Dices className="w-3.5 h-3.5" aria-hidden="true" />
                <span>اقتراح</span>
              </button>
            </div>
            <textarea
              id="dropMessageInput"
              rows={3}
              maxLength={280}
              required
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError(null);
              }}
              placeholder="اكتب شي من القلب..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-tertiary resize-none"
            />
            <div className="flex items-center justify-between gap-2">
              {error ? (
                <span className="text-xs text-error">{error}</span>
              ) : (
                <span className="text-xs text-on-surface-variant">يمر عبر فلتر لطافة تلقائي</span>
              )}
              <span className="text-xs text-on-surface-variant tabular-nums" dir="ltr">
                {message.length}/280
              </span>
            </div>
          </div>

          {/* Optional Sender Hint + Consent */}
          <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-2">
            <input
              type="text"
              value={senderHint}
              onChange={(e) => setSenderHint(e.target.value)}
              placeholder="تلميح اختياري (مثلاً: شفتك أمس في الكافيه)"
              className="w-full bg-transparent border-0 border-b border-white/10 px-0 py-1 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-tertiary"
            />
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hintConsent}
                onChange={(e) => setHintConsent(e.target.checked)}
                className="w-4 h-4 rounded bg-white/10 border-white/25 accent-neutral-200 cursor-pointer"
              />
              <span className="text-xs text-on-surface-variant">
                أوافق على إظهار التلميح لمشتركي SongDrop+ فقط
              </span>
            </label>
          </div>

          {/* Optional Paid Featured 24h Toggle */}
          <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:border-white/20 transition-colors">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-on-surface">
                تثبيت 24 ساعة (9 ر.س)
              </span>
              <span className="text-xs text-on-surface-variant">
                دفع سريع عبر مدى أو Apple Pay (Moyasar)
              </span>
            </div>
            <input
              type="checkbox"
              checked={featured24h}
              onChange={(e) => setFeatured24h(e.target.checked)}
              className="w-4 h-4 rounded bg-white/10 border-white/25 accent-neutral-200 cursor-pointer shrink-0"
            />
          </label>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-primary text-on-primary text-sm font-medium hover:opacity-90 active:scale-[0.99] transition-all cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Music2 className="w-4 h-4" aria-hidden="true" />
            <span>{featured24h ? 'متابعة للتثبيت (9 ر.س)' : 'إرسال الإهداء'}</span>
          </button>
        </form>
      )}
    </ModalOverlay>
  );
};

/* ==================== SongDrop+ Pro Upgrade Modal ==================== */
export const ProUpgradeModal: React.FC<{
  open: boolean;
  isPro: boolean;
  onClose: () => void;
  onActivatePro: () => void;
  onCancelPro: () => void;
}> = ({ open, isPro, onClose, onActivatePro, onCancelPro }) => {
  return (
    <ModalOverlay open={open} onClose={onClose}>
      <header className="flex items-start justify-between gap-4 mb-5">
        <div>
          <p className="font-editorial text-[13px] text-tertiary tracking-wide" dir="ltr">
            SONGDROP+ \\ PRO
          </p>
          <h2 className="text-xl font-semibold text-on-surface mt-0.5">
            {isPro ? 'اشتراكك نشط — SongDrop+' : 'SongDrop+ (19 ر.س/شهر)'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-on-surface hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </header>

      <ul className="flex flex-col gap-3 mb-6 text-sm text-on-surface-variant">
        {[
          'إخفاء وأرشفة أي إهداء من صفحتك العامة',
          'كشف تلميحات المرسلين (بموافقتهم المسبقة)',
          'تثبيت الإهداءات المفضلة + ثيمات فينيل حصرية',
          'إزالة علامة SongDrop® عند تصدير الستوري',
        ].map((benefit) => (
          <li key={benefit} className="flex items-center gap-2.5">
            <Check className="w-4 h-4 text-tertiary shrink-0" aria-hidden="true" />
            <span>{benefit}</span>
          </li>
        ))}
      </ul>

      {isPro ? (
        <div className="flex flex-col gap-3">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-sm">
            <span className="text-on-surface-variant">الحالة</span>
            <span className="text-on-surface font-medium">نشط (تجربة)</span>
          </div>
          <button
            type="button"
            onClick={() => {
              onCancelPro();
              onClose();
            }}
            className="w-full py-2.5 rounded-full bg-white/5 border border-white/15 text-sm text-on-surface-variant hover:text-error hover:border-error/40 transition-colors cursor-pointer"
          >
            إلغاء الاشتراك والعودة للمجانية
          </button>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-on-surface-variant">الدفع الآمن عبر Moyasar</span>
            <span className="text-on-surface font-semibold tabular-nums">19.00 ر.س</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onActivatePro();
                onClose();
              }}
              className="py-2.5 rounded-full bg-primary text-on-primary text-sm font-medium hover:opacity-90 cursor-pointer"
            >
              Apple Pay
            </button>
            <button
              type="button"
              onClick={() => {
                onActivatePro();
                onClose();
              }}
              className="py-2.5 rounded-full bg-white/10 border border-white/15 text-on-surface text-sm font-medium hover:bg-white/15 cursor-pointer"
            >
              بطاقة مدى
            </button>
          </div>
        </div>
      )}
    </ModalOverlay>
  );
};

/* ==================== Reply with Song Modal ==================== */
export const ReplySongModal: React.FC<{
  drop: Drop | null;
  onClose: () => void;
  onSaveReply: (
    dropId: string,
    reply: { title: string; artist: string; platform: PlatformType; url: string }
  ) => void;
}> = ({ drop, onClose, onSaveReply }) => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (drop) {
      setTitle(drop.reply?.title || '');
      setArtist(drop.reply?.artist || '');
      setUrl(drop.reply?.url || '');
    }
  }, [drop]);

  const detected = detectPlatform(url) || 'YouTube';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drop || !title.trim()) return;
    onSaveReply(drop.id, {
      title: title.trim(),
      artist: artist.trim() || detected,
      platform: detected,
      url: url.trim() || 'https://open.spotify.com',
    });
    onClose();
  };

  return (
    <ModalOverlay open={Boolean(drop)} onClose={onClose}>
      {drop && (
        <>
          <header className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-on-surface">رد بأغنية</h2>
              <p className="text-xs text-on-surface-variant mt-1 line-clamp-1">
                على إهداء: {drop.songTitle} — {drop.artist}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-on-surface hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="اسم الأغنية التي ترد بها"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-tertiary"
            />
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="اسم الفنان"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-tertiary"
            />
            <input
              type="url"
              dir="ltr"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-tertiary"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-primary text-on-primary text-sm font-medium hover:opacity-90 cursor-pointer mt-1"
            >
              نشر الرد على صفحتي
            </button>
          </form>
        </>
      )}
    </ModalOverlay>
  );
};
