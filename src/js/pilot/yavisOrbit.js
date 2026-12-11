// Yavis 667 from orbit (constants/game/yavisOrbit.js): the tidally locked planet below the ship, the red dwarf
// through the intro's star (shaders/intro/star.glsl) with its flares, two sister planets as points. All of it sits at
// the far plane on the light-in-the-air layer, so the ship stands in front and the creases never see it.

import {
	AlwaysDepth,
	BackSide,
	Group,
	Mesh,
	ShaderMaterial,
	SphereGeometry,
	Vector2,
	Vector3,
} from 'three'
import common from '../../shaders/intro/common.glsl?raw'
import { PILOT_BEAM } from '../../constants/game/pilot.js'
import { YAVIS_ORBIT } from '../../constants/game/yavisOrbit.js'
import { PALETTE } from '../../constants/palette.js'
import { paletteConsts } from '../intro/paletteSnap.js'
import { STAR_CHUNK } from '../intro/sky.js'

const Y = YAVIS_ORBIT
const Z = Y.zones
const A = Y.air
const num = v => (Number.isInteger(v) ? `${v}.0` : `${v}`)
const DEG = Math.PI / 180

// a direction in the ship's frame from degrees off the nose toward +x and over its level
export const bearing = ({ az, el }) =>
	new Vector3(
		Math.cos(el * DEG) * Math.sin(az * DEG),
		Math.sin(el * DEG),
		Math.cos(el * DEG) * Math.cos(az * DEG)
	)

// how far into the star's flare at `t`, 0..1
export function flareAt(t) {
	const f = Y.flare
	const s = t - f.firstS
	if (s < 0) return 0
	const k = s % f.everyS
	if (k < f.riseS) return Math.sin(((k / f.riseS) * Math.PI) / 2)
	if (k < f.riseS + f.holdS) return 1
	return Math.max(0, 1 - (k - f.riseS - f.holdS) / f.fallS) ** 2
}

// palette tones stored linear in 8 bits drift in the darks: alpha 1 lets the pass snap them back
const head = `
${paletteConsts(Object.keys(PALETTE))}
${common}
vec3 toLinear(vec3 c){ return mix(c/12.92, pow((c + 0.055)/1.055, vec3(2.4)), step(0.04045, c)); }`

// at the far plane: behind anything the ship scene draws, whatever the sphere's own size; each mesh draws over the
// last with a depth test that always passes (with the test off WebGL writes no depth, and the pass reads empty sky)
const vertex = `
varying vec3 vLocal;
varying vec3 vNormalW;
varying vec3 vNormalV;
varying vec3 vViewPos;
void main(){
  vLocal = position;
  vNormalW = normalize(mat3(modelMatrix)*normal);
  vNormalV = normalize(normalMatrix*normal);
  vec4 mv = modelViewMatrix*vec4(position, 1.0);
  vViewPos = mv.xyz;
  gl_Position = projectionMatrix*mv;
  gl_Position.z = gl_Position.w*0.9999;
}`

const varyings = `
varying vec3 vLocal;
varying vec3 vNormalW;
varying vec3 vNormalV;
varying vec3 vViewPos;`

