/**
 * Buttons that snap the camera to a canonical view along each axis.
 * Works by moving the camera to a position on the requested axis and
 * pointing OrbitControls' target back at the origin (models are centered
 * there by ObjModel).
 */
const VIEWS = [
  { label: 'Front', dir: [0, 0, 1] },
  { label: 'Back', dir: [0, 0, -1] },
  { label: 'Right', dir: [1, 0, 0] },
  { label: 'Left', dir: [-1, 0, 0] },
  { label: 'Top', dir: [0, 1, 0] },
  { label: 'Bottom', dir: [0, -1, 0] },
]

const btn = {
  padding: '7px 10px',
  fontSize: 13,
  color: 'var(--text)',
  background: 'var(--panel)',
  border: '1px solid var(--panel-border)',
  borderRadius: 6,
  cursor: 'pointer',
}

export default function AxisPanel({ controlsRef, distance = 18, onReset }) {
  const setView = (dir) => {
    const controls = controlsRef.current
    if (!controls) return
    const cam = controls.object
    // TrackballControls has no fixed up-vector / gimbal lock, so we can snap
    // straight to any axis and keep tumbling freely from there.
    cam.up.set(0, 1, 0)
    controls.target.set(0, 0, 0)
    cam.position.set(dir[0] * distance, dir[1] * distance, dir[2] * distance)
    controls.update()
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 64,
        right: 16,
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: 10,
        background: 'rgba(23,27,34,0.85)',
        border: '1px solid var(--panel-border)',
        borderRadius: 10,
        backdropFilter: 'blur(8px)',
        width: 116,
      }}
    >
      <div style={{ fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
        Axis views
      </div>
      {VIEWS.map((v) => (
        <button key={v.label} style={btn} onClick={() => setView(v.dir)}>
          {v.label}
        </button>
      ))}
      <button
        style={{ ...btn, borderColor: 'var(--accent)', color: 'var(--accent)' }}
        onClick={() => {
          setView([1, 0.8, 1])
          if (onReset) onReset()
        }}
      >
        Reset
      </button>
    </div>
  )
}
