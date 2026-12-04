// HERMES-8's drive ring (GDD): the emitter halo, held by the gap latch. Metres in the ship's frame (nose +z, y up,
// belly on y = 0); angles in degrees round the ring from its top toward +x, mirrored to -x.

export const SHIP_RING = {
	// its middle level with the wingtips (measured off the hull: x ±24.27, y 3.9, chord z -20..-16.4), the blade's
	// middle `radius` out
	centre: [0, 3.9, -18.2],
	radius: 25.1,
	// the blade's section: `width` along the ship, `depth` across; a dark `seam` down its outer face, a `line` of
	// light down its inner one
	blade: { width: 5, depth: 1.5, seam: 0.7, line: 0.44 },
	// a `gap` at each break, filled by a light `node` times the blade's section [depth, width], so it stands proud;
	// past the last break the blade tapers from `taper.from` of the way along to a point at `tip`, `taper.to` of its
	// section, swept `taper.sweep` aft
	breaks: [0, 45, 90, 135],
	gap: 4,
	node: [1.25, 1],
	tip: 157.5,
	taper: { from: 0.35, to: [0.1, 0.15], sweep: 5 },
	// the latch: the break `at` is `gap` wide; a jaw on each segment end, `width` of the blade's, standing `reach`
	// in from the blade and `proud` out of it, closes to `close` of the wingtip, its face lit
	latch: { at: 90, gap: 9, close: 0.55, width: 0.72, reach: 1.1, proud: 0.15 },
	// the key on each wingtip the jaws close on: `size` x, y, z, its middle `out` past the tip at x `tip`
	key: { size: [1.6, 0.42, 3.24], out: 0.2, tip: 24.27 },
	// the sweep's step round the ring
	step: 1.2,
	// the hull's own plating and dark tiles (SHIP_LAB.paint), and its lights
	paint: {
		blade: { color: 'silver', roughness: 0.5 },
		seam: { color: 'steel', roughness: 0.62 },
		light: 'glow',
	},
}
