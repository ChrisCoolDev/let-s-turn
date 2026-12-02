import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  Copy,
  Play,
  X,
} from 'lucide-react';
import { BOT_DIFFICULTIES } from '../engine/gamification';
import {
  DuelIllustration,
  FigmaAvatar,
  FigmaFlameIcon,
  ShareIcon,
} from './FigmaAssets';
import { WordTiles } from './WordTiles';
import { useI18n } from '../i18n';
import { requestNotificationPermissionOnGesture } from '../services/multiplayer';
import type {
  BotDifficulty,
  GameMode,
  GameRoom,
  Language,
  WordLength,
} from '../types/game';

interface CreateDuelSheetProps {
  defaultDaily?: boolean;
  playerLevel?: number;
  onClose: () => void;
  onCreateRoom: (
    language: Language,
    wordLength: WordLength,
    mode: GameMode,
    botDifficulty?: BotDifficulty
  ) => GameRoom;
  onEnterRoom: (roomCode: string) => void;
}

const PREVIEW_PAIRS: Record<Language, Record<WordLength, { start: string; target: string }>> = {
  EN: {
    4: { start: 'WINE', target: 'SLIM' },
    5: { start: 'HEART', target: 'SHARE' },
  },
  FR: {
    4: { start: 'VENT', target: 'SANG' },
    5: { start: 'TERRE', target: 'MERLE' },
  },
};

interface OptionTileProps {
  active: boolean;
  accentVar: '--duo-blue' | '--duo-green' | '--duo-orange';
  illustration: React.ReactNode;
  title: string;
  subtitle?: string;
  onClick: () => void;
}

/** Tuile de sélection tactile illustrée dans le style vectoriel Duolingo */
const OptionTile: React.FC<OptionTileProps> = ({
  active,
  accentVar,
  illustration,
  title,
  subtitle,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className="relative flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left transition active:translate-y-0.5"
    style={{
      backgroundColor: active
        ? `color-mix(in srgb, var(${accentVar}) 11%, var(--bg-tile))`
        : 'var(--bg-tile)',
      borderColor: active ? `var(${accentVar})` : 'var(--border-tile)',
      borderBottomWidth: active ? 5 : 4,
    }}
  >
    <span
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
      style={{
        backgroundColor: active
          ? `color-mix(in srgb, var(${accentVar}) 16%, var(--bg-surface))`
          : 'var(--bg-muted)',
      }}
    >
      {illustration}
    </span>
    <div className="min-w-0 flex-1 pr-4 leading-tight">
      <p className="truncate text-[14px] font-black sm:text-[15px]" style={{ color: 'var(--text-primary)' }}>
        {title}
      </p>
      {subtitle && (
        <p className="mt-0.5 truncate text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
          {subtitle}
        </p>
      )}
    </div>
    {active && (
      <span
        className="absolute right-2.5 top-2.5 flex h-4 w-4 items-center justify-center rounded-full text-white"
        style={{ backgroundColor: `var(${accentVar})` }}
      >
        <Check className="h-2.5 w-2.5 stroke-[3.5]" />
      </span>
    )}
  </button>
);

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span
    className="mb-1.5 block text-xs font-black uppercase tracking-wider"
    style={{ color: 'var(--text-muted)' }}
  >
    {children}
  </span>
);

