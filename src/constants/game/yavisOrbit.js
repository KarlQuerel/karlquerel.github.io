// Yavis 667 from orbit, behind the ship (dev preview on /game?ship&at=yavis, until the wake has its own scene):
// the planet below, its red dwarf, two sister planets. Directions in the ship's frame (nose +z, y up) as `az`
// degrees from the nose toward +x and `el` degrees over the ship's level; all of it hangs at the sky's distance.

export const YAVIS_ORBIT = {
	param: 'at',
	value: 'yavis',
	// the ship's height over the ground, a share of the radius: the limb dips acos(1 / (1 + height)) below level
	height: 0.07,
	segments: [256, 128],
	// a little under the ship's level, just over the limb, so the ground under the ship is the dusk band's dark half
	// and the day side lies toward it; the corona drawn out to `reach` radii (`flare.reach` more at a flare's height)
	star: { az: -120, el: -4, radiusDeg: 1.4, age: 0.72, corona: 1, reach: 2.6 },
	// the ecliptic's line through the star
	sisters: [
		{ az: -106, el: -1.5, cells: 1.6, tone: 'chalk' },
		{ az: -151, el: -9.5, cells: 1, tone: 'rime' },
	],
	// the star's flare, again every `everyS`: up over `riseS`, held `holdS`, down over `fallS`; at its height the star
	// runs `heat` hot, its corona `corona` times out, the ship's light `light` times, the aurora `aurora` brighter
	flare: {
		everyS: 22,
		firstS: 6,
		riseS: 1.2,
		holdS: 0.8,
		fallS: 6,
		heat: 1,
		corona: 2.2,
		reach: 2.4,
		light: 1.8,
		aurora: 1.2,
	},
	// the star's light on the ship, and the void's fill with the ground's rust from below
	light: {
		sun: { color: 'amber', intensity: 3.2 },
		fill: { sky: 'rime', ground: 'rust', intensity: 1.1 },
	},
	// the ground's zones in degrees from the point under the star, their edges wandering by `wander` degrees
	zones: { salt: 30, desert: 68, band: 74, ice: 100, edge: 6, wander: [24, 8] },
	// the light on the ground stepped into five tones, `gain` times the sun's cosine, seams dithered over `seam`
	gain: 1.7,
	seam: 0.12,
	// the aurora: a ring `at` degrees round the magnetic pole (from the planet's middle; the ship sees the ground
	// within acos(1 / (1 + height)) of straight up), `width` wide, on the night side only
	aurora: { pole: { az: 0, el: 90 }, at: 15, width: 3, glow: 0.5 },
	// the ground seen edge-on past `from` (1 - cos² to the eye) goes over to the air's tones
	limb: { from: 0.965 },
	// the air past the limb in cells, inner band out: deep toward the star, thin on the night side
	air: {
		depth: 5,
		night: 0,
		wrap: 0.35,
		lineFrom: 0.25,
		seam: 0.35,
		bands: [
			['amber', 1],
			['flare', 1.2],
			['brick', 1.4],
			['garnet', 1.6],
		],
	},
}
