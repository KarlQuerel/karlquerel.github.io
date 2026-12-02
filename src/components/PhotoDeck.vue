<template>
	<!-- a photo deck: photos auto-cycle while it's on screen and nobody is tabbed into it; the pager
	     shows how many there are. `loading` goes before `src`: Vue sets attributes in template
	     order, and a src set first fetches eagerly -->
	<figure
		ref="deckEl"
		class="deck"
		:class="{ 'deck--named': showName }"
		@focusin="onFocusIn"
		@focusout="onFocusOut"
	>
		<component
			:is="cycles ? 'button' : 'div'"
			:type="cycles ? 'button' : null"
			class="deck__frame"
			:aria-label="cycles ? DECK_LABELS.next(name) : null"
			@click="cycles && show(active + 1)"
		>
			<img
				v-for="(photo, i) in photos"
				:key="photo"
				loading="lazy"
				decoding="async"
				:src="photo"
				:alt="i === active ? DECK_LABELS.photo(name) : ''"
				:aria-hidden="i === active ? null : 'true'"
				class="deck__photo"
				:class="{ 'is-active': i === active }"
			/>
		</component>
		<div v-if="cycles" class="deck__pager">
			<button
				v-for="(photo, i) in photos"
				:key="photo"
				type="button"
				class="deck__page"
				:aria-label="DECK_LABELS.page(name, i + 1, photos.length)"
				:aria-current="i === active ? 'true' : null"
				@click="show(i)"
			/>
		</div>
		<figcaption class="deck__caption">
			<span v-if="showName">{{ name }}</span
			><span v-if="$slots.default" class="deck__detail"><slot /></span>
		</figcaption>
	</figure>
</template>

<script setup>
	import { onActivated, onBeforeUnmount, onDeactivated, onMounted, ref } from 'vue'
	import { prefersReducedMotion } from '@/composables/usePrefersReducedMotion'
	import { PHOTO_DECK_INTERVAL_MS } from '@/constants/aboutLife'
	import { DECK_LABELS } from '@/data/aboutLife'

	const props = defineProps({
		name: { type: String, required: true },
		// a single photo shows still, with no pager
		photos: { type: Array, required: true },
		// this deck's place on the shared clock, as a fraction of a beat, so decks never swap together
		phase: { type: Number, default: 0 },
		// off when the subject is obvious; the name still labels the photo for screen readers
		showName: { type: Boolean, default: true },
	})

	const cycles = props.photos.length > 1
	const active = ref(0)
	const deckEl = ref(null)
	const offset = props.phase * PHOTO_DECK_INTERVAL_MS

	// Every reason the beat holds; it runs only while none of them does.
	const holds = {
		focus: false,
		offscreen: true,
		hidden: document.visibilityState !== 'visible',
		parked: false,
	}
	let timer = 0
	let observer = null

	const running = () => cycles && !prefersReducedMotion() && !Object.values(holds).some(Boolean)

	// the wait to this deck's next beat, never under half a beat: a photo that just showed (picked,
	// or the deck just scrolled in) gets looked at, and an early timer can't double-step
	function untilBeat() {
		const wait = PHOTO_DECK_INTERVAL_MS - ((Date.now() - offset) % PHOTO_DECK_INTERVAL_MS)
		return wait < PHOTO_DECK_INTERVAL_MS / 2 ? wait + PHOTO_DECK_INTERVAL_MS : wait
	}

	function schedule() {
		clearTimeout(timer)
		timer = running() ? setTimeout(() => show(active.value + 1), untilBeat()) : 0
	}

	function show(index) {
		const count = props.photos.length
		active.value = (index + count) % count
		schedule()
	}

	function hold(reason, on) {
		if (holds[reason] === on) return
		holds[reason] = on
		schedule()
	}

	// keyboard focus only: a click also focuses the button, and must not freeze the beat
	const onFocusIn = event => hold('focus', event.target.matches(':focus-visible'))
	// tabbing from the photo into its pager stays inside
	const onFocusOut = event => hold('focus', deckEl.value?.contains(event.relatedTarget) ?? false)
	const onVisibility = () => hold('hidden', document.visibilityState !== 'visible')

	onMounted(() => {
		if (!cycles) return
		document.addEventListener('visibilitychange', onVisibility)
		if (typeof IntersectionObserver === 'undefined') {
			hold('offscreen', false)
			return
		}
		observer = new IntersectionObserver(entries =>
			hold('offscreen', !entries.at(-1).isIntersecting)
		)
		observer.observe(deckEl.value)
	})

	onActivated(() => hold('parked', false))
	onDeactivated(() => hold('parked', true))

	onBeforeUnmount(() => {
		clearTimeout(timer)
		observer?.disconnect()
		document.removeEventListener('visibilitychange', onVisibility)
	})
</script>

