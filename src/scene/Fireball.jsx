import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export default function Fireball({ position = { x: 0, y: 0, z: 0 } }) {
  const ref = useRef()

  useFrame(() => {
    if (ref.current) ref.current.rotation.y += 0.2
  })

  return (
    <mesh ref={ref} position={[position.x, position.y, position.z]} castShadow>
      <sphereGeometry args={[0.4, 16, 16]} />
      <meshStandardMaterial emissive={[1, 0.45, 0.1]} metalness={0.2} roughness={0.2} />
    </mesh>
  )
}