// The ground: a material per zone, each a ramp of five tones dark to light stepped by the star's light, and one
// tone for the night; the edges between zones and between steps dithered on the screen.
const ground = `
uniform vec3 uStar;
uniform vec3 uPole;
uniform float uFlare;
${head}
${varyings}
const float SEAM = ${num(Y.seam)};
float level(float x, vec2 c){
  float f = clamp(x, 0.0, 0.999)*5.0;
  float i = floor(f);
  float s = f - i;
  if (s > 1.0 - SEAM && (s - (1.0 - SEAM))/SEAM > bayer4(c)) i += 1.0;
  return min(i, 4.0);
}
vec3 ramp(vec3 a, vec3 b, vec3 c, vec3 d, vec3 e, float i){
  return i < 0.5 ? a : i < 1.5 ? b : i < 2.5 ? c : i < 3.5 ? d : e;
}
// past a zone's edge by k (0..1 over the edge), dithered
bool past(float k, vec2 c){ return clamp(k, 0.0, 1.0) > bayer4(c + 7.0); }
void main(){
  vec2 c = floor(gl_FragCoord.xy);
  vec3 p = normalize(vLocal);
  vec3 n = normalize(vNormalW);
  float diff = dot(n, uStar);
  float big = fbm(p*2.3 + 3.0);
  float mid = fbm(p*6.5 + 11.0);
  float fine = fbm(p*19.0 + 23.0);
  float t = degrees(acos(clamp(diff, -1.0, 1.0))) + ${num(Z.wander[0])}*(big - 0.5) + ${num(Z.wander[1])}*(mid - 0.5);
  float lit = diff > 0.0 ? level(diff*${num(Y.gain)}, c) : -1.0;
  vec3 col;
  vec3 night;
  if (!past((t - ${num(Z.desert)})/${num(Z.edge)}, c)){
    // the day side: salt flats toward the star, dunes, dark ranges across them
    bool salt = !past((t - ${num(Z.salt)})/${num(Z.edge * 2)} + (fine - 0.5), c);
    bool range = ridged(p*4.0 + 5.0) > 0.78 + 0.1*(fine - 0.5);
    if (range){ col = ramp(INK, BASALT, RUST, BRICK, OCHRE, lit); night = VOID; }
    else if (salt){ col = ramp(CLAY, AMBER, DUNE, SAND, CHALK, lit); night = BASALT; }
    else { col = ramp(RUST, OCHRE, CLAY, AMBER, DUNE, max(lit - (mid > 0.55 ? 1.0 : 0.0), 0.0)); night = INK; }
  } else if (!past((t - ${num(Z.ice)})/${num(Z.edge)}, c)){
    // the dusk band: rust ground, dark life, lakes
    float wet = big + 0.45*mid;
    if (wet > 0.84){ col = ramp(INK, BRINE, TIDE, SHOAL, FOAM, lit); night = PITCH; }
    else if (mid + 0.35*fine > 0.74){ col = ramp(VOID, INK, PLUM, GARNET, GARNET, lit); night = VOID; }
    else { col = ramp(INK, BASALT, RUST, TIDE, SHOAL, lit); night = fine > 0.55 ? SLATE : INK; }
    if (t < ${num(Z.band)} && !past((t - ${num(Z.desert)})/${num(Z.band - Z.desert)}, c)){
      col = ramp(RUST, OCHRE, CLAY, AMBER, DUNE, max(lit - 1.0, 0.0)); night = INK;
    }
  } else {
    // the night side: ice, faint under the nebula, dark rock cracking through it
    bool crack = ridged(p*7.0 + 2.0) > 0.8;
    if (crack){ col = ramp(PITCH, SOOT, SHALE, ASH, STONE, lit); night = PITCH; }
    else { col = ramp(IRON, ZINC, FROST, RIME, SILVER, lit); night = fine > 0.56 ? ZINC : fine > 0.36 ? IRON : SOOT; }
  }
  if (lit < 0.0) col = night;
  // the aurora: a ring round the magnetic pole, wandering, patchy, on the night side only
  float a = degrees(acos(clamp(dot(n, uPole), -1.0, 1.0)));
  float ring = 1.0 - abs(a - ${num(Y.aurora.at)} - 4.0*(mid - 0.5))/(${num(Y.aurora.width)}*(1.0 + 0.5*uFlare));
  float glow = max(ring, 0.0)*smoothstep(0.02, -0.15, diff)*(0.5 + fine)*(${num(Y.aurora.glow)} + ${num(Y.flare.aurora)}*uFlare);
  if (glow > 0.55) col = ION;
  else if (glow > 0.12 + 0.43*bayer4(c)) col = AURORA;
  // seen edge-on, the ground goes over to the air: warm toward the star, nothing on the night side
  float nv = dot(normalize(vNormalV), normalize(-vViewPos));
  float d2 = 1.0 - nv*nv;
  if (d2 > ${num(Y.limb.from)} && diff > -0.1){
    float k = (d2 - ${num(Y.limb.from)})/${num(1 - Y.limb.from)}*(0.6 + 0.6*clamp(diff*2.0, 0.0, 1.0));
    if (k > 0.66 + 0.2*bayer4(c)) col = diff > 0.25 ? HAZE : diff > 0.0 ? FLARE : GARNET;
    else if (k > 0.3 + 0.3*bayer4(c)) col = diff > 0.25 ? AMBER : BRICK;
  }
  gl_FragColor = vec4(toLinear(col), 1.0);
}`

