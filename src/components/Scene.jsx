import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'

export default function Scene({ children }) {
  return (
    <Canvas camera={{ position: [4, 4, 4] }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 5, 5]} />
      <OrbitControls />
      {children}
    </Canvas>
  )
}
