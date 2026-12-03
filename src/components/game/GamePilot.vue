<template>
	<!-- A three.js scene walked in first person on the art grid: HERMES-8 on departure day, or the corridor
	     rebuilt, to judge rigged characters in the game's pixel look. -->
	<div class="pilot">
		<canvas ref="canvas" class="pilot__canvas" aria-hidden="true" />
		<GameBoot
			:progress="bootProgress"
			:ceiling="bootCeiling"
			:done="!booting"
			:screen="scene"
		/>
		<p v-if="hint" class="pilot__hint">{{ hint }}</p>
	</div>
</template>

<script setup>
	import { ref } from 'vue'
	import { useArtCanvas } from '@/composables/useArtCanvas'
	import { useWindowListener } from '@/composables/useWindowListener'
	import GameBoot from './GameBoot.vue'
	import { createCorridorPilot } from '@/js/pilot/corridorPilot'
	import { createShipLab } from '@/js/pilot/shipLab'
	import { PILOT } from '@/constants/game/pilot'
	import { WALK_KEYS } from '@/constants/intro/walk'
	import { INTRO_WAKE_HINT, INTRO_WALK_HINT } from '@/data/gameIntro'

	const props = defineProps({ scene: { type: String, required: true } })

	// each scene by the param that opens it (GAME_SCENES)
	const SCENES = { pilot: createCorridorPilot, ship: createShipLab }
	const canvas = ref(null)
	// the words under the scene: how to get up while lying awake, how to walk till the player first moves
	const hint = ref(null)
	const WAKING = { opening: null, lying: INTRO_WAKE_HINT, rising: null }
	const input = { keys: new Set(), turn: [0, 0] }
	const pilot = SCENES[props.scene]()
	// the walk's keys, and any the scene adds of its own
	const WALKING = new Set([...Object.values(WALK_KEYS).flat(), ...(pilot.keys ?? [])])

	const { booting, bootProgress, bootCeiling } = useArtCanvas(canvas, {
		webgl2: true,
		bootWeights: pilot.boot,
		cellPx: () => PILOT.cellPx,
		build: pilot.build,
		resize: pilot.resize,
		release: pilot.release,
		frame(dt) {
			const waking = pilot.waking?.()
			hint.value = waking ? WAKING[waking] : pilot.walk.moved ? null : INTRO_WALK_HINT
			return pilot.frame(dt, input)
		},
	})

	// a click takes the mouse for looking, Esc gives it back
	const locked = () => document.pointerLockElement === canvas.value
	useWindowListener('pointerdown', e => {
		if (e.target === canvas.value && !locked())
			canvas.value.requestPointerLock()?.catch?.(() => {})
	})
	useWindowListener('pointermove', e => {
		if (!locked()) return
		input.turn[0] += e.movementX
		input.turn[1] += e.movementY
	})
	useWindowListener(
		'keydown',
		e => {
			if (!WALKING.has(e.code)) return
			input.keys.add(e.code)
			e.preventDefault()
		},
		// not passive: the arrows must not also scroll
		{}
	)
	useWindowListener('keyup', e => input.keys.delete(e.code))
	useWindowListener('blur', () => input.keys.clear())
</script>

<style scoped lang="scss">
	@use '@/styles/flyby' as *;

	.pilot {
		position: fixed;
		inset: 0;
		background: $black;
		overflow: hidden;
	}

	// sized by useArtCanvas: whole device pixels per art pixel
	.pilot__canvas {
		position: fixed;
		display: block;
		image-rendering: pixelated;
	}

	.pilot__hint {
		position: fixed;
		left: 50%;
		bottom: 9vh;
		margin: 0;
		translate: -50% 0;
		font-family: $font-pixel;
		font-size: $type-prose-sm;
		letter-spacing: 1px;
		white-space: nowrap;
		color: $flyby-ink;
		pointer-events: none;
		@include flyby-shadow;
	}
</style>