// The air past the limb, as the intro's Earth lays it: as deep as the limb faces the star, inner band out, the
// first band only where it faces it past lineFrom, seams dithered, the last band thinning to a checker.
const air = `
uniform vec3 uCentreV;
uniform float uCellsAt;
uniform vec2 uSunDir;
uniform float uRadius;
${head}
${varyings}
const float BAND_CELLS[${A.bands.length}] = float[${A.bands.length}](${A.bands.map(([, cells]) => num(cells)).join(', ')});
vec3 bandTone(float b){
  return ${A.bands
		.slice(0, -1)
		.map(([tone], i) => `b < ${i}.5 ? ${tone.toUpperCase()} : `)
		.join('')}${A.bands.at(-1)[0].toUpperCase()};
}
void main(){
  vec2 c = floor(gl_FragCoord.xy);
  vec3 rd = normalize(vViewPos);
  vec3 q = rd*dot(uCentreV, rd);
  vec3 d = q - uCentreV;
  float out_ = (length(d) - uRadius)*uCellsAt/max(-q.z, 0.001);
  if (out_ < 0.0) discard;
  float toward = dot(normalize(d.xy), uSunDir);
  float deep = ${num(A.night)} + ${num(A.depth - A.night)}*clamp((toward + ${num(A.wrap)})/${num(1 + A.wrap)}, 0.0, 1.0);
  if (out_ >= deep) discard;
  float f = out_/deep*${num(A.bands.reduce((sum, [, cells]) => sum + cells, 0))};
  float band = ${num(A.bands.length)};
  float into = 0.0;
  for (int b = 0; b < ${A.bands.length}; b++){
    if (f < BAND_CELLS[b]){ into = f/BAND_CELLS[b]; band = float(b); break; }
    f -= BAND_CELLS[b];
  }
  if (band < 0.5 && toward < ${num(A.lineFrom)}) band = 1.0;
  if (band > 0.5 && into < ${num(A.seam)} && into/${num(A.seam)} < bayer4(c)) band -= 1.0;
  if (band > ${num(A.bands.length - 1.5)} && into > bayer4(c)) discard;
  gl_FragColor = vec4(toLinear(bandTone(min(band, ${num(A.bands.length - 1)}))), 1.0);
}`

// The sky's own bodies on a shell round the eye: the star at uStarC, uStarR cells, and the sister planets as
// discs; nothing elsewhere, so the baked sky shows.
const bodies = `
uniform vec2 uStarC;
uniform float uStarR;
uniform float uCorona;
uniform float uFlare;
uniform vec3 uSisters[${Y.sisters.length}];
${head}
${STAR_CHUNK}
${varyings}
void main(){
  vec2 c = floor(gl_FragCoord.xy);
  vec3 none = vec3(-1.0);
  vec3 col = none;
  ${Y.sisters
		.map(
			({ tone }, i) =>
				`if (uSisters[${i}].z > 0.0 && length(c + 0.5 - uSisters[${i}].xy) < uSisters[${i}].z) col = ${tone.toUpperCase()};`
		)
		.join('\n  ')}
  STAR_HEAT = uFlare;
  // the corona's faint dither stopped short: a small star's reach would scatter it over half the sky
  if (uStarR > 0.0 && length(c + 0.5 - uStarC) < uStarR*(${num(Y.star.reach)} + ${num(Y.flare.reach)}*uFlare))
    col = star(col, c + 0.5, uStarC, uStarR, ${num(Y.star.age)}, uTime, uCorona);
  if (col.r < 0.0) discard;
  gl_FragColor = vec4(toLinear(col), 1.0);
}`

