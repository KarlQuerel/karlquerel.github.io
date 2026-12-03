// The player's departure-day morning (dev only, the ship lab): asleep in the bed in cabin 4, Hermes's good morning in
// the dark, the eyes opening, a key to get up. Metres in the ship's frame (SHIP_LAYOUT); a heading in rad as the
// walk's, 0 toward the nose.

const QUARTER = Math.PI / 2

export const SHIP_WAKE = {
	// the bed against the outer wall, head aft, over the hallway kit's foot bar: `x`, `z` its extent; heights over
	// the floor
	bed: {
		x: [-12.18, -11.18],
		z: [-13.88, -11.88],
		frame: 0.42,
		mattress: { thick: 0.14, inset: 0.02 },
		pillow: { long: 0.4, thick: 0.1, inset: 0.08 },
		// the blanket from `from` m off the head end to past the foot, `drape` m down the open side, its turned-down
		// edge `fold` m long
		blanket: { from: 0.75, thick: 0.04, over: 0.03, drape: 0.24, fold: 0.16 },
		// the sleeper's shape under the blanket till they get up: the torso [wide, high, long] from the fold, the legs
		// [wide, high] on to `toes` m short of the foot
		sleeper: { torso: [0.5, 0.15, 0.62], legs: [0.36, 0.1], toes: 0.14 },
		colors: {
			frame: 'iron',
			mattress: 'rime',
			pillow: 'chalk',
			blanket: 'lapis',
			fold: 'chalk',
		},
	},
	// the cabin's ceiling light, so the bed reads indoors (the ship lab lights only from outside): `above` the floor at
	// `at`, reaching `distance` m
	lamp: { color: 'glow', intensity: 3, distance: 3.5, at: [-10.45, -12.3], above: 1.9 },
	// lying on the pillow, looking down the bed toward `heading`: the head turns `yaw` either way (toward the room
	// below 0) and tips from `pitch[0]` (down at the blanket) to `pitch[1]` (up at the ceiling), resting at `rest`
	// [yaw, pitch]
	lie: {
		at: [-11.68, -13.5],
		eye: 0.8,
		heading: 0,
		yaw: 0.9,
		pitch: [-0.45, 1.45],
		rest: [-0.35, 0.12],
	},
	// up over `riseS` s: sat on the bed's edge facing the room `sitAt` of the way, then standing beside it
	sit: { at: [-11.3, -12.7], eye: 1.3, heading: -QUARTER, pitch: -0.35 },
	stand: { at: [-10.55, -12.55], heading: -1.42 },
	riseS: 1.8,
	sitAt: 0.55,
	// the eyes opening, keys [s, light, cells]: light 0 (black) to 1, the picture in blocks `cells` cells wide,
	// sharpening to one; a blink on the way. Hermes speaks `hermesAt` s in, in the dark
	open: [
		[0, 0, 24],
		[0.9, 0, 24],
		[1.5, 0.6, 12],
		[1.9, 0.25, 12],
		[2.8, 1, 4],
		[3.6, 1, 1],
	],
	hermesAt: 0.3,
}
