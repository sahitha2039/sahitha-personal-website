# Build the Sahitha Verse

You are Claude Code. Build and test Sahitha Chunduru’s responsive portfolio from this folder. Use the current project stack if present, otherwise Vite, React and TypeScript with static hosting. Deliver working source, build, tests and a short run/deploy guide. Keep originals unchanged. No backend, accounts, trackers, external game art, recognizable characters, borrowed music or paid APIs. Do not publish. This document supersedes earlier screenshots.

## First impression and three routes

Fill the viewport with a cerulean to powder-blue sky, two layers of drifting clouds and two tiny swallows. Center the exact live title “Welcome to the Sahitha Verse!” in a chunky ivory storybook serif with dark indigo contour and a gold offset shadow. Float ±5px over 4 seconds. After 700ms show a bottom-centered golden arrow labeled “Drag to continue”. Drag right 65% of the rail or click, tap, press Enter or Space. Cancelled drags spring back. Keep Quick Travel and Résumé immediately visible even before animation.

1. Adventure is the default. Offer four illustrated presets using Characters/knight, elf, fairy and dragonling idle.png. Labels Human Knight, Elf Archer, Fairy and Dragonling. No customization or stats. Confirm with “Let’s go!” then part cloud banks horizontally over 900ms while the island grows from 65% to fit. Allow Skip. Artemis waves beside the visitor.
2. Quick Travel opens a keyboard-friendly open book index of all eight subjects, résumé and contact. Directly show that chapter’s text and links in one scroll. Back returns to the book. Preserve adventure position in memory. Quick views give no badges. Also provide this as an accessible text route without animation.
3. Résumé opens Extras/Sahitha-Chunduru.pdf in one action from every main screen. Offer download. Contact links to https://www.linkedin.com/in/sahithac/ and https://github.com/sahitha2039 with visible labels. No phone or invented contact form.

## Guided play

Use one in-memory chapter and beat cursor, no visited list or persistent progress. Refresh starts fresh. One highlighted target at a time. Advancing the cursor determines all earlier badges. Back within a chapter reviews the prior beat without farming rewards. Leaving a chapter via Map preserves the current target. Do not penalize clicks elsewhere. After each chapter advance once, show the earned badge with the next named destination on the same map, then wait for a click. Satchel shows earned badges and remaining silhouettes. Aim for 3–5 minutes.

Opening portrait friendly. “Hi, I’m Artemis! I’ll show you around the Sahitha Verse. See that gray crystal? Each place we visit brings a little of its magic back.” Then “Let’s start in Moonstone Village. Tap the fountain in the middle!” Show the first highlight immediately. For later map returns use the exact invitations below. Make the spoken place name a second working button.

Use Scenes/26.png as empty day island and 24.png as empty night island. Overlay Interface/hud/broken-heart.png at the central fountain, comparing Scenes/44.png for placement. Never put two crystals there. Keep it gray until the finale. Restore one small light around it per badge. Compare Scenes/63.png for lit night. Map anchors in percent of full image from top left, fine-tune against actual art at desktop and phone sizes. Use object-fit contain and bind hotspots to the same transformed image rectangle. On portrait phones allow zoom to active landmark and a Fit Map control. Keep a visible named action outside the art.

In scenes, show visitor and Artemis on the foreground path with feet aligned. Clicking a glowing prop walks them to it over 400–700ms using idle, stride-a, passing, stride-b frames, with Artemis trailing by 80ms. Open the matching line as soon as clicked. The dialogue’s Next button can perform that same move. No double click required. No free roaming, timers or blocking battles. Bottom parchment panel, round portrait on left, Artemis name tab, 1/3 counter, next arrow. One discovery per line. Advance from the final line via “Collect badge”. All dialogue below is Artemis unless signed. Small optional drawers never count toward progress.

## Chapters in order

Each heading gives scene number, island x/y, badge, then the invitation. Each bullet gives a target, portrait filename stem and finished copy. Follow the illustrated path. Where a prop is tiny use an anchored star, never an invisible pixel hunt.

### 1 Moonstone Village · 32 · 50/49 · Identity

