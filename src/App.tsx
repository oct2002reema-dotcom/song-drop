/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import type {
  AppView,
  CreatorProfile,
  Drop,
  LegalKey,
  PlatformType,
  ReactionKey,
  SongDropState,
  VinylTheme,
} from './types';
import {
  INITIAL_STATE,
  SAMPLE_TRACK_BY_PLATFORM,
} from './data/seed';
import { AppHeader } from './components/AppHeader';
import {
  LegalModal,
  ProUpgradeModal,
  ReplySongModal,
  SendDropModal,
  ToastBanner,
  type NewDropPayload,
} from './components/Modals';
import { HomeView } from './views/HomeView';
import { ProfileView } from './views/ProfileView';
import { DashboardView } from './views/DashboardView';
import { StoryExportView } from './views/StoryExportView';
import { previewPlayer } from './utils/audio';
import { sanitizeHandle } from './utils/song';

const STORAGE_KEY = 'songdrop_state_v1';

function loadInitialState(): SongDropState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<SongDropState>;
    if (!parsed.creators || !Array.isArray(parsed.drops)) {
      return INITIAL_STATE;
    }
    return {
      activeCreatorHandle: parsed.activeCreatorHandle || 'noura',
      creators: parsed.creators,
      drops: parsed.drops,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<SongDropState>(() => loadInitialState());
  const [view, setView] = useState<AppView>('home');
  const [selectedExportDropId, setSelectedExportDropId] = useState<string>('drop-101');
  const [playingDropId, setPlayingDropId] = useState<string | null>(null);
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [proModalOpen, setProModalOpen] = useState(false);
  const [legalKey, setLegalKey] = useState<LegalKey | null>(null);
  const [replyTargetDrop, setReplyTargetDrop] = useState<Drop | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Stop audio preview on unmount
  useEffect(() => {
    return () => previewPlayer.stop();
  }, []);

  const ensureCreatorExists = (handleInput: string): string => {
    const clean = sanitizeHandle(handleInput) || 'noura';
    if (state.creators[clean]) return clean;
    const created: CreatorProfile = {
      handle: clean,
      displayName: clean,
      initial: clean.charAt(0).toUpperCase(),
      moodNote: 'أرسل لي أغنية على ذوقك',
      baseDropsCount: 0,
      vinylTheme: 'classic',
      isPro: false,
      bio: 'صفحة إهداءات جديدة على SongDrop®',
    };
    setState((prev) => ({
      ...prev,
      activeCreatorHandle: clean,
      creators: {
        ...prev.creators,
        [clean]: created,
      },
    }));
    notify(`تم تجهيز صفحة @${clean}`);
    return clean;
  };

  const handleNavigate = (nextView: AppView, handle?: string) => {
    if (handle) {
      const resolved = ensureCreatorExists(handle);
      setState((prev) => ({ ...prev, activeCreatorHandle: resolved }));
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCreator = (handle: string) => {
    const resolved = ensureCreatorExists(handle);
    setState((prev) => ({ ...prev, activeCreatorHandle: resolved }));
    setView('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportDrop = (dropId: string) => {
    const drop = state.drops.find((d) => d.id === dropId);
    if (drop) {
      setState((prev) => ({ ...prev, activeCreatorHandle: drop.creatorHandle }));
    }
    setSelectedExportDropId(dropId);
    setView('export');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePlay = (drop: Drop) => {
    if (playingDropId === drop.id) {
      previewPlayer.stop();
      setPlayingDropId(null);
    } else {
      previewPlayer.start(drop.id, drop.chordMood);
      setPlayingDropId(drop.id);
    }
  };

  const handleReact = (dropId: string, emoji: ReactionKey) => {
    setState((prev) => ({
      ...prev,
      drops: prev.drops.map((d) => {
        if (d.id !== dropId) return d;
        const already = Boolean(d.userReacted[emoji]);
        return {
          ...d,
          reactions: {
            ...d.reactions,
            [emoji]: Math.max(0, d.reactions[emoji] + (already ? -1 : 1)),
          },
          userReacted: {
            ...d.userReacted,
            [emoji]: !already,
          },
        };
      }),
    }));
  };

  const handleReport = (dropId: string) => {
    setState((prev) => ({
      ...prev,
      drops: prev.drops.map((d) => {
        if (d.id !== dropId) return d;
        const nextReports = d.reports + 1;
        if (nextReports === 3) {
          notify('تم إخفاء الإهداء تلقائياً بعد ٣ بلاغات');
        } else {
          notify(`تم تسجيل البلاغ (${nextReports}/3)`);
        }
        return { ...d, reports: nextReports };
      }),
    }));
  };

  const handleResetReports = (dropId: string) => {
    setState((prev) => ({
      ...prev,
      drops: prev.drops.map((d) => (d.id === dropId ? { ...d, reports: 0 } : d)),
    }));
    notify('تمت استعادة الإهداء إلى صفحتك');
  };

  const handleCreateDrop = (payload: NewDropPayload) => {
    const sample = SAMPLE_TRACK_BY_PLATFORM[payload.platform];
    const nextNumber =
      Math.max(100, ...state.drops.map((d) => d.number)) + 1;
    const moods: Drop['chordMood'][] = ['warm', 'midnight', 'rain', 'nostalgia'];
    const newDrop: Drop = {
      id: `drop-${Date.now()}`,
      number: nextNumber,
      creatorHandle: payload.creatorHandle,
      message: payload.message,
      songTitle: payload.songTitle,
      artist: payload.artist,
      platform: payload.platform,
      duration: sample.duration,
      url: payload.url,
      coverImage: sample.cover,
      coverGradient: sample.gradient,
      createdAtLabel: 'الآن',
      createdAtTs: Date.now(),
      reactions: { '🥹': 0, '🔥': 0, '💔': 0, '👀': 0, '🎧': 0 },
      userReacted: {},
      featured24h: payload.featured24h,
      pinned: payload.featured24h,
      hidden: false,
      reports: 0,
      senderHint: payload.senderHint,
      hintConsent: payload.hintConsent,
      hintRevealed: false,
      chordMood: moods[nextNumber % moods.length],
    };

    setState((prev) => ({
      ...prev,
      activeCreatorHandle: payload.creatorHandle,
      drops: [newDrop, ...prev.drops],
    }));
    setView('profile');
    notify(
      payload.featured24h
        ? 'تم تثبيت الإهداء ٢٤ ساعة وإرساله بنجاح'
        : 'تم إرسال إهدائك بنجاح'
    );
  };

  const handleUpdateMood = (mood: string) => {
    setState((prev) => ({
      ...prev,
      creators: {
        ...prev.creators,
        [prev.activeCreatorHandle]: {
          ...prev.creators[prev.activeCreatorHandle],
          moodNote: mood,
        },
      },
    }));
    notify('تم تحديث المزاج في صفحتك');
  };

  const handleSelectTheme = (theme: VinylTheme) => {
    setState((prev) => ({
      ...prev,
      creators: {
        ...prev.creators,
        [prev.activeCreatorHandle]: {
          ...prev.creators[prev.activeCreatorHandle],
          vinylTheme: theme,
        },
      },
    }));
    const label =
      theme === 'transparent' ? 'شفاف' : theme === 'retro' ? 'ريترو' : 'كلاسيك';
    notify(`تم تفعيل ثيم الفينيل: ${label}`);
  };

  const handleActivatePro = () => {
    setState((prev) => ({
      ...prev,
      creators: {
        ...prev.creators,
        [prev.activeCreatorHandle]: {
          ...prev.creators[prev.activeCreatorHandle],
          isPro: true,
        },
      },
    }));
    notify('تم تفعيل اشتراك SongDrop+ بنجاح');
  };

  const handleCancelPro = () => {
    setState((prev) => ({
      ...prev,
      creators: {
        ...prev.creators,
        [prev.activeCreatorHandle]: {
          ...prev.creators[prev.activeCreatorHandle],
          isPro: false,
          vinylTheme: 'classic',
        },
      },
    }));
    notify('تم إلغاء الاشتراك والعودة للباقة المجانية');
  };

  const handleRevealHint = (dropId: string) => {
    setState((prev) => ({
      ...prev,
      drops: prev.drops.map((d) =>
        d.id === dropId ? { ...d, hintRevealed: true } : d
      ),
    }));
    notify('تم كشف تلميح المرسل');
  };

  const handleTogglePin = (dropId: string) => {
    setState((prev) => ({
      ...prev,
      drops: prev.drops.map((d) =>
        d.id === dropId ? { ...d, pinned: !d.pinned } : d
      ),
    }));
    notify('تم تحديث حالة التثبيت');
  };

  const handleToggleHide = (dropId: string) => {
    setState((prev) => ({
      ...prev,
      drops: prev.drops.map((d) =>
        d.id === dropId ? { ...d, hidden: !d.hidden } : d
      ),
    }));
    notify('تم تحديث ظهور الإهداء في صفحتك');
  };

  const handleSaveReply = (
    dropId: string,
    reply: { title: string; artist: string; platform: PlatformType; url: string }
  ) => {
    setState((prev) => ({
      ...prev,
      drops: prev.drops.map((d) =>
        d.id === dropId
          ? { ...d, reply: { ...reply, createdAt: 'الآن' } }
          : d
      ),
    }));
    notify('تم نشر ردك بالأغنية على صفحتك');
  };

  const activeCreator =
    state.creators[state.activeCreatorHandle] || state.creators.noura;
  const allCreatorsList = Object.values(state.creators);
  const activeCreatorDrops = state.drops.filter(
    (d) => d.creatorHandle === activeCreator.handle
  );

  const featuredDrops = state.drops
    .filter((d) => d.featured24h && !d.hidden && d.reports < 3)
    .sort((a, b) => b.createdAtTs - a.createdAtTs);

  const fallbackFeatured =
    featuredDrops.length > 0 ? featuredDrops : state.drops.slice(0, 2);

  const exportDrop =
    state.drops.find((d) => d.id === selectedExportDropId) ||
    activeCreatorDrops[0] ||
    state.drops[0];

  const exportCreator =
    state.creators[exportDrop.creatorHandle] || activeCreator;

  return (
    <div className="min-h-screen bg-surface text-on-surface relative overflow-x-hidden flex flex-col">
      {/* Atmospheric Monochrome Blur Patches + Film Grain */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        aria-hidden="true"
      >
        <div className="absolute -top-24 -right-20 w-96 h-96 rounded-full bg-secondary opacity-70 blur-3xl" />
        <div className="absolute top-1/3 -left-24 w-80 h-80 rounded-full bg-tertiary opacity-10 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-secondary opacity-50 blur-3xl" />
        <div className="film-grain fixed inset-0 opacity-30" />
      </div>

      {/* Main Content Shell */}
      <div className="relative z-10 flex-1 flex flex-col">
        <AppHeader
          currentView={view}
          activeCreatorHandle={activeCreator.handle}
          onNavigate={handleNavigate}
          onOpenSendModal={() => setSendModalOpen(true)}
        />

        <div className="flex-1">
          {view === 'home' && (
            <HomeView
              creators={state.creators}
              featuredDrops={fallbackFeatured}
              playingDropId={playingDropId}
              onCreateLink={() => handleNavigate('dashboard', activeCreator.handle)}
              onOpenCreator={handleOpenCreator}
              onTogglePlay={handleTogglePlay}
              onReact={handleReact}
              onExport={handleExportDrop}
              onOpenLegal={setLegalKey}
            />
          )}

          {view === 'profile' && (
            <ProfileView
              creator={activeCreator}
              allCreators={allCreatorsList}
              drops={activeCreatorDrops}
              playingDropId={playingDropId}
              onSelectCreator={handleOpenCreator}
              onOpenSendModal={() => setSendModalOpen(true)}
              onOpenDashboard={() => handleNavigate('dashboard')}
              onTogglePlay={handleTogglePlay}
              onReact={handleReact}
              onReport={handleReport}
              onExport={handleExportDrop}
              onNotify={notify}
            />
          )}

          {view === 'dashboard' && (
            <DashboardView
              creator={activeCreator}
              drops={activeCreatorDrops}
              onUpdateMood={handleUpdateMood}
              onSelectTheme={handleSelectTheme}
              onOpenProModal={() => setProModalOpen(true)}
              onRevealHint={handleRevealHint}
              onTogglePin={handleTogglePin}
              onToggleHide={handleToggleHide}
              onResetReports={handleResetReports}
              onOpenReplyModal={setReplyTargetDrop}
              onExportDrop={handleExportDrop}
              onNotify={notify}
            />
          )}

          {view === 'export' && exportDrop && (
            <StoryExportView
              drop={exportDrop}
              availableDrops={state.drops.filter((d) => !d.hidden)}
              creator={exportCreator}
              onSelectDrop={setSelectedExportDropId}
              onBackToProfile={() => handleOpenCreator(exportCreator.handle)}
              onOpenProModal={() => setProModalOpen(true)}
              onNotify={notify}
            />
          )}
        </div>
      </div>

      {/* Modals & Toast */}
      <ToastBanner message={toast} />

      <SendDropModal
        open={sendModalOpen}
        creator={activeCreator}
        allCreators={allCreatorsList}
        onClose={() => setSendModalOpen(false)}
        onSubmit={handleCreateDrop}
      />

      <ProUpgradeModal
        open={proModalOpen}
        isPro={activeCreator.isPro}
        onClose={() => setProModalOpen(false)}
        onActivatePro={handleActivatePro}
        onCancelPro={handleCancelPro}
      />

      <ReplySongModal
        drop={replyTargetDrop}
        onClose={() => setReplyTargetDrop(null)}
        onSaveReply={handleSaveReply}
      />

      <LegalModal
        legalKey={legalKey}
        onClose={() => setLegalKey(null)}
      />
    </div>
  );
}
