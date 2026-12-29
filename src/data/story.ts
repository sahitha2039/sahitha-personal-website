// All copy and anchors live here. Positions are percentages of the artwork from its top left.
// Wrap a place name in {braces} inside `invite` to make it a working button.

export type Mood = 'friendly' | 'smug' | 'excited' | 'thinking' | 'proud' | 'laughing' | 'shocked' | 'annoyed' | 'suspicious';
export type Point = [x: number, y: number];

export interface Beat {
  prop: string;
  /** Centre of the glowing prop. */
  at: Point;
  /** Halo width, percent of artwork width. */
  size: number;
  /** Tiny props get an anchored star. */
  star?: boolean;
  /** Point the guide arrow up from below when the prop touches the top edge. */
  arrowBelow?: boolean;
  /** Where the visitor's feet stop, the way there, and Artemis's offset. */
  stand: Point;
  via?: Point[];
  buddy?: Point;
  mood: Mood;
  line: string;
  quiz?: Quiz;
  drawer?: Drawer;
}
export interface Quiz { options: string[]; correct: string; right: { mood: Mood; line: string }; other: { mood: Mood; line: string } }
export interface Drawer { label: string; text: string; href?: string; linkLabel?: string }
export interface Extra { char: 'vendor' | 'guest' | 'student' | 'teacher' | 'gremlin' | 'deer'; at: Point; flip?: boolean; frame?: number; activeFrame?: number; beat?: number; scale?: number }
export interface Ambient { kind: 'glow' | 'twinkle' | 'butterfly' | 'petal' | 'firefly' | 'swallow' | 'cloud' | 'steam'; at: Point; size: number; delay?: number; color?: string }
export interface Chapter {
  id: string; name: string; subject: string; scene: number; badge: string; badgeArt: string;
  map: { at: Point; size: number; feet: Point; arrowBelow?: boolean };
  start: Point; beats: Beat[]; invite: string; extras?: Extra[]; ambient?: Ambient[];
}

export const ISLAND = { day: 26, night: 24, heart: [51.1, 45.6] as Point, ring: { rx: 6.6, ry: 7.4, cy: 46.2 } };

export const INTRO = {
  mood: 'friendly' as Mood,
  first: 'Hi, I’m Artemis! I’ll show you around the Sahitha Verse. See that gray crystal? Each place we visit brings a little of its magic back.',
  second: 'Let’s start in {Moonstone Village}. Tap the fountain in the middle!',
};