<style scoped lang="scss">
	@use 'sass:list';

	// pager squares: a pixel dot inside a thumb-sized hit area
	$page-dot: 6px;
	$page-hit: 1.1rem;
	// the frame: a staircase of $corner-steps cells cut into each corner, around a $ring-px ring
	$corner-step: 4px;
	$corner-steps: 3;
	$ring-px: 2px;
	// on a phone the photo sits beside its caption, at about half the column
	$row-photo: min(9.5rem, 46%);
	// the air either side of the caption, so it keeps clear of the photo and still centres on the free space
	$row-gap: 1rem;
	// off Departure Mono's 11px grid on purpose: 11px is lost under a 16px name, 22px outranks it
	$detail-size: 14px;

	// A clip-path polygon with a pixel staircase cut into each corner, traced clockwise from the
	// top-left corner's left edge; the other corners mirror it.
	@function stepped($step, $count) {
		$corner: list.append((), 0px ($count * $step), comma);
		@for $k from 0 through $count - 1 {
			$corner: list.append($corner, (($k + 1) * $step) (($count - $k) * $step), comma);
			$corner: list.append($corner, (($k + 1) * $step) (($count - $k - 1) * $step), comma);
		}
		$points: ();
		$last: list.length($corner);
		@each $x, $y in $corner {
			$points: list.append($points, $x $y, comma);
		}
		@for $i from $last through 1 {
			$p: list.nth($corner, $i);
			$points: list.append($points, calc(100% - #{list.nth($p, 1)}) list.nth($p, 2), comma);
		}
		@each $x, $y in $corner {
			$points: list.append($points, calc(100% - #{$x}) calc(100% - #{$y}), comma);
		}
		@for $i from $last through 1 {
			$p: list.nth($corner, $i);
			$points: list.append($points, list.nth($p, 1) calc(100% - #{list.nth($p, 2)}), comma);
		}
		@return polygon($points);
	}

	.deck {
		margin: 0;
	}

	// a thin pixel ring with stepped corners; a deck that cycles lifts a step on hover
	.deck__frame {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: 1;
		box-sizing: border-box;
		padding: 0;
		border: 0;
		background: rgba($white, 0.25);
		clip-path: stepped($corner-step, $corner-steps);
		transition: transform 0.2s steps(2, end);

		&:is(button):hover,
		&:focus-visible {
			background: rgba($yellow, 0.6);
			transform: translateY(-2px);
		}
	}

	// opaque backing inside the ring, so a crossfade never shows the ring colour through the photos
	.deck__frame::before {
		content: '';
		position: absolute;
		inset: $ring-px;
		background: $black;
		clip-path: stepped($corner-step, $corner-steps);
	}

	// square crops fill the ring; only the active photo shows, stepped-crossfaded
	.deck__photo {
		position: absolute;
		inset: $ring-px;
		width: calc(100% - #{2 * $ring-px});
		height: calc(100% - #{2 * $ring-px});
		object-fit: cover;
		clip-path: stepped($corner-step, $corner-steps);
		opacity: 0;
		transition: opacity 0.35s steps(5, end);
	}

	.deck__photo.is-active {
		opacity: 1;
	}

	.deck__pager {
		display: flex;
		justify-content: center;
		margin-top: 0.35rem;
	}

	.deck__page {
		display: grid;
		place-items: center;
		width: $page-hit;
		height: $page-hit;
		padding: 0;
		border: 0;
		background: none;

		&::before {
			content: '';
			width: $page-dot;
			height: $page-dot;
			background: rgba($white, 0.22);
		}

		&:hover::before {
			background: rgba($white, 0.6);
		}

		&:focus-visible {
			outline: 2px solid $yellow;
			outline-offset: -2px;
		}
	}

	// the showing photo, in the gold the site marks "you are here" with
	.deck__page[aria-current='true']::before {
		background: $yellow;
		box-shadow: 0 0 6px 1px rgba($yellow, 0.55);
	}

	.deck__caption {
		margin-top: 0.35rem;
		font-family: $font-pixel;
		font-size: px8(2);
		text-align: center;
		color: rgba($white, 0.85);
		text-shadow: 0 1px 4px rgba($black, 0.9);
	}

	// the detail sits a step under the name, so a closed range and an open one read as a pair
	.deck__detail {
		display: block;
		margin-top: 0.6rem;
		font-family: $font-terminal;
		font-size: $detail-size;
		color: $text-caption;
	}

	// with no name above it, the detail starts the caption
	.deck__detail:first-child {
		margin-top: 0;
	}

	// A full-width photo would split its story on a phone; as a row beside its name it heads it.
	@media (max-width: $breakpoint-mobile) {
		.deck--named {
			display: grid;
			grid-template-columns: $row-photo 1fr;
			align-items: center;
		}

		// centred in the free space beside the photo, and on the photo's row only, not the pager's
		.deck--named .deck__caption {
			grid-column: 2;
			grid-row: 1;
			margin-top: 0;
			padding-inline: $row-gap;
		}
	}

	// photo swaps become instant cuts
	@media (prefers-reduced-motion: reduce) {
		.deck__photo {
			transition: none;
		}
	}
</style>
