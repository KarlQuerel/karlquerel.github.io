<template>
	<section id="top" ref="trackRef" class="journey" :style="trackStyle">
		<PlanetStage :cam="cam" :spin="spin" :light-yaw="lightYaw" :haze="haze" />
		<!-- the journey's line: takes the camera sampler, not the camera, to aim its dive where the planet will be -->
		<JourneyRoute ref="routeRef" :cam-at="camAt" />
		<JourneyRail :active="activeStop" :style="railStyle" />

		<!-- Chrome that rides the whole flight once the hero has gone by: the name and a
		     way to the far end of the journey. How far along you are is the rail's, on the left. -->
		<div class="journey__chrome" :style="chromeStyle">
			<RouterLink class="journey__mark" :style="markStyle" :to="JOURNEY_STOPS[0].to">
				<span>{{ firstWords }}</span>
				<span>{{ lastWord }}</span>
			</RouterLink>
			<RouterLink class="journey__cta" :style="ctaStyle" :to="JOURNEY_STOPS.at(-1).to">
				{{ JOURNEY_STOPS.at(-1).label }}
			</RouterLink>
			<RouterLink
				class="journey__cta journey__cta--game"
				:style="ctaStyle"
				:to="GAME_LINK.to"
			>
				{{ GAME_LINK.label }}
			</RouterLink>
		</div>

		<!-- Departure: the destination a distant dot below the name, the first stretch of scroll flying at it. -->
		<header class="journey__hero">
			<!-- the flight: the mote field runs past behind the name, both projected
			     from the same camera, both vanishing at the frame's centre -->
			<div class="journey__flight" :style="flightStyle">
				<FlightDust :travel="travel" :fade="dust" :lean="pointer" :surge="surge" />
				<!-- the ground we leave from, dropping away as the flight lifts over it -->
				<DepartureRidge
					:travel="travel"
					:pass="pass"
					@progress="boot.report"
					@ready="boot.finish"
				/>
				<div class="journey__lockup" :style="flybyStyle">
					<HeroTitle
						:name="HOME_LANDING.name"
						:first-words="firstWords"
						:last-word="lastWord"
						:role="HOME_LANDING.label"
						:cue="HOME_LANDING.scrollHint"
						:bare="plateBare"
						:hover="titleHover"
						@axis="onAxis"
					/>
				</div>
			</div>
		</header>

		<section id="work" ref="workRef" class="journey__station journey__station--work">
			<!-- the heading sits in the scene: the planet's limb crosses it -->
			<header class="journey__station-head" data-lean :style="stationStyle">
				<p class="journey__kicker">{{ kicker(1) }}</p>
				<PageTitle
					tag="h2"
					:lead="ABOUT_HEADINGS.work.lead"
					:accent="ABOUT_HEADINGS.work.accent"
				/>
			</header>
			<div class="journey__station-body" data-lean :style="stationStyle"><AboutWork /></div>
		</section>

		<section id="life" ref="lifeRef" class="journey__station journey__station--life">
			<header class="journey__station-head" data-lean :style="stationStyle">
				<p class="journey__kicker">{{ kicker(2) }}</p>
				<PageTitle
					tag="h2"
					:lead="ABOUT_HEADINGS.life.lead"
					:accent="ABOUT_HEADINGS.life.accent"
				/>
			</header>
			<div class="journey__station-body" data-lean :style="stationStyle"><AboutLife /></div>
		</section>

		<!-- Arrival: entry over the horizon carries the contact portals. -->
		<div ref="arrivalRef" class="journey__arrival">
			<JourneyArrival :progress="arrivalProgress" />
			<!-- nav target at the end of the approach, where the portals are live -->
			<div id="contact" class="journey__contact-anchor" />
		</div>
	</section>
</template>

