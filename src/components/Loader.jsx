import { Html, useProgress } from '@react-three/drei'

export default function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div
        style={{
          color: 'var(--text-dim)',
          fontSize: 14,
          whiteSpace: 'nowrap',
          textAlign: 'center',
        }}
      >
        Loading model… {progress.toFixed(0)}%
      </div>
    </Html>
  )
}