export const CreateDuelSheet: React.FC<CreateDuelSheetProps> = ({
  defaultDaily = false,
  playerLevel = 1,
  onClose,
  onCreateRoom,
  onEnterRoom,
}) => {
  const { locale, t, formatMoves } = useI18n();
  const [language, setLanguage] = useState<Language>(() => (locale === 'fr' ? 'FR' : 'EN'));
  const [wordLength, setWordLength] = useState<WordLength>(4);
  const [isDaily, setIsDaily] = useState(defaultDaily);
  const [playMode, setPlayMode] = useState<'coop' | 'duel'>('coop');
  const [opponent, setOpponent] = useState<'friend' | 'miyu'>('friend');
  const [miyuDifficulty, setMiyuDifficulty] = useState<BotDifficulty>('apprentice');
  const [createdRoom, setCreatedRoom] = useState<GameRoom | null>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, [onClose]);

  const handleValidate = () => {
    void requestNotificationPermissionOnGesture();
    const finalMode: GameMode = isDaily ? 'daily' : playMode;
    const chosenDifficulty = !isDaily && opponent === 'miyu' ? miyuDifficulty : undefined;
    const room = onCreateRoom(language, wordLength, finalMode, chosenDifficulty);
    if (chosenDifficulty) {
      onEnterRoom(room.code);
      return;
    }
    setCreatedRoom(room);
  };

  const inviteUrl = createdRoom
    ? `${window.location.origin}/join/${createdRoom.code}`
    : '';

  const scheduleCopyReset = () => {
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 2000);
  };

  const handleCopyLink = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
    scheduleCopyReset();
  };

  const handleShare = async () => {
    if (!createdRoom) return;
    const shareText = t('createDuel.shareText', {
      start: createdRoom.startWord,
      target: createdRoom.targetWord,
      code: createdRoom.code,
    });
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: t('createDuel.shareTitle'),
          text: shareText,
          url: inviteUrl,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }
    await handleCopyLink();
  };

  const preview = PREVIEW_PAIRS[language][wordLength];

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-duel-title"
        className="animate-sheet-up max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border-t-2 px-4 pb-6 pt-4 shadow-2xl sm:rounded-3xl sm:border-2 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-tile)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-3 h-1 w-10 rounded-full opacity-35 sm:hidden"
          style={{ backgroundColor: 'var(--text-muted)' }}
        />

        <div className="flex items-center justify-between">
          <h2
            id="create-duel-title"
            className="text-lg font-black"
            style={{ color: 'var(--text-primary)' }}
          >
            {createdRoom ? t('createDuel.titleReady') : t('createDuel.titleSetup')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl transition hover:bg-black/5"
            style={{ color: 'var(--text-muted)' }}
            aria-label={t('common.close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!createdRoom ? (
          <div className="mt-3.5 space-y-3.5">
            {/* Aperçu en direct du format sélectionné */}
            <div
              className="rounded-2xl border-2 px-3 py-2.5"
              style={{
                backgroundColor: 'var(--bg-muted)',
                borderColor: 'var(--border-tile)',
              }}
            >
              <div className="flex items-center justify-center gap-2.5">
                <WordTiles
                  word={preview.start}
                  target={isDaily ? undefined : preview.target}
                  variant={isDaily ? 'mystery' : 'current'}
                  size="sm"
                />
                <ArrowRight
                  className="h-4 w-4 shrink-0 stroke-[3]"
                  style={{ color: 'var(--text-muted)' }}
                />
                <WordTiles
                  word={preview.target}
                  variant={isDaily ? 'mystery' : 'target'}
                  size="sm"
                />
              </div>
              <p
                className="mt-2 text-center text-xs font-extrabold sm:text-[13px]"
                style={{ color: 'var(--text-muted)' }}
              >
                {isDaily
                  ? t('createDuel.previewDaily', { count: wordLength })
                  : t('createDuel.previewRandom', { count: wordLength })}
              </p>
            </div>

            {/* Langue du dictionnaire */}
            <div>
              <SectionLabel>{t('createDuel.sectionLanguage')}</SectionLabel>
              <div className="grid grid-cols-2 gap-2.5">
                <OptionTile
                  active={language === 'EN'}
                  accentVar="--duo-blue"
                  illustration={<DuelIllustration kind="flag-en" size={28} />}
                  title={t('common.english')}
                  onClick={() => setLanguage('EN')}
                />
                <OptionTile
                  active={language === 'FR'}
                  accentVar="--duo-blue"
                  illustration={<DuelIllustration kind="flag-fr" size={28} />}
                  title={t('common.french')}
                  onClick={() => setLanguage('FR')}
                />
              </div>
            </div>

            {/* Longueur des mots */}
            <div>
              <SectionLabel>{t('createDuel.sectionLength')}</SectionLabel>
              <div className="grid grid-cols-2 gap-2.5">
                <OptionTile
                  active={wordLength === 4}
                  accentVar="--duo-green"
                  illustration={<DuelIllustration kind="tiles-4" size={28} />}
                  title={t('createDuel.len4Title')}
                  subtitle={t('createDuel.len4Sub')}
                  onClick={() => setWordLength(4)}
                />
                <OptionTile
                  active={wordLength === 5}
                  accentVar="--duo-green"
                  illustration={<DuelIllustration kind="tiles-5" size={28} />}
                  title={t('createDuel.len5Title')}
                  subtitle={t('createDuel.len5Sub')}
                  onClick={() => setWordLength(5)}
                />
              </div>
            </div>

            {/* Format de partie */}
            <div>
              <SectionLabel>{t('createDuel.sectionFormat')}</SectionLabel>
              <div className="grid grid-cols-2 gap-2.5">
                <OptionTile
                  active={!isDaily}
                  accentVar="--duo-green"
                  illustration={<DuelIllustration kind="format-random" size={28} />}
                  title={t('createDuel.formatRandomTitle')}
                  subtitle={t('createDuel.formatRandomSub')}
                  onClick={() => setIsDaily(false)}
                />
                <OptionTile
                  active={isDaily}
                  accentVar="--duo-orange"
                  illustration={<DuelIllustration kind="format-daily" size={28} />}
                  title={t('createDuel.formatDailyTitle')}
                  subtitle={t('createDuel.formatDailySub')}
                  onClick={() => setIsDaily(true)}
                />
              </div>
            </div>

            {/* Style de partie : Coop vs Duel + Adversaire */}
            {!isDaily && (
              <>
                <div>
                  <SectionLabel>{t('createDuel.sectionMode')}</SectionLabel>
                  <div className="grid grid-cols-2 gap-2.5">
                    <OptionTile
                      active={playMode === 'coop'}
                      accentVar="--duo-green"
                      illustration={<DuelIllustration kind="mode-coop" size={28} />}
                      title={t('createDuel.modeCoopTitle')}
                      subtitle={t('createDuel.modeCoopSub')}
                      onClick={() => setPlayMode('coop')}
                    />
                    <OptionTile
                      active={playMode === 'duel'}
                      accentVar="--duo-orange"
                      illustration={<DuelIllustration kind="mode-duel" size={28} />}
                      title={t('createDuel.modeDuelTitle')}
                      subtitle={t('createDuel.modeDuelSub')}
                      onClick={() => setPlayMode('duel')}
                    />
                  </div>
                </div>

                <div>
                  <SectionLabel>{t('createDuel.sectionOpponent')}</SectionLabel>
                  <div className="grid grid-cols-2 gap-2.5">
                    <OptionTile
                      active={opponent === 'friend'}
                      accentVar="--duo-blue"
                      illustration={<DuelIllustration kind="opponent-friend" size={28} />}
                      title={t('createDuel.opponentFriendTitle')}
                      subtitle={t('createDuel.opponentFriendSub')}
                      onClick={() => setOpponent('friend')}
                    />
                    <OptionTile
                      active={opponent === 'miyu'}
                      accentVar="--duo-orange"
                      illustration={
                        <FigmaAvatar avatarId={5} isBot size={34} ringColor="#ff9600" />
                      }
                      title={t('createDuel.opponentMiyuTitle')}
                      subtitle={t('createDuel.opponentMiyuSub')}
                      onClick={() => setOpponent('miyu')}
                    />
                  </div>
                </div>

                {opponent === 'miyu' && (
                  <div>
                    <SectionLabel>{t('createDuel.sectionDifficulty')}</SectionLabel>
                    <div className="space-y-2">
                      {(['apprentice', 'scholar', 'grandmaster'] as const).map((diff) => {
                        const cfg = BOT_DIFFICULTIES[diff];
                        const locked = playerLevel < cfg.unlockLevel;
                        const active = miyuDifficulty === diff && !locked;
                        const accentVar =
                          diff === 'grandmaster'
                            ? '--duo-orange'
                            : diff === 'scholar'
                            ? '--duo-blue'
                            : '--duo-green';

                        return (
                          <button
                            key={diff}
                            type="button"
                            disabled={locked}
                            aria-pressed={active}
                            onClick={() => {
                              if (!locked) setMiyuDifficulty(diff);
                            }}
                            className={`flex w-full items-center justify-between gap-2.5 rounded-2xl border-2 px-3 py-2 text-left transition ${
                              locked ? 'cursor-not-allowed opacity-65' : 'active:translate-y-0.5'
                            }`}
                            style={{
                              backgroundColor: active
                                ? `color-mix(in srgb, var(${accentVar}) 11%, var(--bg-tile))`
                                : 'var(--bg-tile)',
                              borderColor: active ? `var(${accentVar})` : 'var(--border-tile)',
                              borderBottomWidth: active ? 5 : 4,
                            }}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                                style={{
                                  backgroundColor: locked
                                    ? 'var(--bg-muted)'
                                    : active
                                    ? `color-mix(in srgb, var(${accentVar}) 16%, var(--bg-surface))`
                                    : 'var(--bg-muted)',
                                }}
                              >
                                {locked ? (
                                  <DuelIllustration kind="tier-locked" size={24} />
                                ) : diff === 'grandmaster' ? (
                                  <DuelIllustration kind="tier-grandmaster" size={24} />
                                ) : diff === 'scholar' ? (
                                  <FigmaFlameIcon size={22} />
                                ) : (
                                  <DuelIllustration kind="tier-apprentice" size={24} />
                                )}
                              </span>
                              <span
                                className="truncate text-[15px] font-black"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {t(`bot.${diff}.title`)}
                              </span>
                            </div>
                            <span
                              className="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-black"
                              style={{
                                backgroundColor: locked
                                  ? 'var(--bg-muted)'
                                  : active
                                  ? `color-mix(in srgb, var(${accentVar}) 16%, transparent)`
                                  : 'var(--bg-muted)',
                                color: locked
                                  ? 'var(--text-muted)'
                                  : active
                                  ? `var(${accentVar})`
                                  : 'var(--text-muted)',
                              }}
                            >
                              {locked
                                ? t('bot.lockedLevel', { level: cfg.unlockLevel })
                                : t(`bot.${diff}.sub`)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}

            <button
              type="button"
              onClick={handleValidate}
              className="duo-btn duo-btn-green flex w-full items-center justify-center gap-2 py-3.5 text-sm"
            >
              {isDaily ? t('createDuel.ctaDaily') : t('createDuel.ctaDuel')}
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Carte du salon créé */}
            <div
              className="duo-card p-4"
              style={{
                borderColor: 'var(--duo-green)',
                backgroundColor: 'color-mix(in srgb, var(--duo-green) 7%, var(--bg-surface))',
              }}
            >
              <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider">
                <span style={{ color: 'var(--text-muted)' }}>
                  {createdRoom.mode === 'daily'
                    ? t('createDuel.dailyHeader', { count: createdRoom.wordLength })
                    : `${
                        createdRoom.mode === 'duel'
                          ? t('createDuel.duelBadge')
                          : t('createDuel.coopBadge')
                      } · ${
                        createdRoom.language === 'FR' ? t('common.french') : t('common.english')
                      } · ${t('common.letters', { count: createdRoom.wordLength })}`}
                </span>
                <span style={{ color: 'var(--duo-green-shadow)' }}>
                  {t('createDuel.parMoves', { moves: formatMoves(createdRoom.optimalPar) })}
                </span>
              </div>

              <div className="mt-4 flex flex-col items-center gap-2">
                <WordTiles
                  word={createdRoom.startWord}
                  target={createdRoom.targetWord}
                  size="lg"
                />
                <ArrowDown
                  className="h-4 w-4 stroke-[3]"
                  style={{ color: 'var(--text-muted)' }}
                />
                <WordTiles word={createdRoom.targetWord} variant="target" size="lg" />
              </div>

              {/* Code du salon cliquable pour copier le lien */}
              <button
                type="button"
                onClick={handleCopyLink}
                className="mt-4 flex w-full items-center justify-between rounded-xl border-2 px-3.5 py-2.5 transition active:scale-[0.99]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-tile)',
                }}
              >
                <div className="text-left leading-tight">
                  <span
                    className="block text-[10px] font-black uppercase tracking-wider"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {t('createDuel.roomCode')}
                  </span>
                  <span
                    className="text-sm font-black tracking-widest"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {createdRoom.code}
                  </span>
                </div>
                <span
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-black"
                  style={{
                    backgroundColor:
                      copyState === 'copied'
                        ? 'color-mix(in srgb, var(--duo-green) 16%, transparent)'
                        : 'var(--bg-muted)',
                    color:
                      copyState === 'copied'
                        ? 'var(--duo-green-shadow)'
                        : 'var(--text-primary)',
                  }}
                >
                  {copyState === 'copied' ? (
                    <>
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                      {t('createDuel.copied')}
                    </>
                  ) : copyState === 'failed' ? (
                    t('createDuel.copyFailed')
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {t('createDuel.copyLink')}
                    </>
                  )}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-[auto_1fr] gap-2.5">
              <button
                type="button"
                onClick={handleShare}
                className="duo-btn duo-btn-white flex items-center justify-center gap-2 px-4 py-3.5 text-sm"
                aria-label={t('createDuel.shareAria')}
              >
                <ShareIcon className="h-4 w-4" />
                {t('createDuel.invite')}
              </button>

              <button
                type="button"
                onClick={() => onEnterRoom(createdRoom.code)}
                className="duo-btn duo-btn-green flex items-center justify-center gap-2 py-3.5 text-sm"
              >
                <Play className="h-4 w-4 fill-white" />
                {t('common.play')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
