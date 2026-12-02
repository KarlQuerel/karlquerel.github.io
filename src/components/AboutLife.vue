<template>
	<div class="life">
		<!-- no accent dot — reads as the header above the themed cards -->
		<div class="life-slot">
			<section v-reveal class="life-card reveal-block">
				<h3 class="life-card__title">{{ LIFE_TITLES.aboutMe }}</h3>
				<template v-for="(line, i) in ABOUT_ME" :key="i">
					<PhotoDeck
						v-if="i === PORTRAIT.beforeLine"
						class="life-card__deck life-card__portrait"
						:name="PORTRAIT.name"
						:photos="PORTRAIT.photos"
						:phase="phaseOf(PORTRAIT)"
						:show-name="false"
					>
						<span class="life-card__flags">
							<PixelFlag v-for="flag in PORTRAIT.flags" :key="flag" :country="flag" />
						</span>
					</PhotoDeck>
					<p
						v-letter-trail
						class="life-card__line"
						:class="{ 'life-card__lede': i === 0 }"
					>
						{{ line }}
					</p>
				</template>
			</section>
		</div>

		<div class="life-slot">
			<section v-reveal class="life-card reveal-block" data-section="dogs">
				<h3 class="life-card__title">
					<span class="life-card__dot" aria-hidden="true" />{{ LIFE_TITLES.dogs }}
				</h3>
				<template v-for="(line, i) in DOG_LINES" :key="i">
					<PhotoDeck
						v-if="deckAt[i]"
						class="life-card__deck"
						:name="deckAt[i].name"
						:photos="deckAt[i].photos"
						:phase="phaseOf(deckAt[i])"
					>
						{{ deckAt[i].years }}
					</PhotoDeck>
					<p
						v-letter-trail
						class="life-card__line"
						:class="{ 'life-card__lede': i === 0 }"
					>
						{{ line }}
					</p>
				</template>
			</section>
		</div>

		<div v-for="section in LIFE_SECTIONS" :key="section.id" class="life-slot">
			<section v-reveal class="life-card reveal-block" :data-section="section.id">
				<h3 class="life-card__title">
					<span class="life-card__dot" aria-hidden="true" />{{ section.title }}
				</h3>
				<template v-for="(line, i) in section.lines" :key="i">
					<PlayOnceArt
						v-if="section.media?.beforeLine === i"
						class="life-card__media"
						:media="section.media"
					/>
					<p
						v-letter-trail
						class="life-card__line"
						:class="{ 'life-card__lede': i === 0 }"
					>
						{{ line }}
					</p>
				</template>
			</section>
		</div>
	</div>
</template>

<script setup>
	import {
		ABOUT_ME,
		DOG_LINES,
		DOGS,
		LIFE_SECTIONS,
		LIFE_TITLES,
		PORTRAIT,
	} from '@/data/aboutLife'
	import { reveal as vReveal } from '@/directives/reveal'
	import { letterTrail as vLetterTrail } from '@/directives/letterTrail'
	import PhotoDeck from './PhotoDeck.vue'
	import PixelFlag from './PixelFlag.vue'
	import PlayOnceArt from './PlayOnceArt.vue'

	// each dog's deck, keyed by the paragraph it floats beside
	const deckAt = Object.fromEntries(DOGS.map(dog => [dog.beforeLine, dog]))

	// decks spread over one beat, so two on screen never swap together
	const DECKS = [PORTRAIT, ...DOGS]
	const phaseOf = deck => DECKS.indexOf(deck) / DECKS.length
</script>

