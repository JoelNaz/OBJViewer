import { Suspense, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { TrackballControls, GizmoHelper, GizmoViewport, Environment } from '@react-three/drei'
import NavBar from '../components/NavBar'
import AxisPanel from '../components/AxisPanel'
import ObjModel from '../components/ObjModel'
import Loader from '../components/Loader'

const MODEL_URL = '/models/model.obj'

export default function ViewPage() {
  const controlsRef = useRef()
  const [wireframe, setWireframe] = useState(false)

  return (
    <div style={{ position: 'relative', height: '100%', width: '100%' }}>
      <NavBar />
      <AxisPanel controlsRef={controlsRef} />

      {/* Bottom-left options */}
      <div
        style={{
          position: 'absolute',
          bottom: 16,
          left: 16,
          zIndex: 10,
          display: 'flex',
          gap: 8,
          alignItems: 'center',
          padding: '8px 12px',
          background: 'rgba(23,27,34,0.85)',
          border: '1px solid var(--panel-border)',
          borderRadius: 10,
          backdropFilter: 'blur(8px)',
          fontSize: 13,
        }}
      >
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={wireframe}
            onChange={(e) => setWireframe(e.target.checked)}
          />
          Wireframe
        </label>
        <span style={{ color: 'var(--text-dim)' }}>
          &nbsp;•&nbsp; Drag: rotate &nbsp;·&nbsp; Right-drag: pan &nbsp;·&nbsp; Scroll: zoom
        </span>
      </div>

      <Canvas
        shadows
        camera={{ position: [14, 11, 14], fov: 45, near: 0.1, far: 1000 }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <color attach="background" args={['#0e1116']} />

        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 20, 10]} intensity={1.1} castShadow />
        <directionalLight position={[-10, 5, -10]} intensity={0.4} />
        <Environment preset="city" />

        <Suspense fallback={<Loader />}>
          <ObjModel url={MODEL_URL} wireframe={wireframe} />
        </Suspense>

        <TrackballControls
          ref={controlsRef}
          makeDefault
          rotateSpeed={3}
          zoomSpeed={1.2}
          panSpeed={0.8}
          dynamicDampingFactor={0.15}
        />

        <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
          <GizmoViewport axisColors={['#ff5a5a', '#5aff8f', '#5a9bff']} labelColor="white" />
        </GizmoHelper>
      </Canvas>
    </div>
  )
}