export const CHAPTERS: Chapter[] = [
  {
    id: 'moonstone-village', name: 'Moonstone Village', subject: 'About Me', scene: 32, badge: 'Identity', badgeArt: '01-identity',
    map: { at: [51.2, 44.5], size: 15, feet: [53, 55] },
    start: [18, 84],
    beats: [
      { prop: 'Mirror', at: [25, 45.5], size: 15, stand: [32, 67], buddy: [6, 2], mood: 'friendly',
        line: 'Meet Sahitha! She’s the outgoing friend who’ll start a conversation with anyone and somehow turn a casual hangout into a side quest.' },
      { prop: 'Well', at: [79.4, 72], size: 17, stand: [67, 81], via: [[38, 80], [52, 84]], buddy: [-6, 1.5], mood: 'smug',
        line: 'Her superpower? Picking things up ridiculously fast. A sport, a new technology, a creative skill… give her a little time and she’s in.' },
      { prop: 'Fountain', at: [49.7, 62], size: 21, stand: [35.5, 78], via: [[52, 85]], buddy: [-6, 2], mood: 'excited',
        line: 'The big dream is to be CEO of a billion-dollar company. Yes, billion with a B. I checked.' },
    ],
    invite: 'It worked! Let’s follow the mountain trail to {Scholar’s Summit}.',
    ambient: [{ kind: 'swallow', at: [0, 12], size: 4.5 }, { kind: 'cloud', at: [40, 7], size: 13 }, { kind: 'twinkle', at: [25, 44], size: 5 }, { kind: 'butterfly', at: [39, 88], size: 2.6 }],
  },
  {
    id: 'scholars-summit', name: 'Scholar’s Summit', subject: 'Education and Awards', scene: 33, badge: 'Perseverance', badgeArt: '02-perseverance',
    map: { at: [32.5, 16], size: 17, feet: [37.5, 28], arrowBelow: true },
    start: [15, 92],
    beats: [
      { prop: 'Open book', at: [72.3, 50.5], size: 15, stand: [64, 63], via: [[40, 88], [62, 82], [76, 75], [70, 66]], buddy: [4.6, 3.6], mood: 'friendly',
        line: 'Sahitha studies computer science at Columbia with a minor in applied math. She’s on track to graduate in May 2028.' },
      { prop: 'Gate', at: [44, 77], size: 17, stand: [54.5, 85], via: [[70, 66], [76, 75], [64, 82]], buddy: [6, -1.8], mood: 'thinking',
        line: 'Machine Learning let her dig into the math behind the models. Deep Learning for Computer Vision let her put it to work on a project of her own.' },
      { prop: 'Peak', at: [75, 20], size: 11, star: true, stand: [69, 39.5], via: [[64, 82], [76, 74], [62, 61], [49, 49], [60, 43]], buddy: [-4.6, 2.6], mood: 'proud',
        line: 'Hindi made her brain work in a totally different way. She loves the challenge of a new language, and having an incredible professor helped.' },
      { prop: 'Summit flag', at: [86.5, 11], size: 11, arrowBelow: true, stand: [80.8, 25.5], via: [[65, 34], [73, 30]], buddy: [-3.4, 3.4], mood: 'excited',
        line: 'She also modeled golf putters in CAD and won first place in physics at the Greater Kansas City Science & Engineering Fair.' },
    ],
    invite: 'See that clock tower on the right? {Clockwork City} is next.',
    ambient: [{ kind: 'glow', at: [72, 50], size: 17, color: '#b48cff' }, { kind: 'swallow', at: [0, 9], size: 4 }, { kind: 'cloud', at: [58, 6], size: 14 }, { kind: 'twinkle', at: [51, 34], size: 5, delay: 1 }],
  },
  {
    id: 'clockwork-city', name: 'Clockwork City', subject: 'Experience', scene: 31, badge: 'Ambition', badgeArt: '03-ambition',
    map: { at: [86.5, 31], size: 18, feet: [76, 43] },
    start: [8, 90],
    beats: [
      { prop: 'Tram', at: [91.5, 73.5], size: 14, stand: [75, 87], via: [[40, 92], [62, 91]], buddy: [-5.6, 0.6], mood: 'excited',
        line: 'At an early-stage startup called Visible, Sahitha shipped Python backend services that supported over 1,000 active users.' },
      { prop: 'Clock', at: [27.6, 28.5], size: 12, stand: [18.5, 87], via: [[62, 91], [40, 92]], buddy: [-6, 1.5], mood: 'proud',
        line: 'At DMI she started with no LLM experience and built a chatbot from scratch. It could look up documents and call tools. It shipped alongside two monitoring tools.' },
      { prop: 'Archive', at: [42, 77], size: 20, stand: [32.5, 91], buddy: [-6, 0.8], mood: 'smug',
        line: 'Give her team a time limit and a trading challenge and they’ll write an ETF arbitrage algorithm in Python. They placed fourth at the Columbia Trading Tournament.' },
    ],
    invite: 'Let’s head down to the red roofs of {Inventor’s Workshop}.',
    ambient: [{ kind: 'steam', at: [22, 12], size: 4 }, { kind: 'steam', at: [33, 18], size: 4, delay: 1.6 }, { kind: 'steam', at: [89.5, 64], size: 3, delay: 0.8 }, { kind: 'cloud', at: [50, 14], size: 13 }],
  },
  {
    id: 'inventors-workshop', name: 'Inventor’s Workshop', subject: 'Projects', scene: 30, badge: 'Creativity', badgeArt: '04-creativity',
    map: { at: [80, 65], size: 18, feet: [83, 77] },
    start: [58, 71],
    beats: [
      { prop: 'Tennis model', at: [42, 72], size: 22, stand: [60, 87], buddy: [2.6, -9], mood: 'thinking',
        line: 'Can you spot a slice from one frame? Sahitha and a teammate tested 2,357 tennis strokes. On player crops, watching frames in order raised macro F1 from 0.57 to 0.73.',
        drawer: { label: 'Read the tennis paper', text: '84% of slices were backhands. They checked whether the model was just recognizing which side the player hit from.', href: 'files/tennis.pdf', linkLabel: 'Open the paper (PDF)' } },
      { prop: 'Model buildings', at: [65, 42], size: 18, stand: [57, 67], buddy: [-5.6, 0.8], mood: 'excited',
        line: 'At Hack Princeton she built the interface for Oasis. You could explore 35 Houston buildings in 3D and see how they might work as apartments.' },
      { prop: 'Workbench', at: [78.5, 71], size: 18, stand: [62.5, 79], buddy: [-3.4, -5], mood: 'laughing',
        line: 'Getting everyone to fill out a When2meet is its own group project. She’s working on a Chrome extension to fill it from Google Calendar.' },
    ],
    invite: 'Look up! That big telescope marks the {Astral Observatory}.',
    ambient: [{ kind: 'glow', at: [29.3, 21], size: 8, color: '#ffd873' }, { kind: 'glow', at: [87.7, 21], size: 9, color: '#ffd873', delay: 1 }, { kind: 'twinkle', at: [8, 47], size: 5 }, { kind: 'butterfly', at: [44, 44], size: 2.4 }],
  },
  {
    id: 'astral-observatory', name: 'Astral Observatory', subject: 'Research', scene: 29, badge: 'Discovery', badgeArt: '05-discovery',
    map: { at: [76, 11.5], size: 14, feet: [66, 21], arrowBelow: true },
    start: [14, 86],
    beats: [
      { prop: 'Telescope', at: [36, 26], size: 21, stand: [21, 76], buddy: [-6, 1.8], mood: 'thinking',
        line: 'How do you follow blood flow when it’s moving fastest? At Columbia’s Ultrasound and Elasticity Imaging Lab, Sahitha works on finding the right match between ultrasound images.' },
      { prop: 'Star chart', at: [39, 51], size: 15, stand: [49.5, 80], via: [[36, 83]], buddy: [6, -1], mood: 'proud',
        line: 'Her two-pass search reached a correlation of 0.996 against ground truth on a 3D flow phantom. That’s a lab test with a known answer.' },
      { prop: 'Constellation', at: [60.3, 45], size: 15, stand: [70, 74], buddy: [5.6, 1], mood: 'excited',
        line: 'Lately she’s been reading about gloves that record hand movements and pressure to help train surgical robots. AI meets biology, and down the rabbit hole she goes.' },
    ],
    invite: 'Follow the marigolds to the {Grand Guild}.',
    ambient: [{ kind: 'glow', at: [39, 48], size: 14, color: '#5fb8ff' }, { kind: 'glow', at: [60, 43], size: 15, color: '#5fb8ff', delay: 0.8 }, { kind: 'glow', at: [82, 43], size: 12, color: '#5fb8ff', delay: 1.6 }, { kind: 'twinkle', at: [58, 7], size: 4 }, { kind: 'twinkle', at: [26, 6], size: 4, delay: 1.3 }, { kind: 'firefly', at: [30, 88], size: 2 }, { kind: 'firefly', at: [54, 84], size: 1.8, delay: 2 }],
  },
  {
    id: 'grand-guild', name: 'Grand Guild', subject: 'Leadership', scene: 28, badge: 'Community', badgeArt: '06-community',
    map: { at: [23, 70], size: 19, feet: [29, 82] },
    start: [15, 88],
    beats: [
      { prop: 'Festival stage', at: [84, 28], size: 21, stand: [57, 71], via: [[36, 88], [40, 80]], buddy: [-5.6, 2.4], mood: 'friendly',
        line: 'Sahitha co-leads Columbia’s Hindu Students Organization. Some weeks that means leading prayers. Other times it means getting hundreds of people together.' },
      { prop: 'Feast table', at: [9.5, 67], size: 16, stand: [22, 82], via: [[40, 80], [36, 88]], buddy: [6, 1.5], mood: 'shocked',
        line: 'At one event, plates ran out with about 150 people still waiting. She split up supply runs and kept everyone in line updated. Event planning gets real pretty fast.' },
      { prop: 'Courtyard', at: [83.5, 66], size: 19, stand: [74, 86], via: [[36, 88], [42, 80], [58, 80]], buddy: [-5, 1.6], mood: 'proud',
        line: 'She also teaches Python with Girls Who Code. Part of the challenge is finding another way to explain something when the first explanation doesn’t click.' },
    ],
    invite: 'We’ve earned a break. Tap the treehouse in {Wanderer’s Grove}!',
    extras: [
      { char: 'guest', at: [44, 66], beat: 0, scale: 0.8 }, { char: 'vendor', at: [18.5, 72], beat: 1, scale: 0.9, flip: true },
      { char: 'teacher', at: [91.5, 77], flip: true, beat: 2, scale: 0.85 }, { char: 'student', at: [79, 79], beat: 2, scale: 0.8 },
    ],
    ambient: [{ kind: 'petal', at: [30, -4], size: 1.8 }, { kind: 'glow', at: [53.5, 83], size: 7, color: '#ffc04d' }, { kind: 'cloud', at: [46, 8], size: 13 }],
  },
  {
    id: 'wanderers-grove', name: 'Wanderer’s Grove', subject: 'Hobbies and Favorites', scene: 25, badge: 'Joy', badgeArt: '07-joy',
    map: { at: [16, 38], size: 19, feet: [21, 57] },
    start: [16, 93],
    beats: [
      { prop: 'Cricket field', at: [17.5, 44], size: 16, stand: [27, 53], via: [[20, 80]], buddy: [4.6, 1], mood: 'smug',
        line: '“Cricket mogs baseball. No offense.” Her words. Chennai Super Kings in the IPL, India internationally. She even saw India play Pakistan at a World Cup!' },
      { prop: 'Sports board', at: [77, 75], size: 19, stand: [58, 77], via: [[24, 88], [44, 85]], buddy: [-5.6, 3], mood: 'annoyed',
        line: 'KANSAS CITY CHIEFS ON TOP. If they lose, give her a minute. She used to compete in swimming and golf, and she still plays golf.' },
      { prop: 'Café', at: [80, 41], size: 18, stand: [63, 53], via: [[62, 65], [55, 58]], buddy: [-4.8, 1.6], mood: 'laughing',
        line: 'Her ideal food side quest starts with pappu and avakaya and ends with literally anything sugary. To drink? Oat milk iced vanilla latte or hot chai latte.',
        drawer: { label: 'Look at the postcard', text: 'One time Sahitha and a friend ran into Carlos Alcaraz on the street. Imagine going for a walk and unlocking THAT side quest.' } },
      { prop: 'Treehouse', at: [50, 37], size: 20, stand: [55, 58], buddy: [4.8, 2.4], mood: 'excited',
        line: 'Ten years of Carnatic music, and somehow the skill I need to hear in person is her ability to whistle-sing.' },
    ],
    invite: 'One last stop. See the purple crystals by the water? That’s {Curious Caverns}.',
    extras: [{ char: 'deer', at: [38, 86], frame: 4, scale: 0.75 }],
    ambient: [{ kind: 'butterfly', at: [30, 66], size: 3 }, { kind: 'swallow', at: [0, 8], size: 4 }, { kind: 'glow', at: [49, 31], size: 9, color: '#ffd873' }],
  },
  {
    id: 'curious-caverns', name: 'Curious Caverns', subject: 'Current Interests', scene: 27, badge: 'Curiosity', badgeArt: '08-curiosity',
    map: { at: [53, 81], size: 17, feet: [51, 91] },
    start: [13, 93],
    beats: [
      { prop: 'Book', at: [74.7, 51], size: 15, stand: [72, 66], via: [[42, 85], [55, 77], [62, 69]], buddy: [-5.2, 2], mood: 'friendly',
        line: 'Percy Jackson is part of why she named me Artemis. Annabeth Chase is her favorite character. I’m choosing to take the naming thing as a win.' },
      { prop: 'Heart', at: [40.5, 67], size: 16, stand: [49, 82], via: [[62, 69], [56, 76]], buddy: [-5.4, 2], mood: 'excited',
        line: 'Ask her about mythology and you could be here a while. Poseidon and Athena, Saraswati, Hanuman and the vanaras in the Ramayana… where do we start?' },
      { prop: 'Question mark', at: [51.2, 32], size: 15, stand: [58.5, 45], via: [[58, 75], [62, 58]], buddy: [4.6, -2.4], mood: 'suspicious',
        line: 'A crystal gremlin wants a movie recommendation. Which one does Sahitha call the best movie ever?',
        quiz: {
          options: ['Gundamma Katha', 'Jab We Met', 'Dookudu', 'Tell me'], correct: 'Gundamma Katha',
          right: { mood: 'smug', line: 'Gundamma Katha through and through. You get her.' },
          other: { mood: 'laughing', line: 'Gundamma Katha! She’d defend that pick forever.' },
        } },
    ],
    invite: 'Eight badges! Let’s take the magic back to {Moonstone Village}.',
    extras: [{ char: 'gremlin', at: [44.5, 46.5], frame: 4, beat: 2, activeFrame: 0, scale: 0.8 }],
    ambient: [{ kind: 'glow', at: [40.5, 67], size: 13, color: '#ff6fc8' }, { kind: 'glow', at: [74.7, 52], size: 13, color: '#57d8ff', delay: 0.7 }, { kind: 'glow', at: [51.2, 33], size: 12, color: '#ffce4d', delay: 1.4 }, { kind: 'twinkle', at: [12, 25], size: 6 }, { kind: 'twinkle', at: [94, 17], size: 6, delay: 1.1 }, { kind: 'twinkle', at: [7, 58], size: 6, delay: 2 }],
  },
];