<style scoped lang="scss">
	@use 'sass:color';
	@use 'sass:list';
	@use 'sass:math';
	@use '@/styles/mixins' as *;

	// the one gap between cards, fixed so the rhythm is even; the route's crossing needs ~192px to
	// turn, or ~152px on a phone, where it turns on a tighter chamfer (ROUTE.crossChamferNarrowPx)
	$life-gap: 14rem;
	$life-gap-mobile: 11rem;

	$life-ink: rgba($white, 0.88);
	// LETTER_TRAIL in constants/letterTrail.js
	$trail-highlight: letter-trail;
	$trail-steps: 4;

	// each section's accent and its glow strength, from the shared palette so LIFE stays in the site's system
	$life-accents: (
		dogs: (
			$light-red,
			0.55,
		),
		sports: (
			$phosphor-green,
			0.55,
		),
		music: (
			$purple,
			0.6,
		),
		games: (
			$light-blue,
			0.55,
		),
	);

	// one ::highlight() colour per trail step, from the ink up to the full accent
	@mixin letter-trail($accent) {
		@for $step from 1 through $trail-steps {
			.life-card__line::highlight(#{$trail-highlight}-#{$step}) {
				color: color.mix(
					$accent,
					$life-ink,
					math.percentage(math.div($step, $trail-steps))
				);
			}
		}
	}

	.life {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: min(64rem, 94vw);
		margin: 0 auto;
		text-align: left;
	}

	// Slots hug their cards and one fixed gap carries the rhythm, equal whatever the cards' heights.
	.life-slot {
		display: grid;
		place-items: center;
		width: 100%;
	}

	.life-slot:not(:last-child) {
		margin-bottom: $life-gap;
	}

	.life-card {
		// flow-root, not block: contains the floated art so it can't spill past the card's box
		display: flow-root;
		// wide column, but the prose below scales with it so the measure stays ~75ch
		width: min(50rem, 92vw);
		padding: 1rem 1.1rem 1.2rem;
	}

	.life-card__title {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		margin: 0 0 0.8rem;
		font-family: $font-pixel;
		// tracks the prose cap, so the pixel title keeps its weight over bigger body text
		font-size: px8(2);
		color: $yellow;
		text-shadow: 2px 2px 0 rgba(0, 0, 0, 0.6);
	}

	// Per-section accent marker — a small pixel square that colour-codes each card.
	.life-card__dot {
		width: 0.62em;
		height: 0.62em;
		flex: none;
		border-radius: 1px;
		background: $light-gray;
		box-shadow: 0 0 8px 1px rgba($light-gray, 0.5);
	}

	.life-card__line {
		margin: 0 0 0.6rem;
		// terminal font for prose: Press Start 2P stays on titles, Departure Mono carries reading text
		font-family: $font-terminal;
		// stepped, not fluid: the face is crisp only on its 11px grid, so a clamp would antialias.
		font-size: $type-prose;
		line-height: 1.55;
		// no tracking: the face is already spaced, and an em value would land on half-pixels
		white-space: pre-line;
		// the global `p { text-align: center }` would otherwise centre it
		text-align: inherit;
		color: $life-ink;
		// A black keyline in px (this face is crisp only on its 11px grid), for where the lit limb crosses.
		@include pixel-keyline($unit: 1px);
	}

	.life-card__line:last-child {
		margin-bottom: 0;
	}

	// Departure Mono is crisp only at 11px and 22px, so hierarchy comes from colour and air, not size.
	.life-card__lede {
		position: relative;
		margin-bottom: 1.3rem;
		padding-left: 0.9rem;
		color: $white;
	}

	// the accent as a rule, not a dot: a whole line of prose in $purple on black is unreadable
	.life-card__lede::before {
		content: '';
		position: absolute;
		top: 0.2em;
		bottom: 0.2em;
		left: 0;
		width: 3px;
		background: $light-gray;
		box-shadow: 0 0 8px 1px rgba($light-gray, 0.5);
	}

	// section art floated into the prose, so the paragraphs after it wrap alongside; no frame, the
	// art is cut out so it sits in the scene like the prose does
	.life-card__media,
	.life-card__deck {
		float: right;
		width: min(15rem, 34%);
		margin: 0.2rem 0 0.6rem 1.4rem;
	}

	// a short story can end before its deck does: the next dog's deck starts below, not beside it
	.life-card__deck {
		clear: right;
	}

	// inline, so the caption's own alignment places the row
	.life-card__flags {
		display: inline-flex;
		gap: 0.45rem;
		--flag-height: 0.8rem;
	}

	// About me has no accent of its own, so its trail takes the site's
	@include letter-trail($yellow);

	@each $section, $accent in $life-accents {
		$color: list.nth($accent, 1);

		[data-section='#{$section}'] .life-card__dot,
		[data-section='#{$section}'] .life-card__lede::before {
			background: $color;
			box-shadow: 0 0 8px 1px rgba($color, list.nth($accent, 2));
		}

		[data-section='#{$section}'] {
			@include letter-trail($color);
		}
	}

	// every card fades in on the same stepped beat, in place: a slide hopping against the scroll reads as stutter
	.reveal-block {
		opacity: 0;
	}

	.reveal-block.is-visible {
		animation: life-in 0.4s steps(4, end) forwards;
	}

	@keyframes life-in {
		to {
			opacity: 1;
		}
	}

	@media (max-width: $breakpoint-mobile) {
		// The journey's line has no gutter to run in at this width, so it shares the WORK lane —
		// start the column clear of it, on the same left edge the timeline's rows keep.
		.life-card {
			padding-left: 2.6rem;
		}

		// A short chapter here is dwarfed by the desktop gap — the column is the whole frame, so
		// there is no scenery beside it to fill the wait. Tight enough to still hold a crossing.
		.life-slot:not(:last-child) {
			margin-bottom: $life-gap-mobile;
		}

		// Where the pixel grid loses: 16px is off-grid but is the comfortable reading size, and prose is
		// where softness shows least and legibility matters most.
		.life-card__line {
			font-size: $type-prose-md;
		}

		// too narrow to wrap text beside it — drop the float and centre the art
		.life-card__media {
			float: none;
			width: min(13rem, 60%);
			margin: 0 auto 1rem;
		}

		// the deck lays itself out as a row here; it heads the paragraphs about its subject
		.life-card__deck {
			float: none;
			width: 100%;
			margin: 0.4rem 0 1.4rem;
		}

		// no name to sit beside, so it stands alone, centred
		.life-card__portrait {
			width: min(11rem, 55%);
			margin-inline: auto;
		}

		// Stacked, the art would split the opener from the paragraph it illustrates.
		.life-card:has(.life-card__media) {
			display: flex;
			flex-direction: column;

			.life-card__line {
				order: 3;
			}

			// the opener stays put; the paragraph right after the art trades with it
			.life-card__line:first-of-type {
				order: 0;
			}

			.life-card__media + .life-card__line {
				order: 1;
			}

			.life-card__media {
				order: 2;
			}
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.reveal-block {
			opacity: 1;
			animation: none;
		}
	}
</style>