- Mirror / friendly — Meet Sahitha! She’s the outgoing friend who’ll start a conversation with anyone and somehow turn a casual hangout into a side quest.
- Well / smug — Her superpower? Picking things up ridiculously fast. A sport, a new technology, a creative skill… give her a little time and she’s in.
- Fountain / excited — The big dream is to be CEO of a billion-dollar company. Yes, billion with a B. I checked.

Let the first light flicker on. “It worked! Let’s follow the mountain trail to Scholar’s Summit.”

### 2 Scholar’s Summit · 33 · 29/19 · Perseverance

- Open book / friendly — Sahitha studies computer science at Columbia with a minor in applied math. She’s on track to graduate in May 2028.
- Gate / thinking — Machine Learning let her dig into the math behind the models. Deep Learning for Computer Vision let her put it to work on a project of her own.
- Peak / proud — Hindi made her brain work in a totally different way. She loves the challenge of a new language, and having an incredible professor helped.
- Summit flag / excited — She also modeled golf putters in CAD and won first place in physics at the Greater Kansas City Science & Engineering Fair.

“See that clock tower on the right? Clockwork City is next.”

### 3 Clockwork City · 31 · 81/33 · Ambition

- Tram / excited — At an early-stage startup called Visible, Sahitha shipped Python backend services that supported over 1,000 active users.
- Clock / proud — At DMI she started with no LLM experience and built a chatbot from scratch. It could look up documents and call tools. It shipped alongside two monitoring tools.
- Archive / smug — Give her team a time limit and a trading challenge and they’ll write an ETF arbitrage algorithm in Python. They placed fourth at the Columbia Trading Tournament.

“Let’s head down to the red roofs of Inventor’s Workshop.”

### 4 Inventor’s Workshop · 30 · 79/66 · Creativity

- Tennis model / thinking — Can you spot a slice from one frame? Sahitha and a teammate tested 2,357 tennis strokes. On player crops, watching frames in order raised macro F1 from 0.57 to 0.73.
- Model buildings / excited — At Hack Princeton she built the interface for Oasis. You could explore 35 Houston buildings in 3D and see how they might work as apartments.
- Workbench / laughing — Getting everyone to fill out a When2meet is its own group project. She’s working on a Chrome extension to fill it from Google Calendar.

Optional “Read the tennis paper” opens Extras/tennis.pdf. Detail caption “84% of slices were backhands. They checked whether the model was just recognizing which side the player hit from.” Keep the private social app entirely absent from the site and public files.

“Look up! That big telescope marks the Astral Observatory.”

### 5 Astral Observatory · 29 · 73/13 · Discovery

- Telescope / thinking — How do you follow blood flow when it’s moving fastest? At Columbia’s Ultrasound and Elasticity Imaging Lab, Sahitha works on finding the right match between ultrasound images.
- Star chart / proud — Her two-pass search reached a correlation of 0.996 against ground truth on a 3D flow phantom. That’s a lab test with a known answer.
- Constellation / excited — Lately she’s been reading about gloves that record hand movements and pressure to help train surgical robots. AI meets biology, and down the rabbit hole she goes.

“Follow the marigolds to the Grand Guild.”

### 6 Grand Guild · 28 · 23/70 · Community

- Festival stage / friendly — Sahitha co-leads Columbia’s Hindu Students Organization. Some weeks that means leading prayers. Other times it means getting hundreds of people together.
- Feast table / shocked — At one event, plates ran out with about 150 people still waiting. She split up supply runs and kept everyone in line updated. Event planning gets real pretty fast.
- Courtyard / proud — She also teaches Python with Girls Who Code. Part of the challenge is finding another way to explain something when the first explanation doesn’t click.

“We’ve earned a break. Tap the treehouse in Wanderer’s Grove!”

### 7 Wanderer’s Grove · 25 · 17/41 · Joy

- Cricket field / smug — “Cricket mogs baseball. No offense.” Her words. Chennai Super Kings in the IPL, India internationally. She even saw India play Pakistan at a World Cup!
- Sports board / annoyed — KANSAS CITY CHIEFS ON TOP. If they lose, give her a minute. She used to compete in swimming and golf, and she still plays golf.
- Café / laughing — Her ideal food side quest starts with pappu and avakaya and ends with literally anything sugary. To drink? Oat milk iced vanilla latte or hot chai latte.
- Treehouse / excited — Ten years of Carnatic music, and somehow the skill I need to hear in person is her ability to whistle-sing.

