import { Suspense, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import {
  TrackballControls,
  GizmoHelper,
  GizmoViewport,
  Environment,
} from '@react-three/drei'
import NavBar from '../components/NavBar'
import Loader from '../components/Loader'
import RingEditor from '../components/edit/ring/RingEditor'

const MODEL_URL = '/models/model.obj'

const MODES = [
  { key: 'claw', label: 'Claw', hint: 'Scales the head / claw region only. Shank stays fixed.' },
  { key: 'shank', label: 'Shank', hint: 'Scales the band (ring size). Head / claws stay fixed.' },
]

const btn = (active) => ({
  flex: 1,
  padding: '8px 10px',
  fontSize: 13,
  color: active ? '#fff' : 'var(--text)',
  background: active ? 'var(--accent)' : 'var(--panel)',
  border: '1px solid ' + (active ? 'var(--accent)' : 'var(--panel-border)'),
  borderRadius: 6,
  cursor: 'pointer',
})

export default function EditPage() {
  const controlsRef = useRef()
  const [mode, setMode] = useState('claw')
  const [clawFactor, setClawFactor] = useState(1)
  const [shankFactor, setShankFactor] = useState(1)
  const [showRegions, setShowRegions] = useState(false)

  const activeFactor = mode === 'claw' ? clawFactor : shankFactor
  const setActiveFactor = mode === 'claw' ? setClawFactor : setShankFactor
  const activeMode = MODES.find((m) => m.key === mode)

  const reset = () => {
    setClawFactor(1)
    setShankFactor(1)
  }

  return (
    <div style={{ position: 'relative', height: '100%', width: '100%' }}>
      <NavBar />

      <div
        style={{
          position: 'absolute',
          top: 64,
          left: 16,
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          padding: 14,
          width: 240,
          background: 'rgba(23,27,34,0.92)',
          border: '1px solid var(--panel-border)',
          borderRadius: 10,
          backdropFilter: 'blur(8px)',
        }}
      >
        <div style={{ fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Ring edit
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          {MODES.map((m) => (
            <button key={m.key} style={btn(mode === m.key)} onClick={() => setMode(m.key)}>
              {m.label}
            </button>
          ))}
        </div>

        <div style={{ fontSize: 12, color: 'var(--text-dim)', lineHeight: 1.45 }}>
          {activeMode.hint}
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
            <span>Scale</span>
            <span style={{ color: 'var(--accent)' }}>{activeFactor.toFixed(2)}×</span>
          </div>
          <input
            type="range"
            min="0.6"
            max="1.6"
            step="0.01"
            value={activeFactor}
            onChange={(e) => setActiveFactor(parseFloat(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, cursor: 'pointer' }}>
          <input type="checkbox" checked={showRegions} onChange={(e) => setShowRegions(e.target.checked)} />
          Show regions (claw / shank)
        </label>

        <button
          style={{ ...btn(false), flex: 'unset', borderColor: 'var(--accent)', color: 'var(--accent)' }}
          onClick={reset}
        >
          Reset
        </button>
      </div>

      <Canvas
        shadows
        camera={{ position: [0, 6, 22], fov: 45, near: 0.1, far: 1000 }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <color attach="background" args={['#0e1116']} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[10, 20, 10]} intensity={1.1} castShadow />
        <directionalLight position={[-10, 5, -10]} intensity={0.4} />
        <Environment preset="city" />

        <Suspense fallback={<Loader />}>
          <RingEditor
            url={MODEL_URL}
            clawFactor={clawFactor}
            shankFactor={shankFactor}
            showRegions={showRegions}
          />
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