export const FINALE = { mood: 'proud' as Mood, line: 'You did it! The Heart of the Verse is glowing again. Sahitha left you something.' };

export const NOTE = [
  'Hey, it’s Sahitha!',
  'You made it all the way through my little universe! I wanted you to see the parts of me that don’t fit on a résumé. Somehow that turned into an entire island.',
  'If you have a movie that could dethrone Gundamma Katha, I’d genuinely love to hear your case. Or just say hi. I’m always down for another side quest.',
  'Thanks for spending a little of your day with me. It means a lot.',
  '— Sahitha',
];

export const HEROES = [
  { id: 'knight', label: 'Human Knight' },
  { id: 'elf', label: 'Elf Archer' },
  { id: 'fairy', label: 'Fairy' },
  { id: 'dragonling', label: 'Dragonling' },
] as const;
export type HeroId = (typeof HEROES)[number]['id'];

export const LINKS = {
  resume: 'files/Sahitha-Chunduru.pdf',
  linkedin: 'https://www.linkedin.com/in/sahithac/',
  github: 'https://github.com/sahitha2039',
  genericCertificate: 'files/Guardian.pdf',
};

/** Golden deer wander the island at night. */
export const NIGHT_DEER: { at: Point; flip?: boolean; graze?: boolean }[] = [
  { at: [57.6, 22] }, { at: [27.6, 45.4], graze: true }, { at: [92.5, 65], flip: true }, { at: [69.6, 84.5] },
];
