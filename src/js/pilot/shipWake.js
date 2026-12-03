// The player's departure-day morning (SHIP_WAKE): the bed in cabin 4, and the camera while the player wakes in it.
// Black at first, Hermes's good morning in the dark, then the eyes open through the pixel pass's focus; the mouse
// turns the head on the pillow; a walk key gets up, sat on the edge then standing, and hands the camera to the walk.

import {
	BoxGeometry,
	Euler,
	Group,
	Mesh,
	MeshStandardMaterial,
	PointLight,
	Quaternion,
	Vector3,
} from 'three'
import { prefersReducedMotion } from '../../composables/usePrefersReducedMotion.js'
import { SHIP_WAKE } from '../../constants/game/shipWake.js'
import { WALK, WALK_KEYS } from '../../constants/intro/walk.js'
import { paletteHex } from '../../constants/palette.js'
import { clamp, smoothstep } from '../math.js'
import { floorAt } from './shipInterior.js'

const { bed, lamp, lie, sit, stand, riseS, sitAt, open, hermesAt } = SHIP_WAKE
const OPEN_S = open.at(-1)[0]
const MOVES = ['forward', 'back', 'strafeLeft', 'strafeRight', 'turnLeft', 'turnRight'].flatMap(
	key => WALK_KEYS[key]
)
const euler = new Euler(0, 0, 0, 'YXZ')
// the camera's turn at the walk's pitch and heading
const facing = (pitch, heading, into = new Quaternion()) =>
	into.setFromEuler(euler.set(pitch, Math.PI - heading, 0))
const eyeAt = ([x, z], eye) => new Vector3(x, floorAt(x, z) + eye, z)
// the walk where the player stands up, beside the bed (its x mirrored, as the walk's)
export const STAND = { x: -stand.at[0], z: stand.at[1], heading: stand.heading }

// the bed, its parts boxes over the floor, the sleeper's shape under its blanket, the cabin's light, and its footprint
function buildBed() {
	const { x, z, frame, mattress, pillow, blanket, sleeper, colors } = bed
	const mid = (x[0] + x[1]) / 2
	const floor = floorAt(mid, (z[0] + z[1]) / 2)
	const group = new Group()
	const body = new Group()
	const box = (color, [x0, x1], [y0, y1], [z0, z1], into = group) => {
		const mesh = new Mesh(
			new BoxGeometry(x1 - x0, y1 - y0, z1 - z0),
			new MeshStandardMaterial({ color: paletteHex(colors[color]), roughness: 0.9 })
		)
		mesh.position.set((x0 + x1) / 2, floor + (y0 + y1) / 2, (z0 + z1) / 2)
		into.add(mesh)
	}
	const across = wide => [mid - wide / 2, mid + wide / 2]
	const top = frame + mattress.thick
	const head = z[0] + pillow.inset
	const cover = [z[0] + blanket.from, z[1] + blanket.over]
	const side = x[1] + blanket.over
	box('frame', x, [0, frame], z)
	box('mattress', [x[0], x[1] - mattress.inset], [frame, top], [z[0], z[1] - mattress.inset])
	box(
		'pillow',
		[x[0] + pillow.inset, x[1] - pillow.inset],
		[top, top + pillow.thick],
		[head, head + pillow.long]
	)
	box('blanket', [x[0], side], [top, top + blanket.thick], cover)
	box('blanket', [side - blanket.thick, side], [top - blanket.drape, top], cover)
	box(
		'fold',
		[x[0], side],
		[top + blanket.thick, top + 2 * blanket.thick],
		[cover[0], cover[0] + blanket.fold]
	)
	const over = top + blanket.thick
	const [wide, high, long] = sleeper.torso
	const hips = cover[0] + blanket.fold + long
	box('blanket', across(wide), [over, over + high], [cover[0] + blanket.fold, hips], body)
	box(
		'blanket',
		across(sleeper.legs[0]),
		[over, over + sleeper.legs[1]],
		[hips, z[1] - sleeper.toes],
		body
	)
	const light = new PointLight(paletteHex(lamp.color), lamp.intensity, lamp.distance)
	light.position.set(lamp.at[0], floorAt(...lamp.at) + lamp.above, lamp.at[1])
	group.add(body, light)
	return { group, body, footprint: { x, z } }
}

// `eye` the standing eye's height; `hermes` says the good morning
export function createWake({ eye, hermes }) {
	const still = prefersReducedMotion()
	const { group, body, footprint } = buildBed()
	const poses = {
		lie: eyeAt(lie.at, lie.eye),
		sit: eyeAt(sit.at, sit.eye),
		stand: eyeAt(stand.at, eye),
	}
	const sat = facing(sit.pitch, sit.heading)
	const standing = facing(0, stand.heading)
	const head = { yaw: lie.rest[0], pitch: lie.rest[1] }
	let clock = 0
	let said = false
	// s since the player got up; below 0, still lying
	let rising = -1
	let up = false
	// the camera as the player got up, the head still turned
	const from = new Quaternion()

	const state = () => {
		if (up) return null
		if (rising >= 0) return 'rising'
		return still || clock >= OPEN_S ? 'lying' : 'opening'
	}

	// the pixel pass's focus: [cells to a block, light]
	function focus() {
		if (up || still || clock >= OPEN_S) return [1, 1]
		const i = open.findIndex(([s]) => s > clock)
		const [[s0, l0, c0], [s1, l1, c1]] = [open[i - 1], open[i]]
		const t = (clock - s0) / (s1 - s0)
		return [Math.round(c0 + (c1 - c0) * t), l0 + (l1 - l0) * t]
	}

	// up beside the bed, the walk taking over there
	function finish(walk) {
		if (up) return
		up = true
		Object.assign(walk, STAND, { pitch: 0 })
	}

	// the camera while the player wakes; false once they are up, the walk's to move
	function frame(dt, [dx, dy], keys, camera, walk) {
		if (up) return false
		clock += dt
		if (!said && clock >= hermesAt) {
			said = true
			hermes()
		}
		if (rising < 0) {
			head.yaw = clamp(head.yaw + dx * WALK.lookRad, -lie.yaw, lie.yaw)
			head.pitch = clamp(head.pitch - dy * WALK.lookRad, ...lie.pitch)
			camera.position.copy(poses.lie)
			facing(head.pitch, lie.heading + head.yaw, camera.quaternion)
			if (state() === 'lying' && MOVES.some(key => keys.has(key))) {
				rising = 0
				from.copy(camera.quaternion)
				body.visible = false
			}
			return true
		}
		rising += dt
		const t = still ? 1 : rising / riseS
		if (t >= 1) {
			finish(walk)
			return false
		}
		// lying to sat on the edge, then sat to standing, each leg eased in and out
		const [a, b, qa, qb, k] =
			t < sitAt
				? [poses.lie, poses.sit, from, sat, t / sitAt]
				: [poses.sit, poses.stand, sat, standing, (t - sitAt) / (1 - sitAt)]
		const s = smoothstep(k)
		camera.position.lerpVectors(a, b, s)
		camera.quaternion.slerpQuaternions(qa, qb, s)
		return true
	}

	return { bed: group, footprint, state, focus, frame, finish }
}
