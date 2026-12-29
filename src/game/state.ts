import { CHAPTERS, type HeroId } from '../data/story';

/** One cursor drives everything. Badges are derived from it, never stored. */
export interface GameState {
  screen: 'welcome' | 'select' | 'map' | 'scene';
  hero: HeroId;
  chapter: number; // 0–7 = current destination, 8 = return to the fountain
  beat: number; // -1 = just arrived
  introRead: boolean;
  arriving: boolean; // cloud-parting transition
  quiz: string | null;
  reward: number | null; // badge to celebrate on the map
  finale: boolean; // sequence playing
  restored: boolean;
  night: boolean;
}

export type Action =
  | { type: 'begin' }
  | { type: 'hero'; hero: HeroId }
  | { type: 'depart' }
  | { type: 'arrived' }
  | { type: 'intro' }
  | { type: 'enter'; chapter: number }
  | { type: 'step'; chapter: number; to: number }
  | { type: 'answer'; choice: string }
  | { type: 'collect'; chapter: number }
  | { type: 'map' }
  | { type: 'activate' }
  | { type: 'restored' }
  | { type: 'night' }
  | { type: 'replay' };

export const initialState: GameState = {
  screen: 'welcome', hero: 'knight', chapter: 0, beat: -1, introRead: false, arriving: false,
  quiz: null, reward: null, finale: false, restored: false, night: false,
};

export const badgeCount = (s: GameState) => (s.restored ? CHAPTERS.length : s.chapter);

/** Actions carry the position they were issued from, so rapid or repeated taps are harmless. */
export function reduce(s: GameState, a: Action): GameState {
  switch (a.type) {
    case 'begin': return s.screen === 'welcome' ? { ...s, screen: 'select' } : s;
    case 'hero': return { ...s, hero: a.hero };
    case 'depart': return s.screen === 'select' ? { ...s, screen: 'map', arriving: true } : s;
    case 'arrived': return { ...s, arriving: false };
    case 'intro': return { ...s, introRead: true };
    case 'enter': {
      if (s.screen !== 'map' || s.finale || !CHAPTERS[a.chapter]) return s;
      if (a.chapter === s.chapter) return { ...s, screen: 'scene', reward: null, arriving: false, introRead: true };
      return s.restored ? { ...s, screen: 'scene', chapter: a.chapter, beat: -1, reward: null } : s;
    }
    case 'step': {
      const last = CHAPTERS[s.chapter]?.beats.length - 1;
      if (s.screen !== 'scene' || a.chapter !== s.chapter || Math.abs(a.to - s.beat) !== 1 || a.to < 0 || a.to > last) return s;
      return { ...s, beat: a.to };
    }
    case 'answer': return s.quiz === null && CHAPTERS[s.chapter]?.beats[s.beat]?.quiz ? { ...s, quiz: a.choice } : s;
    case 'collect': {
      if (s.screen !== 'scene' || a.chapter !== s.chapter || s.beat !== CHAPTERS[s.chapter].beats.length - 1) return s;
      if (s.restored) return { ...s, screen: 'map', beat: -1 };
      return { ...s, screen: 'map', chapter: s.chapter + 1, beat: -1, reward: s.chapter };
    }
    case 'map': return s.screen === 'scene' ? { ...s, screen: 'map', reward: null } : s;
    case 'activate': return s.screen === 'map' && s.chapter === CHAPTERS.length && !s.finale && !s.restored ? { ...s, finale: true, reward: null } : s;
    case 'restored': return s.finale ? { ...s, finale: false, restored: true, night: true, chapter: 0, beat: -1 } : s;
    case 'night': return s.restored ? { ...s, night: !s.night } : s;
    case 'replay': return s.restored ? { ...initialState, screen: 'select', hero: s.hero } : s;
  }
}
