import React, { useState, useRef } from 'react';
import { ArrowRight, Download, Lock, Check } from 'lucide-react';
import type { CreatorProfile, Drop, ExportFormat } from '../types';
import { AlbumVinyl } from '../components/AlbumVinyl';

interface StoryExportViewProps {
  drop: Drop;
  availableDrops: Drop[];
  creator: CreatorProfile;
  onSelectDrop: (dropId: string) => void;
  onBackToProfile: () => void;
  onOpenProModal: () => void;
  onNotify: (msg: string) => void;
}

function wrapArabicLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = testLine;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export const StoryExportView: React.FC<StoryExportViewProps> = ({
  drop,
  availableDrops,
  creator,
  onSelectDrop,
  onBackToProfile,
  onOpenProModal,
  onNotify,
}) => {
  const [format, setFormat] = useState<ExportFormat>('9:16');
  const [hideWatermark, setHideWatermark] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleWatermarkChange = (checked: boolean) => {
    if (checked && !creator.isPro) {
      onOpenProModal();
      return;
    }
    setHideWatermark(checked);
  };

  const downloadStoryPng = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setExporting(true);

    try {
      const w = 1080;
      const h = format === '9:16' ? 1920 : 1080;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Ensure fonts loaded if browser supports FontFaceSet
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready.catch(() => {});
      }

      // Base charcoal background
      ctx.fillStyle = '#0A0A0A';
      ctx.fillRect(0, 0, w, h);

      // Atmospheric smoky radial blurs
      const g1 = ctx.createRadialGradient(w * 0.82, h * 0.14, 20, w * 0.82, h * 0.14, 520);
      g1.addColorStop(0, 'rgba(42,42,46,0.92)');
      g1.addColorStop(1, 'rgba(10,10,10,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(w * 0.18, h * 0.86, 20, w * 0.18, h * 0.86, 480);
      g2.addColorStop(0, 'rgba(212,212,216,0.12)');
      g2.addColorStop(1, 'rgba(10,10,10,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      // Top metadata row
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '400 32px "Instrument Serif", Georgia, serif';
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillText(`@${creator.handle}`, 84, 110);
      ctx.textAlign = 'right';
      ctx.fillText(`DROP #${drop.number}`, w - 84, 110);

      // Center frosted glass card
      const cardW = w - 160;
      const cardH = format === '9:16' ? 560 : 500;
      const cardX = 80;
      const cardY = (h - cardH) / 2;

      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 38);
      ctx.fill();
      ctx.stroke();

      // Load album cover artwork onto canvas if available
      const artSize = 112;
      const artX = cardX + cardW - 56 - artSize;
      const artY = cardY + 56;

      // Vinyl disc peeking left of art
      ctx.save();
      ctx.beginPath();
      ctx.arc(artX - 8, artY + artSize / 2, 46, 0, Math.PI * 2);
      ctx.fillStyle =
        creator.vinylTheme === 'transparent'
          ? 'rgba(255,255,255,0.12)'
          : creator.vinylTheme === 'retro'
            ? '#2A211B'
            : '#0A0A0A';
      ctx.fill();
      ctx.strokeStyle =
        creator.vinylTheme === 'retro'
          ? 'rgba(253,230,138,0.45)'
          : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(artX - 8, artY + artSize / 2, 12, 0, Math.PI * 2);
      ctx.fillStyle = creator.vinylTheme === 'retro' ? '#FDE68A' : '#D4D4D8';
      ctx.fill();
      ctx.restore();

      // Draw cover art
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(artX, artY, artSize, artSize, 18);
          ctx.clip();
          const scale = drop.coverCropScale ? 1.15 : 1;
          const dw = artSize * scale;
          const dh = artSize * scale;
          ctx.drawImage(
            img,
            artX - (dw - artSize) / 2,
            artY - (dh - artSize) / 2,
            dw,
            dh
          );
          ctx.restore();
          ctx.strokeStyle = 'rgba(255,255,255,0.18)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(artX, artY, artSize, artSize, 18);
          ctx.stroke();
          resolve();
        };
        img.onerror = () => {
          ctx.fillStyle = '#27272A';
          ctx.beginPath();
          ctx.roundRect(artX, artY, artSize, artSize, 18);
          ctx.fill();
          resolve();
        };
        img.src = drop.coverImage;
      });

      // Track Title & Artist (RTL)
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#F5F5F4';
      ctx.font = '600 40px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(drop.songTitle, artX - 68, artY + 48);

      ctx.fillStyle = '#9CA3AF';
      ctx.font = '400 30px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(`${drop.artist} · ${drop.platform}`, artX - 68, artY + 94);

      // Divider
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cardX + 56, artY + artSize + 40);
      ctx.lineTo(cardX + cardW - 56, artY + artSize + 40);
      ctx.stroke();

      // Quote Message
      ctx.fillStyle = '#F5F5F4';
      ctx.font = '400 36px "IBM Plex Sans Arabic", sans-serif';
      const lines = wrapArabicLines(ctx, `"${drop.message}"`, cardW - 112);
      let textY = artY + artSize + 108;
      for (const line of lines.slice(0, 4)) {
        ctx.fillText(line, cardX + cardW - 56, textY);
        textY += 58;
      }

      // Optional Reply note
      if (drop.reply) {
        ctx.fillStyle = '#9CA3AF';
        ctx.font = '400 26px "IBM Plex Sans Arabic", sans-serif';
        ctx.fillText(
          `رد ${creator.displayName.split(' ')[0]}: ${drop.reply.title} — ${drop.reply.artist}`,
          cardX + cardW - 56,
          cardY + cardH - 46
        );
      }

      // Bottom Watermark
      if (!(hideWatermark && creator.isPro)) {
        ctx.direction = 'ltr';
        ctx.fillStyle = '#9CA3AF';
        ctx.font = '400 32px "Instrument Serif", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('SongDrop® — 2026', w / 2, h - 88);
      }

      // Trigger PNG Download
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `songdrop-${creator.handle}-${drop.number}-${format.replace(':', 'x')}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      const statusText = `تم تحميل بطاقة ${format} بدقة ${w}×${h} بكسل`;
      setExportStatus(statusText);
      onNotify(statusText);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-5 lg:px-10 py-8 lg:py-12 pb-16 flex flex-col gap-8">
      {/* Contextual Sub-header */}
      <header className="flex items-center justify-between gap-4 pb-5 border-b border-white/10">
        <button
          type="button"
          onClick={onBackToProfile}
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
          <span>
            رجوع لصفحة{' '}
            <span className="font-editorial text-on-surface" dir="ltr">
              @{creator.handle}
            </span>
          </span>
        </button>
        <span className="font-editorial text-[13px] text-on-surface-variant" dir="ltr">
          STORY EXPORT \\ 2026
        </span>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Right Column (RTL Start): Export Controls */}
        <section className="lg:col-span-5 flex flex-col gap-5">
          <div>
            <h1 className="text-2xl font-semibold text-on-surface">تصدير القصة</h1>
            <p className="text-sm text-on-surface-variant mt-1">
              جهّز بطاقة أنيقة لمشاركة الإهداء على TikTok أو Snapchat أو X.
            </p>
          </div>

          {/* Format Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-white/5 border border-white/10">
            <button
              type="button"
              onClick={() => setFormat('9:16')}
              className={`py-2.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                format === '9:16'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              ستوري 9:16 (TikTok / Snap)
            </button>
            <button
              type="button"
              onClick={() => setFormat('1:1')}
              className={`py-2.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                format === '1:1'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              منشور 1:1 (X)
            </button>
          </div>

          {/* Drop Selector */}
          <div className="flex flex-col gap-2">
            <span className="text-xs text-on-surface-variant">اختر الإهداء:</span>
            <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pl-1">
              {availableDrops.map((d) => {
                const selected = d.id === drop.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      onSelectDrop(d.id);
                      setExportStatus(null);
                    }}
                    className={`w-full text-right p-3 rounded-2xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-white/10 border-tertiary text-on-surface'
                        : 'bg-white/5 border-white/10 text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {d.songTitle} — {d.artist}
                      </p>
                      <p className="text-xs opacity-75 truncate mt-0.5">{d.message}</p>
                    </div>
                    <span className="font-editorial text-xs shrink-0 tabular-nums" dir="ltr">
                      #{d.number}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Watermark Toggle */}
          <label className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white/5 border border-white/10 cursor-pointer hover:border-white/20 transition-colors">
            <div>
              <p className="text-sm font-medium text-on-surface flex items-center gap-1.5">
                {!creator.isPro && <Lock className="w-3.5 h-3.5 text-tertiary" aria-hidden="true" />}
                <span>إزالة علامة SongDrop®</span>
              </p>
              <p className="text-xs text-on-surface-variant mt-0.5">
                {creator.isPro ? 'مفعّلة ضمن اشتراكك في SongDrop+' : 'ميزة لمشتركي SongDrop+'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={hideWatermark && creator.isPro}
              onChange={(e) => handleWatermarkChange(e.target.checked)}
              className="w-4 h-4 rounded bg-white/10 border-white/25 accent-neutral-200 cursor-pointer shrink-0"
            />
          </label>

          {/* Download Button */}
          <button
            type="button"
            disabled={exporting}
            onClick={downloadStoryPng}
            className="w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary rounded-full px-6 py-3.5 text-sm font-medium hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{exporting ? 'جاري تجهيز الصورة...' : 'تحميل البطاقة PNG'}</span>
          </button>

          {exportStatus && (
            <p className="text-xs text-tertiary flex items-center justify-center gap-1.5">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{exportStatus}</span>
            </p>
          )}
        </section>

        {/* Left Column: Live Story Card Preview */}
        <section className="lg:col-span-7 flex justify-center">
          <div
            className={`w-full transition-all duration-200 bg-surface border border-white/15 rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden shadow-2xl ${
              format === '9:16'
                ? 'max-w-[330px] aspect-[9/16]'
                : 'max-w-[420px] aspect-square'
            }`}
          >
            {/* Inner atmospheric blur */}
            <div
              className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-secondary opacity-85 blur-2xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-12 -left-12 w-44 h-44 rounded-full bg-tertiary opacity-12 blur-2xl"
              aria-hidden="true"
            />
            <div className="film-grain pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />

            <header className="relative z-10 flex items-center justify-between text-on-surface-variant font-editorial text-[13px]" dir="ltr">
              <span>@{creator.handle}</span>
              <span className="tabular-nums">DROP #{drop.number}</span>
            </header>

            {/* Center Frosted Card */}
            <div className="relative z-10 bg-white/5 backdrop-blur-2xl border border-white/12 rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <AlbumVinyl
                  coverImage={drop.coverImage}
                  coverGradient={drop.coverGradient}
                  coverCropScale={drop.coverCropScale}
                  label={drop.songTitle}
                  theme={creator.vinylTheme}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-on-surface truncate">
                    {drop.songTitle}
                  </p>
                  <p className="text-xs text-on-surface-variant truncate">
                    {drop.artist}
                  </p>
                </div>
              </div>
              <p className="text-sm text-on-surface leading-relaxed text-pretty">
                &ldquo;{drop.message}&rdquo;
              </p>
              {drop.reply && (
                <p className="text-[11px] text-on-surface-variant border-t border-white/10 pt-2.5 truncate">
                  رد {creator.displayName.split(' ')[0]}: {drop.reply.title} — {drop.reply.artist}
                </p>
              )}
            </div>

            <footer
              className={`relative z-10 text-center transition-opacity ${
                hideWatermark && creator.isPro ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <span className="font-editorial text-[13px] text-on-surface-variant" dir="ltr">
                SongDrop® — 2026
              </span>
            </footer>
          </div>
        </section>
      </div>

      {/* Offscreen Canvas for real high-res PNG generation */}
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
    </div>
  );
};