One optional postcard on the café table. “One time Sahitha and a friend ran into Carlos Alcaraz on the street. Imagine going for a walk and unlocking THAT side quest.”

“One last stop. See the purple crystals by the water? That’s Curious Caverns.”

### 8 Curious Caverns · 27 · 52/80 · Curiosity

- Book / friendly — Percy Jackson is part of why she named me Artemis. Annabeth Chase is her favorite character. I’m choosing to take the naming thing as a win.
- Heart / excited — Ask her about mythology and you could be here a while. Poseidon and Athena, Saraswati, Hanuman and the vanaras in the Ramayana… where do we start?
- Question mark / suspicious — A crystal gremlin wants a movie recommendation. Which one does Sahitha call the best movie ever?

Show optional choices “Gundamma Katha”, “Jab We Met”, “Dookudu” and “Tell me”. Correct response, smug “Gundamma Katha through and through. You get her.” Otherwise laughing “Gundamma Katha! She’d defend that pick forever.” All routes earn Curiosity. No repeat quiz.

## Ending

“Eight badges! Let’s take the magic back to Moonstone Village.” Highlight only the fountain. Activate once. Draw the lights inward, play blue spiral then flash, replace shards with Interface/rewards/restored-heart.png, crossfade to night and light the windows. Keep the gold heart visible. Open chest, reveal mega-badge over lotus and confetti. Proud Artemis says “You did it! The Heart of the Verse is glowing again. Sahitha left you something.” Unlock night/day switch, free revisits, certificate, note and explicit replay. No automatic reset.

Overlay this signed note on Extras/letter.png inside x 7–46%, y 14–84%. Use a separate readable card on small screens.

“Hey, it’s Sahitha!

You made it all the way through my little universe! I wanted you to see the parts of me that don’t fit on a résumé. Somehow that turned into an entire island.

If you have a movie that could dethrone Gundamma Katha, I’d genuinely love to hear your case. Or just say hi. I’m always down for another side quest.

Thanks for spending a little of your day with me. It means a lot.

— Sahitha”

Offer “Get my certificate”. Optional display name, local only, max 32 graphemes. Default Fellow Adventurer. Use Extras/certificate.png at original aspect, center the name at 46% height and fit long names. Match Extras/Guardian.pdf for other wording and layout. Generate a downloadable PDF locally with embedded Unicode font or rasterized text. Use the included generic PDF as fallback. No sign-in, email or upload.

## Art and motion

Use Interface/assets.csv for paths. Buttons and panels are blank for real text. Portraits in Characters/portraits. Keep Artemis’s medium-dark brown skin, black messy braid, dark brown eyes, crescent jewelry and emerald clothing. Use the original supplied scenes and restrained Indian motifs. References are visual guides ONLY, especially 68 welcome, 51 book, 59 album and 41 tutorial. Never display old labels, dialogue, duplicate controls or screenshots as live UI. No outside game assets.

Effects/parts contains transparent PNGs. Offset cloud1–3 at different depths, loop swallows up/glide/down/glide with beaks aligned every 140ms. A single butterfly at the grove, drifting petal at the guild and a few tiny fireflies at night. Use glints and trail for guidance. Pulse halo from 98–104% over 1.8s around the current landmark with guide-arrow above. Use spark on progress, rays on badges. Effects ignore pointer events. No strobing. Stop offscreen animations. Default silent, optional original synthesized UI sounds only after opt-in. No background music.

## Delivery checks

Keep copy and anchors in editable data. Build optimized web derivatives, lazy-load scenes and prefetch just the next scene. Never bundle the entire art archive, source sheets, notes or References into public output. Keep résumé and paper links working. Use semantic buttons, 44px minimum targets, visible focus, Escape and focus return for dialogs, polite text announcements, meaningful alt text. Reduced motion skips drift, walks and flashes. No timed reading or forced typing. Support safe areas and 200% text zoom.

Test 360×800, 768×1024 and 1440×900, keyboard only, touch, reduced motion, refresh, rapid taps and missing images. Run all four character choices, both quiz outcomes and skip, quick travel mid-quest, every badge exactly once, gray to gold and night toggle, long and blank certificate names, both PDF links and replay. Provide test results, screenshots and any remaining limitations. Do not infer private facts or fabricate metrics.