<script setup>
	import {
		computed,
		onActivated,
		onBeforeUnmount,
		onDeactivated,
		onMounted,
		ref,
		watch,
	} from 'vue'
	import { RouterLink } from 'vue-router'
	import { ARRIVAL, CAMERA, CAMERA_PORTRAIT, HERO_FLYBY, JOURNEY } from '@/constants/journey'
	import { GAME_LINK, JOURNEY_STOPS } from '@/constants/navigation'
	import { ABOUT_HEADINGS } from '@/data/about'
	import { HOME_LANDING } from '@/data/heroLines'
	import { clamp01, ramp, riseFall, smoothstep } from '@/js/math'
	import { cameraSampler, camKeyframes, flown, skyZoom, textSpan } from '@/js/journeyCamera'
	import { useBackdropCover } from '@/composables/useBackdropCover'
	import { useBackdropWarp } from '@/composables/useBackdropWarp'
	import { useBoot } from '@/composables/useBoot'
	import { useGlide } from '@/composables/useGlide'
	import { usePointerParallax } from '@/composables/usePointerParallax'
	import { useRafThrottle } from '@/composables/useRafThrottle'
	import { useScrollSections } from '@/composables/useScrollSections'
	import { useWindowListener } from '@/composables/useWindowListener'
	import AboutLife from './AboutLife.vue'
	import AboutWork from './AboutWork.vue'
	import DepartureRidge from './DepartureRidge.vue'
	import FlightDust from './FlightDust.vue'
	import HeroTitle from './HeroTitle.vue'
	import JourneyArrival from './JourneyArrival.vue'
	import JourneyRail from './JourneyRail.vue'
	import JourneyRoute from './JourneyRoute.vue'
	import PageTitle from './PageTitle.vue'
	import PlanetStage from './PlanetStage.vue'

	// named so App.vue's <KeepAlive> keeps the built page across navigation
	defineOptions({ name: 'HomeJourney' })

	const trackRef = ref(null)

	// the shell's boot (App.vue) waits on the departure's cut; the landing reports it
	const boot = useBoot()
	const workRef = ref(null)
	const lifeRef = ref(null)
	const arrivalRef = ref(null)
	const routeRef = ref(null)

	const { pointer } = usePointerParallax(trackRef)
	const { progress, sync } = useScrollSections(trackRef)
	// the scene flies on a glide behind the scroll; the page's own text and rail stay on the raw one
	const { value: glided, snap } = useGlide(progress)

	// layout constants exposed to the stylesheet, so SCSS carries no hardcoded twins
	const trackStyle = {
		'--leg': `${JOURNEY.legVh}vh`,
		'--leg-hero': `${JOURNEY.heroLegVh}vh`,
		'--leg-dive': `${JOURNEY.diveLegVh}vh`,
		'--arrival-runway': `${ARRIVAL.runwayVh}vh`,
	}

	// A station is named the way the rail counts it: its number and the label the rail already carries.
	const kicker = i => `${String(i).padStart(2, '0')} · ${JOURNEY_STOPS[i].label}`

	// The two words the camera flies between: everything but the last, then the last.
	const nameWords = HOME_LANDING.name.split(' ')
	const firstWords = nameWords.slice(0, -1).join(' ')
	const lastWord = nameWords.at(-1)
	const portrait = ref(false)

	// the station's heading and prose answer the cursor as one plane, the nearest layer (JOURNEY.parallax)
	const stationStyle = { '--depth': JOURNEY.parallax.station }

	// Where the corridor sits from the lockup's centre (px) — HeroTitle measures it and hands it up.
	const axis = ref({ x: 0, y: 0 })
	const onAxis = next => (axis.value = next)

	// camera keyframes in scrolled-px space, measured from the real section layout
	const dims = ref({ trackH: 0, vh: 0, arrivalTop: 0, arrivalRun: 0 })
	const camTrack = ref([])
	const stops = ref([])
	// Where each corner of the chrome stands off: a station whose copy runs under it (a phone's
	// full-width column) is text on text. Spans in track px, from the station reaching the corner to its
	// leaving it; measured, so a desktop column clear of every corner never stands one off.
	const standOff = ref({ cta: [], mark: [], rail: [] })
	const CORNERS = { cta: '.journey__cta', mark: '.journey__mark', rail: '.rail' }

	// A station's parts, judged apart: a title wide enough to run under a corner need not stand it
	// off the column below it, which may well be clear.
	const STATION_PARTS = ['.journey__station-head', '.journey__station-body']

	// the track size last measured at, so an observer echoing that same layout re-measures nothing
	let measuredAt = ''
	const trackSize = track => `${track.clientWidth}x${track.offsetHeight}`

	function measure() {
		const track = trackRef.value
		if (!track) return
		measuredAt = trackSize(track)
		const vh = window.innerHeight
		const trackTop = track.getBoundingClientRect().top
		const topOf = el => el.getBoundingClientRect().top - trackTop
		const bottomOf = el => topOf(el) + el.offsetHeight
		// portrait renders the vmin-sized globe far smaller — push the camera in
		portrait.value = vh > track.clientWidth
		const at = {
			vh,
			workTop: topOf(workRef.value),
			workBottom: bottomOf(workRef.value),
			lifeTop: topOf(lifeRef.value),
			lifeBottom: bottomOf(lifeRef.value),
			arrivalTop: topOf(arrivalRef.value),
		}
		// the arrival's runway: from its top reaching the frame's top to its foot reaching the bottom
		dims.value = {
			trackH: track.offsetHeight,
			vh,
			arrivalTop: at.arrivalTop,
			arrivalRun: arrivalRef.value.offsetHeight - vh,
		}
		// the departure flies through the name at the planet, then stations dock as they enter
		camTrack.value = camKeyframes(portrait.value ? CAMERA_PORTRAIT : CAMERA, at)
		// rail thresholds: a stop lights once its station crosses mid-viewport
		stops.value = [0, at.workTop, at.lifeTop, at.arrivalTop]
		const parts = [workRef.value, lifeRef.value].map(station =>
			STATION_PARTS.map(part => station.querySelector(part)).map(el => ({
				el,
				...textSpan(el),
			}))
		)
		standOff.value = Object.fromEntries(
			Object.entries(CORNERS).map(([corner, selector]) => {
				// a hidden corner (the name on a phone) measures as no box and stands off nothing
				const boxes = [...track.querySelectorAll(selector)]
					.map(el => el.getBoundingClientRect())
					.filter(box => box.width)
				if (!boxes.length) return [corner, []]
				const left = Math.min(...boxes.map(box => box.left))
				const right = Math.max(...boxes.map(box => box.right))
				const top = Math.min(...boxes.map(box => box.top))
				const bottom = Math.max(...boxes.map(box => box.bottom))
				const spans = parts.flatMap(station => {
					const under = station.filter(part => part.left < right && part.right > left)
					return under.length
						? [
								{
									from: topOf(under[0].el) - bottom,
									to: bottomOf(under.at(-1).el) - top,
								},
							]
						: []
				})
				return [corner, spans]
			})
		)
		// the route aims its dive through the camera just measured
		routeRef.value?.measure(track)
	}

	const toTrack = p => p * Math.max(0, dims.value.trackH - dims.value.vh)
	const scrolled = computed(() => toTrack(progress.value))
	const flight = computed(() => toTrack(glided.value))

	// how far down the arrival's runway the same scroll has come, 0 -> 1
	const arrivalProgress = computed(() =>
		clamp01((flight.value - dims.value.arrivalTop) / Math.max(1, dims.value.arrivalRun))
	)

	// Sampled at an arbitrary scroll: the route needs where the planet will be, not where it is.
	const sampler = computed(() => cameraSampler(camTrack.value))
	const camAt = s => sampler.value(s)

	const cam = computed(() => camAt(flight.value))
	// the planet keeps rolling for the whole trip; the camera's roll piles ground rush on top
	const spin = computed(() => (glided.value * JOURNEY.turns + cam.value.roll) * Math.PI * 2)

	// The sun holds still in the world while you orbit — the terminator advances.
	const lightYaw = computed(
		() => (glided.value * JOURNEY.sunTurns + cam.value.light) * Math.PI * 2
	)

	// how far through the pass we are; past 1 the words are gone but the flight carries on
	const pass = computed(() => flight.value / ((dims.value.vh || 1) * HERO_FLYBY.runVh))

	// The name stands on a plane `titleZ` ahead, so its scale is what closing that gap does.
	const passScale = computed(() => 1 / (1 - flown(clamp01(pass.value)) / HERO_FLYBY.titleZ))
	// bare plate through the gate - see HERO_FLYBY.bareFromScale
	const plateBare = computed(() => passScale.value >= HERO_FLYBY.bareFromScale)
	// the title answers the cursor through the opening of the pass only
	const titleHover = computed(() => passScale.value <= HERO_FLYBY.hover.maxScale)

	const flybyStyle = computed(() => {
		const scale = passScale.value
		const gone = ramp(scale, HERO_FLYBY.fadeFromScale, HERO_FLYBY.nearScale)
		return {
			// its share of the cursor's lean, divided back out of the scale so the porthole stays on the planet
			'--depth': (HERO_FLYBY.plateDepth / scale).toFixed(3),
			// the origin is the corridor, and the shift puts it on the frame's centre
			transformOrigin: `calc(50% + ${axis.value.x.toFixed(1)}px) calc(50% + ${axis.value.y.toFixed(1)}px)`,
			transform: `translate(${(-axis.value.x).toFixed(1)}px, ${(-axis.value.y).toFixed(1)}px) scale(${scale.toFixed(3)})`,
			opacity: (1 - smoothstep(gone)).toFixed(3),
			// past the pass it is a frame-filling layer with nothing in it
			visibility: gone < 1 ? null : 'hidden',
		}
	})

	// the motes ride this; past the end of the pass it carries on into the void
	const travel = computed(() => flown(Math.max(0, pass.value)))

	// the camera's own drift across the corridor, carrying motes and words together
	const flightStyle = computed(() => {
		const t = smoothstep(clamp01(pass.value))
		const x = (t * HERO_FLYBY.driftVw).toFixed(2)
		const y = (t * HERO_FLYBY.driftVh).toFixed(2)
		return { transform: `translate3d(${x}vw, ${y}vh, 0)` }
	})

	// The mote field: up as the flight starts, on through the pass, out again as the planet comes up.
	const dust = computed(() =>
		smoothstep(riseFall(pass.value, HERO_FLYBY.dustIn, HERO_FLYBY.dustFull, HERO_FLYBY.dustOut))
	)

	const surge = computed(() => {
		const { rise, full, fall } = HERO_FLYBY.surge
		return smoothstep(riseFall(pass.value, rise, full, fall))
	})

	// atmosphere thickens across the entry window
	const haze = computed(
		() => ARRIVAL.hazeMax * ramp(arrivalProgress.value, ARRIVAL.hazeStart, ARRIVAL.hazeEnd)
	)

	// once the veil is opaque the starfield is invisible — flag it so the backdrop stops paying for drift
	const covered = useBackdropCover()
	watch(haze, h => (covered.value = h >= 1), { immediate: true })

	// the sky zooms with the pass and holds there: easing back would read as flying backwards
	const warp = useBackdropWarp()
	const warpOf = () => skyZoom(pass.value)
	watch(pass, () => (warp.value = warpOf()), { immediate: true })

	const activeStop = computed(() => {
		let active = 0
		for (let i = 1; i < stops.value.length; i++) {
			if (scrolled.value >= stops.value[i] - dims.value.vh / 2) active = i
		}
		return active
	})

	// shown 0 -> 1, and out of the way entirely once it is gone
	const fade = shown => ({
		opacity: shown.toFixed(3),
		visibility: shown > 0.01 ? null : 'hidden',
	})

	// held back through the hero, then along for the rest of the trip
	const chromeStyle = computed(() =>
		fade(smoothstep(ramp(pass.value, HERO_FLYBY.chromeFrom, HERO_FLYBY.chromeTo)))
	)

	// how clear a corner is of the stations it stands off: 1 in the open, 0 with one under it
	const clearOf = corner => {
		const s = scrolled.value
		const run = (JOURNEY.standOffVh / 100) * dims.value.vh || 1
		let clearance = Infinity
		for (const span of standOff.value[corner]) {
			clearance = Math.min(clearance, Math.max(span.from - s, s - span.to))
		}
		return smoothstep(clamp01(clearance / run))
	}

	// The way out goes once the descent starts, so the last stretch is the atmosphere and nothing else.
	const ctaStyle = computed(() => {
		const there = smoothstep(
			ramp(arrivalProgress.value, ARRIVAL.ctaFadeStart, ARRIVAL.ctaFadeEnd)
		)
		return fade((1 - there) * clearOf('cta'))
	})
	const markStyle = computed(() => fade(clearOf('mark')))
	const railStyle = computed(() => fade(clearOf('rail')))

	// parked by KeepAlive the track is detached, and measures as a page of nothing
	let parked = false
	let resizeObserver = null
	const remeasure = useRafThrottle(() => parked || measure())
	useWindowListener('resize', remeasure)

	onMounted(() => {
		if (typeof ResizeObserver === 'undefined') return
		// content shifting under us (fonts, images, reveals) moves the stations
		resizeObserver = new ResizeObserver(() => {
			if (!parked && trackSize(trackRef.value) !== measuredAt) remeasure()
		})
		resizeObserver.observe(trackRef.value)
	})

	// shown (first mount included): scroll and measurements may be stale, and `covered` must be re-asserted
	onActivated(() => {
		parked = false
		measure()
		sync()
		snap()
		covered.value = haze.value >= 1
		warp.value = warpOf()
	})

	// away from the journey, the sky is somebody else's frame
	onDeactivated(() => {
		parked = true
		covered.value = false
		warp.value = 0
	})

	onBeforeUnmount(() => {
		resizeObserver?.disconnect()
		covered.value = false
		warp.value = 0
	})
