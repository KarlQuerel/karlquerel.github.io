// HERMES-8's drive ring (SHIP_RING): the emitter halo, its blade segments swept round from one section with a light
// in every gap, holding the ship by its wingtips in the gap latch's jaws.

import {
	BoxGeometry,
	BufferGeometry,
	DoubleSide,
	Group,
	Mesh,
	MeshStandardMaterial,
	Vector3,
} from 'three'
import { SHIP_RING } from '../../constants/game/shipRing.js'
import { paletteHex } from '../../constants/palette.js'
import { ramp, smoothstep } from '../math.js'

const { centre, radius, blade, breaks, gap, node, tip, taper, latch, key, step, paint } = SHIP_RING
const DEG = Math.PI / 180

// the point at angle `a`, `out` past the blade's middle and `along` toward the nose
const at = (a, out, along) =>
	new Vector3(
		centre[0] + Math.sin(a * DEG) * (radius + out),
		centre[1] + Math.cos(a * DEG) * (radius + out),
		centre[2] + along
	)

// a section's outline as [out, along] points, each with the role of the edge to the next
const box = (inner, outer, half, role) => [
	[[inner, -half], role],
	[[outer, -half], role],
	[[outer, half], role],
	[[inner, half], role],
]

// the blade: a lens of six faces, the seam down the outer one and the line of light down the inner one
function bladeSection({ width, depth, seam, line }) {
	const [h, q] = [depth / 2, width / 4]
	return [
		[[0, width / 2], 'blade'],
		[[h, q], 'blade'],
		[[h, seam / 2], 'seam'],
		[[h, -seam / 2], 'blade'],
		[[h, -q], 'blade'],
		[[0, -width / 2], 'blade'],
		[[-h, -q], 'blade'],
		[[-h, -line / 2], 'light'],
		[[-h, line / 2], 'blade'],
		[[-h, q], 'blade'],
	]
}

// `section` swept round from a0 to a1, scaled [out, along] by scale(t) and moved aft by aft(t) at t of the way;
// caps closes each end in a role's material (null leaves it open); paints each role in materials[role]
function sweep(
	section,
	a0,
	a1,
	materials,
	{ scale = () => [1, 1], aft = () => 0, caps = ['seam', 'seam'] } = {}
) {
	const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / step))
	const rings = Array.from({ length: n + 1 }, (_, i) => {
		const t = i / n
		const [out, along] = scale(t)
		return section.map(([[o, l]]) => at(a0 + (a1 - a0) * t, o * out, l * along - aft(t)))
	})
	const faces = new Map()
	const put = (role, ...points) => {
		const material = materials[role]
		if (!faces.has(material)) faces.set(material, [])
		faces.get(material).push(...points)
	}
	const k = section.length
	for (let j = 0; j < k; j++)
		for (let i = 0; i < n; i++) {
			const [a, b] = [rings[i][j], rings[i][(j + 1) % k]]
			const [c, d] = [rings[i + 1][(j + 1) % k], rings[i + 1][j]]
			put(section[j][1], a, b, c, a, c, d)
		}
	caps.forEach((role, end) => {
		if (!role) return
		const ring = rings[end * n]
		const middle = ring.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(k)
		for (let j = 0; j < k; j++) put(role, middle, ring[j], ring[(j + 1) % k])
	})
	const group = new Group()
	for (const [material, points] of faces) {
		const geometry = new BufferGeometry().setFromPoints(points)
		geometry.computeVertexNormals()
		group.add(new Mesh(geometry, material))
	}
	return group
}

export function buildRing() {
	// two-sided: the sweep's faces wind either way
	const lit = new MeshStandardMaterial({
		color: 0,
		emissive: paletteHex(paint.light),
		side: DoubleSide,
	})
	const materials = {
		blade: new MeshStandardMaterial({
			...paint.blade,
			color: paletteHex(paint.blade.color),
			side: DoubleSide,
		}),
		seam: new MeshStandardMaterial({
			...paint.seam,
			color: paletteHex(paint.seam.color),
			side: DoubleSide,
		}),
		light: lit,
	}
	const allLit = { blade: lit, seam: lit, light: lit }
	const section = bladeSection(blade)
	const lamp = bladeSection({
		...blade,
		width: blade.width * node[1],
		depth: blade.depth * node[0],
	})
	const jaw = box(
		-blade.depth / 2 - latch.reach,
		blade.depth / 2 + latch.proud,
		(blade.width * latch.width) / 2,
		'seam'
	)
	const half = b => (b === latch.at ? latch.gap : gap) / 2
	const tapered = t => taper.to.map(end => 1 - (1 - end) * smoothstep(ramp(t, taper.from, 1)))
	const swept = t => taper.sweep * smoothstep(ramp(t, taper.from, 1))
	const ring = new Group()
	for (const side of [1, -1]) {
		breaks.forEach((b, i) => {
			const last = i === breaks.length - 1
			const to = last ? tip : breaks[i + 1] - half(breaks[i + 1])
			const ends = last ? { scale: tapered, aft: swept, caps: ['seam', null] } : {}
			ring.add(sweep(section, side * (b + half(b)), side * to, materials, ends))
			if (b === latch.at)
				// a jaw from each segment end, closed on the wingtip
				for (const dir of [1, -1])
					ring.add(
						sweep(
							jaw,
							side * (b - dir * half(b)),
							side * (b - dir * latch.close),
							materials,
							{
								caps: ['seam', 'light'],
							}
						)
					)
			else if (b || side > 0)
				ring.add(
					sweep(lamp, side * (b - half(b)), side * (b + half(b)), allLit, {
						caps: ['light', 'light'],
					})
				)
		})
		const lock = new Mesh(new BoxGeometry(...key.size), materials.seam)
		lock.position.set(side * (key.tip + key.out), centre[1], centre[2])
		ring.add(lock)
	}
	return ring
}
