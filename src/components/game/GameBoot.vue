<template>
	<!-- The game's loader on the site's boot clock (BootCover), the site keeping its K: HERMES-8 booting on a
	     dark screen, running the checks of the screen that is loading. -->
	<BootCover
		class="game-boot"
		:progress="progress"
		:ceiling="ceiling"
		:done="done"
		@gone="emit('gone')"
	>
		<template #default="{ fill }">
			<BootChecks :fill="fill" :screen="screen" />
		</template>
	</BootCover>
</template>

<script setup>
	import BootCover from '@/components/BootCover.vue'
	import BootChecks from './BootChecks.vue'

	defineProps({
		progress: { type: Number, required: true },
		ceiling: { type: Number, required: true },
		done: { type: Boolean, required: true },
		// whose checks run: a key of GAME_BOOT.checks
		screen: { type: String, required: true },
	})

	// the cover has faded out and drawn its last
	const emit = defineEmits(['gone'])
</script>

<style scoped lang="scss">
	@use 'palette:' as palette;

	// a powered screen, not a sky: the ship's console before the scene is up
	.game-boot {
		--boot-ground: #{palette.$void};
	}
</style>
