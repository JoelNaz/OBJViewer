import { useEffect, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import * as THREE from 'three'

/**
 * Loads an OBJ file, recenters it at the origin and uniformly scales it so
 * its largest dimension fits within `targetSize` world units. This keeps the
 * camera framing consistent regardless of the model's original units.
 *
 * The prepared THREE.Group is handed back through `onReady` so parent pages
 * (e.g. the edit page) can inspect or mutate it.
 */
export default function ObjModel({
  url,
  targetSize = 10,
  color = '#b9c2d0',
  wireframe = false,
  onReady,
}) {
  const obj = useLoader(OBJLoader, url)

  // Clone so multiple pages / remounts don't fight over the same cached object,
  // and apply centering + scaling once per loaded object.
  const model = useMemo(() => {
    const group = obj.clone(true)

    // Give every mesh a fresh standard material and ensure normals exist.
    group.traverse((child) => {
      if (child.isMesh) {
        if (!child.geometry.attributes.normal) {
          child.geometry.computeVertexNormals()
        }
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(color),
          metalness: 0.1,
          roughness: 0.75,
          side: THREE.DoubleSide,
          wireframe,
        })
        child.castShadow = true
        child.receiveShadow = true
      }
    })

    // Recenter at origin and normalize scale.
    const box = new THREE.Box3().setFromObject(group)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    const maxDim = Math.max(size.x, size.y, size.z) || 1
    const scale = targetSize / maxDim

    group.position.sub(center.multiplyScalar(scale))
    group.scale.setScalar(scale)

    return group
  }, [obj, color, wireframe, targetSize])

  useEffect(() => {
    if (onReady) onReady(model)
  }, [model, onReady])

  return <primitive object={model} />
}
