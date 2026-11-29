<template>
	<!-- HERMES-8's boot log: each check printed with the time it started once its share of the boot starts, a
	     spinner while it runs, its reading typed in once it lands; the sync bar and its share last. On the
	     game's cell throughout, centred on whole cells. -->
	<div ref="panel" class="checks" :style="panelStyle" aria-hidden="true">
		<div class="checks__head">{{ GAME_BOOT.head }}</div>
		<div
			v-for="([system, reading], i) in rows"
			:key="system"
			class="checks__row"
			:class="{ 'checks__row--wait': i > landed }"
		>
			<span class="checks__stamp">{{ i > landed ? '' : stamp(i) }}</span>
			<span>{{ system }}</span>
			<span class="checks__lead" />
			<span v-if="i < landed" class="checks__reading">{{ reading.slice(0, typed[i]) }}</span>
			<span v-else class="checks__spin" />
		</div>
		<div class="checks__row">
			<span class="checks__stamp" />
			<span>{{ GAME_BOOT.sync }}</span>
			<span class="checks__bar">
				<i
					v-for="n in L.cells"
					:key="n"
					class="checks__cell"
					:class="{
						'checks__cell--on': n <= fill * L.cells,
						'checks__cell--next': n === Math.floor(fill * L.cells) + 1,
					}"
				/>
			</span>
			<span class="checks__share">{{ share }}</span>
		</div>
	</div>
</template>

<script setup>
	import { computed, onMounted, ref, watch } from 'vue'
	import { useRafThrottle } from '@/composables/useRafThrottle'
	import { useTypewriter } from '@/composables/useTypewriter'
	import { useWindowListener } from '@/composables/useWindowListener'
	import { GAME_BOOT_LOOK as L } from '@/constants/game/boot'
	import { GAME_BOOT } from '@/data/gameIntro'

	const props = defineProps({
		// the boot's share shown, 0..1
		fill: { type: Number, required: true },
		// whose checks run: a key of GAME_BOOT.checks; fixed for the loader's life
		screen: { type: String, required: true },
	})

	const rows = GAME_BOOT.checks[props.screen]
	const born = performance.now()
	// ms after the loader came up that each check landed: the next one starts then
	const landedAt = ref([])
	const typers = rows.map(() => useTypewriter({ delayMs: 0, charMs: L.charMs }))
	const typed = computed(() => typers.map(typer => typer.shown.value))
	const landed = computed(() => Math.min(rows.length, Math.floor(props.fill * rows.length)))

	watch(
		landed,
		count => {
			for (let i = landedAt.value.length; i < count; i++) {
				landedAt.value.push(performance.now() - born)
				typers[i].start(rows[i][1].length)
			}
		},
		{ immediate: true }
	)

	// a kernel log's stamp: seconds since the loader came up, to the millisecond, padded to one width
	const stamp = i => `[${((i ? landedAt.value[i - 1] : 0) / 1000).toFixed(3).padStart(7)}]`
	const share = computed(() => `${String(Math.floor(props.fill * 100)).padStart(3, '0')}%`)

	// centred on whole cells, so no glyph straddles a pixel
	const panel = ref(null)
	const at = ref([0, 0])
	const panelStyle = computed(() => ({
		'--cell': `${L.cell}px`,
		'--spin-s': `${L.spinS}s`,
		left: `${at.value[0]}px`,
		top: `${at.value[1]}px`,
	}))
	const snap = v => Math.floor(v / L.cell) * L.cell
	function place() {
		const box = panel.value
		const frame = box.offsetParent
		at.value = [
			snap((frame.clientWidth - box.offsetWidth) / 2),
			snap((frame.clientHeight - box.offsetHeight) / 2),
		]
	}
	useWindowListener('resize', useRafThrottle(place))
	onMounted(place)
</script>

<style scoped lang="scss">
	@use 'palette:' as palette;

	// Departure Mono's em in its own pixels: at this many cells a glyph pixel is one cell
	$glyph: 11;
	// the panel in cells: a stamp of 9 glyphs (8 cells each with the spacing), the sync label, 14 bar cells of
	// 9 a cell apart and the share, 4 cells between each
	$panel: 287;
	$row: 14;

	@function cells($n) {
		@return calc(var(--cell) * #{$n});
	}

	// a lit cell: a bright top row, the body, a shaded base
	@function led($top, $body, $base) {
		@return linear-gradient($top 0 var(--cell), $body var(--cell) cells(5), $base cells(5));
	}

	// the terminal's voice on the game's cell, a ship's console rather than the site's mark
	.checks {
		position: absolute;
		width: cells($panel);
		// #app centres its text
		text-align: left;
		font-family: $font-terminal;
		font-size: cells($glyph);
		letter-spacing: var(--cell);
		text-transform: uppercase;
		color: palette.$silver;
	}

	.checks__head {
		margin-bottom: cells(4);
		line-height: cells($row);
		color: palette.$ember;
	}

	.checks__row {
		display: flex;
		align-items: center;
		gap: cells(4);
		height: cells($row);
		line-height: cells($row);
	}

	// a check not started yet keeps its line, so the panel never shifts
	.checks__row--wait {
		visibility: hidden;
	}

	.checks__stamp {
		width: cells(72);
		flex: none;
		white-space: pre;
		color: palette.$rime;
	}

	// square dots a cell each, on the glyphs' bottom row
	.checks__lead {
		flex: 1;
		align-self: flex-start;
		height: var(--cell);
		margin-top: cells(10);
		background: linear-gradient(90deg, palette.$frost var(--cell), transparent 0) 0 0 / cells(3)
			var(--cell) repeat-x;
	}

	.checks__reading,
	.checks__spin {
		color: palette.$ember;
	}

	// the check in flight: a stepped turn, one glyph a quarter
	.checks__spin::before {
		content: '|';
		animation: spin var(--spin-s) steps(1, end) infinite;
	}

	@keyframes spin {
		25% {
			content: '/';
		}
		50% {
			content: '-';
		}
		75% {
			content: '\\';
		}
	}

	.checks__bar {
		display: flex;
		gap: var(--cell);
	}

	.checks__cell {
		width: cells(9);
		height: cells(6);
		background: led(palette.$gun, palette.$graphite, palette.$iron);
	}

	.checks__cell--on {
		background: led(palette.$glow, palette.$ember, palette.$brass);
	}

	// the cell the load is in, half lit
	.checks__cell--next {
		background: led(palette.$ember, palette.$brass, palette.$iron);
	}

	.checks__share {
		margin-left: auto;
	}

	@media (prefers-reduced-motion: reduce) {
		.checks__spin::before {
			animation: none;
		}
	}
</style>