</script>

<style scoped lang="scss">
	@use '@/styles/mixins' as *;

	// The flight's chrome: fixed to the frame, the wrapper carrying the fade so it all arrives together.
	.journey__chrome {
		position: fixed;
		inset: 0;
		z-index: $z-index-chrome;
		pointer-events: none;
	}

	// the site's own chip chrome (backless, keyline-carried) moved to the top corners
	.journey__mark,
	.journey__cta {
		@include pinned-chip;

		& {
			position: absolute;
			top: 0.6rem;
			bottom: auto;
			pointer-events: auto;
		}
	}

	// the hero lockup in miniature: the same two words, stacked flag-left
	.journey__mark {
		left: 0.6rem;
		right: auto;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5em;
	}

	// the game rides one rung under the way out — same chip, and it leaves with it
	.journey__cta--game {
		top: 2.9rem;
	}

	.journey {
		position: relative;
		width: 100%;
	}

	// Departure viewport: the destination planet (PlanetStage) waits in the lower half.
	.journey__hero {
		min-height: 100vh;
	}

	// The flight rides the viewport, not the page: the corridor holds still while the world moves past.
	.journey__flight {
		position: fixed;
		inset: 0;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
		// decorative once it is moving, and never in the way of the chrome
		pointer-events: none;
	}

	// its box is the name row alone, which puts the corridor on the box's own centre line
	.journey__lockup {
		position: relative;
		z-index: 2;
		padding: 0 1rem;
		// the name's own size — HeroTitle's own type inherits it
		font-size: px8(4);
		text-align: center;
	}

	// A hero should dominate on a big screen; whole steps, so it stays on-pixel.
	@media (min-width: #{$breakpoint-desktop}) {
		.journey__lockup,
		.journey__station-head :deep(.page-heading) {
			font-size: px8(8);
		}
	}

	// the leg margins are the empty travel between stations; head and body take their own depths
	.journey__station {
		position: relative;
		margin-top: var(--leg);
		// anchored jumps (#work, #life) land the heading at the usual title height, clear of the chrome
		scroll-margin-top: $page-pad-top;
	}

	// Over the stage, not behind it: a title the limb swallows is unread, so the keyline holds it off.
	.journey__station-head {
		position: relative;
		z-index: 1;
		max-width: min(64rem, 92vw);
		margin: 0 auto 2.5rem;
		padding: 1.75rem 1.5rem 2rem;
		text-align: center;
	}

	// the reading matter stays in front of the world
	.journey__station-body {
		position: relative;
		z-index: 1;
	}

	// WORK's timeline is the one body the route runs THROUGH rather than past, so it stands over the
	// cursor (JourneyRoute, z 3): a dart painted across an emblem and its year read as a blemish on the
	// art, not as a marker on the line. The rail lane either side of the nodes carries nothing, so the
	// dart still shows between them and only ever goes behind a badge, a tick or a flag.
	.journey__station--work .journey__station-body {
		z-index: 4;
	}

	// crossing a lit limb, the letters need holding off it from every side
	.journey__station-head :deep(.page-heading) {
		font-size: px8(4);
		@include pixel-keyline;
	}

	// A child's text-shadow replaces the inherited one, so the yellow word restates the border itself.
	.journey__station-head :deep(.page-heading__accent) {
		@include pixel-keyline;
	}

	// the beat's number and name, small against the display size above it
	.journey__kicker {
		margin: 0 0 1.2rem;
		font-family: $font-pixel;
		font-size: px8(1);
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: $yellow;
		@include pixel-keyline;
	}

	// the long departure leg: the whole approach from distant world to wall
	.journey__station--work {
		margin-top: var(--leg-hero);
		// shared reading column for the timeline (AboutWork reads these vars)
		--about-column: #{$about-column};
		--about-gutter: #{$about-gutter};
	}

	// the longer leg that carries the surface skim
	.journey__station--life {
		margin-top: var(--leg-dive);
	}

	.journey__arrival {
		position: relative;
		// above the planet stage, below nothing — the pin's content stacks inside
		z-index: 1;
		margin-top: var(--leg);
		// the sticky pin needs its viewport plus the whole approach runway
		height: calc(var(--arrival-runway) + 100vh);
	}

	.journey__contact-anchor {
		position: absolute;
		top: var(--arrival-runway);
	}

	@media (max-width: $breakpoint-mobile) {
		// A phone has room for one chip, and the way out is worth more than the name.
		.journey__mark {
			display: none;
		}

		// The stations run full-width here, so the chip trades padding, not glyphs, for the room:
		// Press Start 2P is crisp at 8/16/24 only, and one step down is a label, not a control.
		.journey__cta {
			padding: 0.4rem 0.6rem;
			color: rgba($white, 0.62);
		}

		// a thumb wants 44px; the chip's box is 31px, so the hit area grows past it on every side
		.journey__cta::after {
			content: '';
			position: absolute;
			inset: -0.4rem -0.5rem;
		}

		// clear of the way-out chip's grown hit area, which would otherwise swallow this rung's top
		.journey__cta--game {
			top: 3.5rem;
		}

		.journey__station--work {
			// tighter gutter for the smaller mobile badge
			--about-gutter: #{$about-gutter-mobile};
		}
	}
</style>
