import type { TranslationKey } from '../i18n';
import type { AvatarId } from '../types/game';

export type ClassicAvatarId = 0 | 1 | 2 | 3 | 4 | 5;
export type ChristmasAvatarId = 6 | 7 | 8 | 9;

export const CLASSIC_AVATAR_IDS: readonly ClassicAvatarId[] = [0, 1, 2, 3, 4, 5];
export const CHRISTMAS_AVATAR_IDS: readonly ChristmasAvatarId[] = [6, 7, 8, 9];

export interface ChristmasAvatarMeta {
  id: ChristmasAvatarId;
  adventDay: 6 | 12 | 18 | 25;
  nameKey: TranslationKey;
  accent: string;
}

export const CHRISTMAS_AVATARS: readonly ChristmasAvatarMeta[] = [
  { id: 6, adventDay: 6, nameKey: 'avatar.6.name', accent: '#16a34a' },
  { id: 7, adventDay: 12, nameKey: 'avatar.7.name', accent: '#0ea5e9' },
  { id: 8, adventDay: 18, nameKey: 'avatar.8.name', accent: '#d97706' },
  { id: 9, adventDay: 25, nameKey: 'avatar.9.name', accent: '#dc2626' },
];

const FORCE_CHRISTMAS_KEY = 'lets_turn_force_christmas';

export function isChristmasSeason(date: Date = new Date()): boolean {
  try {
    if (typeof localStorage !== 'undefined') {
      const override = localStorage.getItem(FORCE_CHRISTMAS_KEY);
      if (override === '1') return true;
      if (override === '0') return false;
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
  return date.getMonth() === 11;
}

export function isClassicAvatarId(id: AvatarId): id is ClassicAvatarId {
  return id >= 0 && id <= 5;
}

export function isChristmasAvatarId(id: AvatarId): id is ChristmasAvatarId {
  return id >= 6 && id <= 9;
}

export function sanitizeAvatarForSeason(
  avatarId: AvatarId,
  baseAvatarId: ClassicAvatarId | undefined,
  inChristmasSeason: boolean
): { avatarId: AvatarId; baseAvatarId: ClassicAvatarId } {
  const safeBase: ClassicAvatarId = isClassicAvatarId(avatarId)
    ? avatarId
    : baseAvatarId !== undefined && isClassicAvatarId(baseAvatarId)
    ? baseAvatarId
    : 1;

  if (!inChristmasSeason && isChristmasAvatarId(avatarId)) {
    return { avatarId: safeBase, baseAvatarId: safeBase };
  }
  return { avatarId, baseAvatarId: safeBase };
}