export function createYavisOrbit() {
	const star = bearing(Y.star)
	const pole = bearing(Y.aurora.pole)
	const sisters = Y.sisters.map(bearing)
	const radius = 1000
	// the planet's middle straight under the ship, at the distance that puts the ground `height` radii below it
	const middle = new Vector3(0, -radius * (1 + Y.height), 0)
	const material = (fragmentShader, uniforms, side) =>
		new ShaderMaterial({
			vertexShader: vertex,
			fragmentShader,
			uniforms,
			depthFunc: AlwaysDepth,
			...(side && { side }),
		})

	const sphere = new SphereGeometry(radius, ...Y.segments)
	const globe = new Mesh(
		sphere,
		material(ground, { uStar: { value: star }, uPole: { value: pole }, uFlare: { value: 0 } })
	)
	const glow = new Mesh(
		sphere,
		material(
			air,
			{
				uCentreV: { value: new Vector3() },
				uCellsAt: { value: 1 },
				uSunDir: { value: new Vector2() },
				uRadius: { value: radius },
			},
			BackSide
		)
	)
	globe.position.copy(middle)
	glow.position.copy(middle)
	const shell = new SphereGeometry(50, 16, 8)
	const sky = new Mesh(
		shell,
		material(
			bodies,
			{
				uStarC: { value: new Vector2() },
				uStarR: { value: 0 },
				uCorona: { value: Y.star.corona },
				uFlare: { value: 0 },
				uTime: { value: 0 },
				uSisters: { value: sisters.map(() => new Vector3()) },
			},
			BackSide
		)
	)
	// drawn in this order before the ship, each over the last: the sky's bodies, the air, the ground
	sky.renderOrder = -30
	glow.renderOrder = -20
	globe.renderOrder = -10
	const group = new Group()
	for (const mesh of [sky, glow, globe]) {
		mesh.frustumCulled = false
		mesh.layers.set(PILOT_BEAM.layer)
		group.add(mesh)
	}

	const ahead = new Vector3()
	const onScreen = new Vector3()
	const toView = new Vector3()
	const centre = new Vector3()
	// a direction's cell on the grid and its radius in cells, or none (z 0) when it is behind the eye
	function place(dir, radiusRad, camera, cellsAt, { width, height }, out) {
		if (dir.dot(ahead) < 0.05) return out.set(-1e4, -1e4, 0)
		onScreen.copy(dir).add(camera.position).project(camera)
		return out.set(
			(onScreen.x * 0.5 + 0.5) * width,
			(onScreen.y * 0.5 + 0.5) * height,
			Math.tan(radiusRad) * cellsAt
		)
	}

	// The shell on the eye, the star's flare at `t`, the bodies laid on this grid as `camera` sees them; returns how
	// hard the star burns, 1 at rest.
	function update(camera, grid, t) {
		group.position.copy(camera.position)
		group.updateMatrixWorld()
		camera.getWorldDirection(ahead)
		const flare = flareAt(t)
		const cellsAt = grid.height / 2 / Math.tan((camera.fov * DEG) / 2)
		const u = sky.material.uniforms
		const at = place(
			star,
			Y.star.radiusDeg * DEG * (1 + 0.12 * flare),
			camera,
			cellsAt,
			grid,
			centre
		)
		u.uStarC.value.set(at.x, at.y)
		u.uStarR.value = at.z
		u.uCorona.value = Y.star.corona * (1 + (Y.flare.corona - 1) * flare)
		u.uFlare.value = Y.flare.heat * flare
		u.uTime.value = t
		sisters.forEach((dir, i) =>
			place(
				dir,
				Math.atan(Y.sisters[i].cells / cellsAt),
				camera,
				cellsAt,
				grid,
				u.uSisters.value[i]
			)
		)
		globe.material.uniforms.uFlare.value = flare
		const g = glow.material.uniforms
		g.uCellsAt.value = cellsAt
		g.uCentreV.value
			.setFromMatrixPosition(globe.matrixWorld)
			.applyMatrix4(camera.matrixWorldInverse)
		toView.copy(star).transformDirection(camera.matrixWorldInverse)
		g.uSunDir.value.set(toView.x, toView.y).normalize()
		// the shell just wide enough for the deepest band, and short of the eye
		const cells = Math.tan(Math.asin(1 / (1 + Y.height))) * cellsAt
		glow.scale.setScalar(Math.min(1 + (A.depth + 2) / cells, 1 + Y.height * 0.5))
		return 1 + (Y.flare.light - 1) * flare
	}

	function dispose() {
		sphere.dispose()
		shell.dispose()
		for (const mesh of [sky, glow, globe]) mesh.material.dispose()
	}

	return { group, star, light: Y.light, update, dispose }
}
