# HERMES: Game Design Document

Updated 2026-12-11 · ✅ decided · 🟡 leaning or prototyped · ❓ open · 💭 proposed, no pick yet

The one home of the game's design. Karl's Notion page is only the inbox: ideas land there, and each session folds
them in here when asked. When something changes, move it and add one line on why.

## Open questions (next story session)

Updated 2026-12-11. 💭 = Claude's pick, not decided. Once picked, move it into its section and drop the row.
Then: one cleanup pass (stale lines, repeats, inline history, build notes out; about 2,000 words).
Yavis's look: moodboard at https://claude.ai/artifact/EBGbTQN4VbKyctEM3xtYbP (owner-only); in the game on
`/game?ship&at=yavis` (dev server, hold E to step out; a flare every 22 s).

| Question | Options | 💭 Pick |
|---|---|---|
| What Yavis is like | tidally locked (a lit side, a dark side, people in the dusk band, a red sun that never moves) · Earth-like day and night · looks dead, isn't | Tidally locked: realistic for a red dwarf, three zones from one rule, one fixed light. Karl liked the moodboard frames (2026-12-11) |
| Life on Yavis | none · simple, nothing that moves (dark plants, mats) · animals · intelligent | Simple, nothing that moves: makes "can it keep you?" a real test, no rigs to animate |
| Earth from orbit (departure day) | build next: the intro's 3D Earth below the ship, our Sun, the Milky Way sky (the nebula stays Yavis's) · later | Build it next, the pair to Yavis's view |
| How the ship sees Yavis | low orbit over the dusk band (built: the star on the limb, only the ground under the ship shows) · higher orbit, the whole planet as a ball (the star leaves the ship's frame) | Low for the ship scene; the whole planet as an approach shot at the wake |
| Act IV: where the three are | a camp by the lander · stuck and stranded somewhere | After Yavis's look |
| If Yavis can't keep you | back to orbit to repair the ring, if it can be · scout other worlds · stay anyway | Open |

---

## Pitch

✅ Year 2137. Wars have scourged Earth. Humanity depleted all its resources in the great water nuclear war. Famine
and nuclear winter have wiped out much of humanity, and Earth is no longer habitable. The survivors made peace and
launched the Hermes Project: ten ships to scout distant planets for a habitable world.

You are one of the five aboard HERMES-8. You fall asleep in Earth orbit with the whole crew and wake in orbit of an
alien world, aboard a barely working ship.

A space survival game with heavy choices, first person, pixel art, in the browser, highly immersive.

## The spine 🟡

- ✅ HERMES-8 sets out for Yavis 667, a viable world, on a trip planned to take 19 years (2026-11-23)
- ✅ The crew sleep 163 years and 7 months instead of 19 (2026-11-23; replaces 471, then ~1,486: a shorter sleep keeps
  Earth's messages personal and the low-power wake believable)
- ✅ The pods wake the crew because the power is running out: the last-resort wake, while there is still enough to
  revive them. The power left is the game's first clock
- ✅ The crew learn it from Earth's messages, each worse than the last
- ✅ What kills Earth: the slow drought. No new war: water runs out city by city, and fewer and fewer places
  broadcast. Then a single automated message, and Hermes says it is the last one received, 22 years ago (2026-11-23)
- ✅ Timeline, in years after departure: arrival due at 19; last human voice received at 117; last automated message
  received at 141; wake at 163 years 7 months. Yavis 667 lies 23.6 light years from Earth, so each message is
  23.6 years old when it arrives
- ✅ HERMES-8 leaves in September 2137, so the wake falls in April 2301 (2026-12-11; June or later keeps the wake off
  the round 2300)
- 💭 Hermes kept logging Earth's broadcasts while the crew slept, so 141 years of messages wait in the ship's memory
- ✅ Why the ship did not wake the crew at year 19 (2026-11-26; replaces a grain of dust cutting the one cable to the
  pods, hard to believe and nothing to uncover): on arrival a flare from Yavis's red dwarf burned out the wake
  circuits and wiped part of Hermes's memory, the crew roster with it. Hermes ran HERMES-8 as an unmanned probe for
  144 years, logging Earth's broadcasts with no one to tell. Each pod has a hardwired failsafe, no computer, that wakes
  its sleeper when its power runs too low. At the wake Hermes does not know you ("Unknown person in the cryo bay.
  Identify yourself.")
- ✅ The same flare broke the drive ring (2026-12-03): on arrival the ring was letting go of the ship when it hit, and
  the ring tore. HERMES-8 can still fly within the Yavis system but can never leave it, for now: one flare, three
  losses, and a star that keeps flaring with no way out. ❓ How the broken halo looks: later (Karl, 2026-12-04).
  Drawn so far: torn, the right clamp never opened and still holds a stump of ring at the wake, seen from the canopy
  (two segments, or half the halo); a ring in drifting pieces, though loose pieces would have drifted off in 144 years
- ✅ Restoring Hermes's memory, block by block, is the progression: each block brings back logs, voices, doors.
  ✅ Which block comes back first is your choice, and each costs power: Earth's records, the crew's calls, the helm
  (2026-12-10, a heavy choice)
- 🟡 Flares come back as a hazard after the wake. ✅ On Yavis the star is the clock: its flares build up to a big one
  (2026-12-11)
- ✅ Noor is still asleep in her sealed pod at the wake (2026-12-03; replaces her death in the flare, 2026-11-26: had
  she died, the crew would have given her body to space, not left it in the bay). Nobody can open a pod: only its own
  failsafe does, and forcing one open kills the sleeper. ✅ She is alive (2026-12-03). ✅ Whether she wakes is your
  choice (2026-12-10, a heavy choice): keep powering her pod and she sleeps on while you stay alone, or let it run low
  so its failsafe wakes her, company that breathes your air. 💭 Its hardwired panel shows a battery bar and a slow pulse, so the player knows she lives, and her wake
  is a clock
- ✅ The crew do not wake together (2026-11-23). 💭 Each failsafe runs on its own pod's battery, so the wakes are
  staggered by years
- ✅ Elena, Henrik and Ekko woke before you and went down to Yavis in the lander, without their pilot (2026-12-03):
  at the wake their pods stand open and empty and the lander is gone. They could not open your pod or Noor's.
  💭 Nor wait years for the failsafes. ✅ All three are alive on Yavis (2026-12-03); the player does not know it, nor
  what happened to them down there. ✅ They never came back because the landing was rough and broke the lander: they
  are stranded on Yavis (2026-12-10). ✅ You learn they are alive from their calls, recorded unheard in Hermes's memory
  beside Earth's broadcasts, and from the trail they left on Yavis (2026-12-10). ✅ Henrik flew it, following the
  manual: without their pilot the landing went wrong, and he was hurt in it (2026-12-11). ✅ They left months before
  you woke (2026-12-11)
- ✅ Why they took the lander and not the ship (2026-12-03): it was the plan. The lander goes down to scout and the
  mothership stays in orbit, the way home and the power for the two sealed pods. HERMES-8, run as an unmanned probe
  for 144 years, held little air and food for a waking crew, and restoring Hermes is slow. The lander never came back
- ✅ Why nobody stayed aboard (2026-12-10; Karl: a crew normally leaves someone with the ship): Hermes is the one who
  stays. The ships were built for the AI to hold orbit while the whole crew goes down, and Hermes had already held it
  alone for 144 years. And anyone left aboard would breathe the air the two sleepers need when their pods wake: Ekko
  read the battery bar on your pod, and they planned to be back up before it woke you. The rough landing broke that
  plan. Their recorded calls say it (💭 "we left you the air")
- ✅ What the player is after (2026-12-10): find the crew, and learn the truth: what happened to Earth, to the three,
  to the fleet
- ✅ On Yavis, find out whether it can really keep you (2026-12-11). ❓ If it can't: back to orbit to repair the drive
  ring, if it can be, and scout other worlds?

GREEN was dropped on 2026-11-13: no message goes back to Earth, they only come in.

## Pillars 🟡

1. Survival: every move spends a meter
2. Heavy choices: every choice costs something (first two, 2026-12-10: Noor's wake, which memory block first)
3. Immersion: nothing on screen the astronaut couldn't see

---

## World

- ✅ 2137 (2026-11-25; replaces 2150, too round, which replaced 3812 and the swelling Sun)
- ✅ The great water nuclear war depleted the planet; famine and nuclear winter followed; Earth can no longer keep us
- ✅ The war's sides belong to the intro only, not to the story
- ✅ The Hermes Project: ten ships, each sent to scout a candidate world; HERMES-8 is yours
- ❓ More than one planet: the ship carries you on to another world later in the game (only if Yavis fails its test
  and the ring can be repaired, 2026-12-11)
- ❓ The fleet: if, when and how we learn what happened to the other ships
- ❓ The candidate world: what it is like (the 2D prototype had a lake, fronds and a ridge)
- ✅ No moon: a world this close to its red dwarf can't hold a big one. Its sister planets show as bright points in
  the sky (2026-12-11)
- ✅ Its name: Yavis 667 (2026-11-23)
- ✅ Livable on the Project's readings, and the crew land on it (2026-11-26); whether it really is, is Part Two's
  question (2026-12-11). ✅ Its air is not breathable, so helmets stay on
  (2026-12-10). It never had to be: the Project looked for water and warmth, air can be made

## Characters

Five aboard HERMES-8, one team, each in their own role suit.

| Who | Role | Notes |
|---|---|---|
| ✅ Henrik | Captain, also security | Male, ex-soldier. Deep, aged voice |
| ✅ Elena | Medic | Female, lost her son Sam in the war. Alive on Yavis (2026-12-03); whether she dies there follows your choices (2026-12-11) |
| ✅ Ekko | Engineer | Male |
| ✅ Noor | Scientist | Young, just graduated. Still asleep in her sealed pod at the wake (2026-12-03) |
| ✅ You | Pilot, lander and ship (2026-11-23) | Will have a voice (decide later). Name ❓ ("Four" was floated) |

- 💭 Noor's thesis flagged the world they were sent to
- ✅ Helmets stay on, for everyone, the whole game: Yavis's air is not breathable (Karl, 2026-12-10: animating faces
  is hard and slow; the take-off routine on G in the ship lab looked weird). Indoors too, by procedure (2026-12-10): suits stay on
  until the jump on departure day, the ship's air is unsafe after 144 years, the camp's air is too scarce to trust

## Structure

1. ✅ Title screen: HERMES-8 over the Earth from orbit (kept from the 2D intro, 2026-11-18)
2. ✅ Intro cinematic, in three.js and the game's pixel look: the water war and why Earth can't keep us. The title's
   Earth and Moon carry into it as one continuous picture. ✅ Orbit and ground intercut, a cut every few seconds,
   something close to the lens in every shot (2026-11-25; replaces one long shot on the Earth, which felt empty).
   🟡 The shots, a text card each, a card held across its shots:

   | Card | Where | Shot |
   |---|---|---|
   | 2137. | Orbit | The title frame; the camera drifts through dead satellites and war debris, close past the lens |
   | The water war went nuclear. | Ground | ✅ (built 2026-11-26, its own three.js set) A dry reservoir at dusk: cracked bed, a stranded boat, drowned trees, the old water line pale on the canyon walls, the two sides' searchlights on the dam; a fireball rises past the dam, dust rolls up behind it, the sky goes white into the cut |
   | | Orbit | Flashes bloom on the night side |
   | Famine and nuclear winter followed. | Ground | Ash falls like snow on a line at a water truck, silhouettes under one floodlight |
   | | Orbit | The seas pull back, smoke spreads, city lights go out |
   | Earth can no longer keep us. | Inside | A frosted shelter window; a gloved hand wipes it: grey, nothing moves (rhymes with the pod's frost at the wake) |
   | The survivors made peace, and spent what was left on leaving. | Ground | A salt-flat launch pad at night, a crowd behind a fence; liftoff, the camera tilts up with the column of light |
   | The Hermes Project: ten ships, ten worlds that might keep us. | Orbit | The light followed up from the pad climbs off the limb into orbit |
   | ❓ Last card ("You fly HERMES-8." is a stand-in) | Orbit | HERMES-8 alone over the Earth, its lights on, the five suits at the airlock window; cut to black (Hermes's "Good morning, pilot." opens departure day) |

   - ✅ No fleet of ten in orbit, no shipyard line: it read wrong. The ten live in the card's words only, the picture
     ends on HERMES-8 alone (2026-11-25)

   - 🟡 The war through light (flashes, searchlights, ash), never gore; people as silhouettes against one light
   - 🟡 About a minute, still skippable
   - 🟡 Hard cuts, a transition only where the picture carries it (2026-11-25): out of white from the dam's flash
     (built), a dither dissolve into the ash, the grey globe matched to the round frosted window, a black beat
     after "keep us." (built), the launch's light followed up into orbit. No iris or slide wipes
   - 🟡 The Earth in 3D (built 2026-11-25): the title's painted world on a turning sphere lit by a real sun, a
     smoke shell drifting over it, the dusty air at the limb; across the orbit shots the seas drain, the smoke
     spreads and the cities go dark. The camera travels (a sweep in, a slide over the night side, a low pass
     over the terminator) and war debris tumbles past the lens at the opening
   - 🟡 Earth's radio scraps under the cards, no narrator: the same broadcasts become the clock after the wake
3. ✅ Departure day, aboard HERMES-8 in Earth orbit: you wake in your bed in your own cabin (cabin 4), meet the crew,
   see Earth from the ship, prepare for the journey, enter your cryo pod. The safe tutorial.
   ✅ The intro hands over in the dark (2026-12-03, built in the ship lab): Hermes says "Good morning, pilot." (it
   says "pilot", so your name can stay open), your eyes open as the picture sharpens from big blocks to the game's
   cells with one blink, you lie looking down the bed, and a walk key gets you up, sat on the edge then standing.
   🟡 The helmet's gauge comes up only once you stand. 🟡 The bed is a greybox stand-in
   ✅ Through the canopy you watch HERMES-7 fly into its drive ring, the clamps close and it jumps, so the player
   learns how the ships leave (2026-12-03). ✅ It goes once you have met all four (2026-12-03): Hermes calls everyone
   to the canopy, the last time the five stand together, and the player cannot miss it. Entering your pod ends the
   day and cuts straight to the wake: HERMES-8's own jump is never shown, the game stays first person
4. ✅ The wake: you went under in Earth orbit and wake in orbit of the alien world (2026-11-23). The ship is barely
   working, things have turned bad. ✅ Without the crew (2026-12-03): the three went down to Yavis
5. ✅ The game in two parts (2026-12-11; reaching the three is a start, not the end, Karl 2026-12-10). The reunion is
   the midpoint.
   - **Part One, the ship**: find the crew, learn the truth. Clock: the ship's power
     - ✅ Act I, the wake: Hermes learns who you are (its first memory block, not a choice)
     - ✅ Act II, the records: memory blocks in your order, Noor's choice, flares; ends when you get the helm
     - ✅ Act III, the landing: you land HERMES-8, the landing they could not make without you
   - **Part Two, Yavis**: find out whether it can keep you. Clock: the star
     - ✅ Act IV, the three: what the months did to them. ❓ A camp by the lander, or found stuck and stranded
       somewhere: how, and what it looks like (Karl, 2026-12-11)
     - ✅ Act V, trips out: the night side's ice, the scorched day side, life, the call sign's source, the tests of
       whether Yavis can keep you
     - ✅ Act VI, the big flare: the star at its worst
   - ✅ Who dies on Yavis follows your choices (2026-12-11)
   - ✅ The endings come at the end of Part Two, set by your choices: who lived, who is awake, what you know
     (2026-12-11)

Around the wake:

- ✅ You wipe the frost off the pod's glass with the mouse
- 🟡 Low gravity in the wrecked ship, if possible
- ✅ What went wrong: the crew went down without you (2026-12-03; over a strike venting a flank, or something
  coming aboard)
- ✅ HERMES-8 comes down: an act lands on Yavis (2026-12-03). The lander is gone, so you land the ship itself
- ✅ Hermes gives the helm only to someone it knows (2026-12-03): the three never needed it, you do, so your landing
  runs through restoring Hermes's memory. 💭 Ekko had started restoring it as upkeep and stopped when they left; you
  carry on from his work
- ✅ The crew left a trail on Yavis (2026-12-10). 💭 Each leaves their own, aboard and below: the captain's marks, the engineer's half-finished repairs and voice on the
  radio, the medic's airlock and footprints
- ✅ Two wakes that rhyme (2026-12-03): the same eyes opening; on departure morning Hermes greets you as its pilot,
  at the wake it does not know you. 💭 Wiping a fogged mirror on departure morning like the pod's frost later

## The ship: HERMES-8

- ✅ Exterior final (2026-11-15): "Spaceship PAK DA (K) TU-1600 Zvezda" by Ilya Shevchuk, CC BY 4.0, modified (no
  markings, no missiles), scaled to 75 m, with a drive ring and HERMES-8 lettered on one flank
- ✅ The drive ring (2026-12-03; replaces the open halo on two spars, 81 m across and pinned on): a detachable
  faster-than-light stage the ship docks into. ✅ The emitter halo (2026-12-04, Karl's pick over the blade halo):
  eight blade segments with a light in every gap, open at the bottom, round the ship's middle. ✅ The gap latch
  (2026-12-04, Karl: "very good", over a split halo, swept arms and a hold of light): 52 m across, it holds the ship
  only by its wingtips, set in its 3 and 9 o'clock gaps where two jaws close on each, so the belly stays free for the
  lander. One fine line of light inside, the whole inner face lit when the drive runs. The ship flies nose first into
  the parked ring and the jaws close
- ✅ A ship that works in orbit, with a small landing module docked under its belly (2026-11-14)
- ✅ One glass area only: the canopy over the mess ("too many holes" for anything more, 2026-11-16)
- ✅ One main deck. Aft: engineering, dock & suits. Mid: cryo bay, med bay, lab, a flank hall on each side to five
  cabins (cabin 4 is yours). Fore: mess under the canopy, fore hall, ops, bow passage, cockpit
- ✅ Act I opens only what the story needs: engineering, the lab and the crew's cabins stay locked for later acts
- ✅ Departure day (built in the ship lab): the four crew stand one per room (Henrik in ops, Elena in the med bay,
  Ekko in the dock, Noor in the mess) and talk when you come near

## Gameplay

Every move spends a meter. A move that spends nothing is a feature, not a choice.

- ✅ First person throughout; walk with WASD, look with the mouse, E to use
- ✅ The suit's gauge (shipped 2026-11-18): low on the left of the view, air on its left arc and suit power on its
  right, ten cells each, a bubble and a bolt sign; no helmet frame on screen
- ✅ No class system, no hunger or thirst, no combat: the world and the dying ship are the obstacles
- ✅ No backend: progress is saved in the browser
- 🟡 Helmet lamp battery as a resource (the gauge's power)
- 🟡 Visor fogs when you run
- 🟡 Checkpoint at each act; acts as chapters whose title cards hide the loading
- ❓ Inventory: what you carry and how you see it
- ❓ Readable text at the game's pixel density

### Ideas from the 2D prototype (deleted 2026-11-18, not decided)

Built and played in the old 2D engine; kept here so nothing is lost. Look back at commit 6c2ef72.

- The wreck: dark, zero-g on mag boots, debris, emergency red; a pod whose sleeper never woke, one hand on the glass;
  vent the pod (aft sealed, hull +20) or leave them; a log (orbit decaying, comms down)
- The world: lighter gravity, longer steps. Three tests, one of which gives a dead world away: air (open the helmet
  or keep it sealed), water (walk the seabed for a sample; acid burns the suit), ground (scan the fronds: alive or
  mineral)
- Endings: a title card over the world, then one choice: AGAIN, from the wreck
- Meters O2 / hull / signal (100 / 34 / 60): signal belonged to GREEN, which is dropped

## Voices

- ✅ Hermes, the ship, speaks through the suit wherever you are, never over the helmet radio
- ✅ Humans are always heard through the helmet radio, never clean (a lighter, future radio)
- ✅ Every character is recognisable by voice alone (Karl, 2026-12-04)
- ✅ Henrik: Brian (B17). Ekko: Chris (B16). Noor: Jessica (B13), the youngest built-in, well clear of Elena's pitch
  (2026-12-04: Lily read middle-aged)
- ✅ Hermes: Daniel (B18), calm British male, through the ship sweep with a hint of vocoder, 0.12 (2026-12-04: Karl
  wanted it a tiny bit more robotic)
- ❓ Elena: an older voice (stand-in: Matilda)
- 🟡 Hermes's lines degrade as the power goes
- ❓ Final wording of every line (all lines so far are drafts)

## Look and feel

- ✅ Browser, desktop only: phones land on the holding screen
- ✅ Whole game in three.js; the 2D title screen is the only 2D piece left
- ✅ 3D through a pixel pass: one cell size and one palette for every scene; quality from edges, not from more cells
- ✅ No distance blur and only a light haze: what's far away must stay readable (2026-11-24)
- ✅ A light must land on the palette's lit end, or it reads as tan
- ✅ Modern sci-fi, minimal premium product design: no greebles, chrome reads cartoonish
- ✅ One crew helmet for everyone, in the suits' slate and oxblood; each role's colour on the suit panels and the
  visor (medic cream, scientist rime, engineer brass, captain oxblood)
- ✅ The baked darker nebula is the alien world's sky, not Earth's (2026-11-25): seen from orbit and at night on
  Yavis, hidden by a bright day sky (2026-12-11). 🟡 Earth orbit's sky is the real
  Milky Way (NASA's star map, baked 2026-11-25), dark as orbit photos show it: mostly black, the Milky Way a faint
  band, pale stars. The sky itself tells the player how far they went when the nebula replaces it at the wake.
  The intro has it; the ship lab (departure day) still has the nebula
- ✅ Intro skippable, safe under reduced motion
- 🟡 The game's loader is Hermes running its ship checks, each screen its own (`GAME_BOOT`), a sync bar under
  them; the K stays the website's (2026-11-25). Realistic, a ship AI booting: no title, a dark screen, a log
  stamped with the load's real times, a spinner on the check in flight, readings typed in, the bar's share, all
  on the game's 3 px cell (2026-11-29). 💭 Act changes: frosted glass wiped clear to go on
- Tone: loneliness, not splatter
- ✅ No rounded numbers for dates or durations: they read like real records (2026-11-23)
- Far away, glow and clean two-tone masses read; facets don't

## Production notes

- Credits that must ship with the game: the Zvezda ship (Ilya Shevchuk, CC BY 4.0, modified), the crew helmet
  (Ethanmr2, CC BY 4.0), the nebula and NASA's star map (in public/assets/CREDITS.txt), the Chakra Petch font (OFL). The ship and its
  credit are local only until the credit is on the site
- Characters and motions from Mixamo (fine in a game; raw files never redistributed)
- Voices from the ElevenLabs free plan are personal use: a paid plan is needed if the game is ever sold
- ✅ Part One ships first, Yavis follows as chapter two (2026-12-11): Part One ends on the landing
- Props modelled in Blender by script (scripts/blender/), materials named for the game's paints

## Backlog (not design)

- [ ] Decide the spine
- [ ] Intro cinematic in three.js, about eight sessions, each shot replacing its slate in the animatic
      (`/game?intro`, done 2026-11-25, its Earth in 3D too; the dam done 2026-11-26): the frost window; HERMES-8
      alone in orbit (the ship GLBs are pushed since 2026-11-26); the launch pad; the water-truck line; the
      hand-offs and the radio
- [ ] The wake and Act I in three.js
- [ ] The broken halo at the wake (later, Karl 2026-12-04)
- [ ] HERMES-7 docking and jumping, seen through the canopy on departure day (Karl), once you have met all four
- [ ] A modelled bed for cabin 4 (the good morning is voiced, 2026-12-04)
- [ ] Put the Zvezda credit on the site
- [ ] Elena's voice
- [ ] Lively Earth from the ship: satellites, other ships
- [ ] Moodboard
- [ ] Check Blender for landscape composition
