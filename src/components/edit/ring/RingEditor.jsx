import { useEffect, useMemo, useRef } from 'react'
import { useLoader } from '@react-three/fiber'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import * as THREE from 'three'
import { DEFORMERS, regionOf } from './profile'

const REGION_COLOR = {
  claw: [1.0, 0.35, 0.35],
  shank: [0.35, 0.6, 1.0],
}

/**
 * Loads the ring OBJ and applies the profile's claw / shank deformers live.
 *
 * Deformation always runs from the pristine ORIGINAL positions (cached per
 * mesh), so repeatedly dragging a slider never compounds rounding error and
 * returning a factor to 1 restores the mesh exactly.
 */
export default function RingEditor({
  url,
  clawFactor = 1,
  shankFactor = 1,
  showRegions = false,
  color = '#b9c2d0',
  targetSize = 10,
}) {
  const obj = useLoader(OBJLoader, url)
  const meshRef = useRef([])

  // Build the group once: fresh material, cache original positions, add a
  // color attribute for the region-preview mode.
  const group = useMemo(() => {
    const g = obj.clone(true)
    const meshes = []
    g.traverse((child) => {
      if (child.isMesh) {
        const geo = child.geometry
        if (!geo.attributes.normal) geo.computeVertexNormals()
        const pos = geo.attributes.position
        const original = new Float32Array(pos.array) // pristine copy

        // Region colors (static per vertex — region is defined on the
        // undeformed mesh so the boundary can't drift while scaling).
        const colors = new Float32Array(pos.count * 3)
        for (let i = 0; i < pos.count; i++) {
          const c = REGION_COLOR[regionOf(original[i * 3], original[i * 3 + 1], original[i * 3 + 2])]
          colors[i * 3] = c[0]
          colors[i * 3 + 1] = c[1]
          colors[i * 3 + 2] = c[2]
        }
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(color),
          metalness: 0.1,
          roughness: 0.75,
          side: THREE.DoubleSide,
        })
        meshes.push({ mesh: child, original })
      }
    })
    meshRef.current = meshes

    // Recenter + normalize scale (same framing as the viewer).
    const box = new THREE.Box3().setFromObject(g)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)
    const scale = targetSize / (Math.max(size.x, size.y, size.z) || 1)
    g.position.sub(center.multiplyScalar(scale))
    g.scale.setScalar(scale)
    return g
  }, [obj, color, targetSize])

  // Toggle vertex-color preview vs solid metal.
  useEffect(() => {
    for (const { mesh } of meshRef.current) {
      mesh.material.vertexColors = showRegions
      mesh.material.color = new THREE.Color(showRegions ? '#ffffff' : color)
      mesh.material.needsUpdate = true
    }
  }, [showRegions, color])

  // Re-apply deformers from the pristine positions whenever factors change.
  useEffect(() => {
    for (const { mesh, original } of meshRef.current) {
      const pos = mesh.geometry.attributes.position
      const arr = pos.array
      for (let i = 0; i < pos.count; i++) {
        let p = [original[i * 3], original[i * 3 + 1], original[i * 3 + 2]]
        if (clawFactor !== 1) p = DEFORMERS.claw(p, clawFactor)
        if (shankFactor !== 1) p = DEFORMERS.shank(p, shankFactor)
        arr[i * 3] = p[0]
        arr[i * 3 + 1] = p[1]
        arr[i * 3 + 2] = p[2]
      }
      pos.needsUpdate = true
      mesh.geometry.computeVertexNormals()
      mesh.geometry.computeBoundingSphere()
    }
  }, [clawFactor, shankFactor])

  return <primitive object={group} />
}
