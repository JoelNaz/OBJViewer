/**
 * Hard-coded edit profile for MLR03972 (halo ring setting).
 *
 * The OBJ is a single undifferentiated Rhino mesh, so this profile encodes,
 * by direct analysis of the vertex coordinates, WHERE the "head/claw" region
 * ends and the "shank" (band) begins, plus the pivots and blend zones needed
 * to scale one region without tearing the other.
 *
 * All numbers are in the RAW OBJ coordinate space (before ObjModel recenters
 * and rescales the group). Analysis of this file gave:
 *   bounds  X[-9.89, 9.89]  Y[6.15, 15.85]  Z[-12.09, 15.50]
 *   head    localized around X[-5.2,5.2] Z[8.7,12.4] (prongs + halo + gallery)
 *   shank   the band loop, sweeping toward -Z
 *   left/right attachment joints sit near x = +-4.8, Y ~ 7.7..14.3
 *
 * v1 boundary is a box in X/Z. The exact seam at the left/right joints is the
 * part still being tuned against reference images.
 */

// --- Region definition ---------------------------------------------------
//
// The head/setting is a DISC lying in the X/Y plane whose symmetry axis points
// along Z. Analysis of the head slab (|z - 10.6| < 3.5) showed every head
// vertex sits within radius ~5 of the (x=0, y=11) axis in X/Y, with essentially
// nothing past r=6 — and the band loop only appears at much larger radius. So
// the claw region is a CYLINDER along Z: small radius in X/Y, limited extent in
// Z. This captures all prongs no matter which way they lean (the earlier box +
// "prong catch" left prongs that splayed past its X/Z edges in the shank).
export const HEAD_AXIS = { x: 0.0, y: 11.0, z: 10.6 }

// Claw cylinder: radius in the X/Y disc plane, and half-thickness along Z.
// HEAD_Z_HALF must reach the FORWARD-LEANING prong tips, which extend to
// z ~ 15.5 (|z - 10.6| ~ 4.9). At 4.0 the top ~5% of those tips fell past the
// cap into the shank; 5.0 covers every tip while the band, which only meets
// this small radius near the head, stays out of it.
export const HEAD_RADIUS = 5.5 // full claw inside this radius
export const HEAD_Z_HALF = 5.0 // full claw within +-this of HEAD_AXIS.z

// Blend margins (OBJ units): vertices within this distance of the cylinder
// surface get a smooth 0..1 weight instead of a hard cut, so the seam stretches
// continuously and the mesh does not crack when a region scales.
export const BLEND = 1.2

// Pivots (raw OBJ space).
// Head is scaled about its own center so prongs grow symmetrically.
export const HEAD_CENTER = { x: 0.0, y: 11.0, z: 10.6 }

// The band loop lies roughly in the X/Y plane and is centered near the head in
// Z. "Ring size" = scaling the finger hole, i.e. the band's diameter in the
// plane of the loop. From the geometry the loop is centered near:
export const BAND_CENTER = { x: 0.0, y: 11.0, z: 1.7 }

// --- Weight helpers -------------------------------------------------------

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/**
 * headWeight(x, y, z) -> 0..1
 * 1 = fully in the head/claw region, 0 = fully shank, fractional in the blend
 * band around the box edges. Uses the signed distance to the box in X/Z.
 */
export function headWeight(x, y, z) {
  // Cylinder along Z: radial distance in the X/Y disc plane, plus how far the
  // point is beyond the Z slab. A point is fully claw when inside both; the
  // signed "outside" distance combines the two so corners fade smoothly.
  const r = Math.hypot(x - HEAD_AXIS.x, y - HEAD_AXIS.y)
  const dRadial = Math.max(r - HEAD_RADIUS, 0)
  const dZ = Math.max(Math.abs(z - HEAD_AXIS.z) - HEAD_Z_HALF, 0)
  const outside = Math.hypot(dRadial, dZ)
  if (outside === 0) return 1 // inside the cylinder -> full head
  if (outside >= BLEND) return 0 // well outside -> full shank
  return 1 - smoothstep(0, BLEND, outside)
}

// Classification threshold used purely for coloring / previews.
export function regionOf(x, y, z) {
  return headWeight(x, y, z) >= 0.5 ? 'claw' : 'shank'
}

// --- Deformers ------------------------------------------------------------
// Each returns a new [x,y,z]. `factor` is a multiplier (1 = no change).

/**
 * Scale the claw/head region uniformly about HEAD_CENTER. Shank vertices are
 * untouched; blend-zone vertices scale partially (weighted) so the seam holds.
 */
export function scaleClaw([x, y, z], factor) {
  const w = headWeight(x, y, z)
  if (w === 0) return [x, y, z]
  const f = 1 + (factor - 1) * w
  return [
    HEAD_CENTER.x + (x - HEAD_CENTER.x) * f,
    HEAD_CENTER.y + (y - HEAD_CENTER.y) * f,
    HEAD_CENTER.z + (z - HEAD_CENTER.z) * f,
  ]
}

/**
 * "Ring size": scale the shank (band) diameter in the plane of the loop
 * (X and Y) about BAND_CENTER. Head vertices stay put; blend-zone vertices
 * move partially so the band-to-head joints stretch instead of tearing.
 */
export function scaleShank([x, y, z], factor) {
  const wShank = 1 - headWeight(x, y, z)
  if (wShank === 0) return [x, y, z]
  const f = 1 + (factor - 1) * wShank
  return [
    BAND_CENTER.x + (x - BAND_CENTER.x) * f,
    BAND_CENTER.y + (y - BAND_CENTER.y) * f,
    z,
  ]
}

export const DEFORMERS = {
  claw: scaleClaw,
  shank: scaleShank,
}
