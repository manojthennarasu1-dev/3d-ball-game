import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export default function Target({ position = { x: 0, y: 0, z: 0 } }) {
  const ref = useRef()
  useFrame(() => {
    if (ref.current) ref.current.rotation.y += 0.01
  })
  return (
    <mesh ref={ref} position={[position.x, position.y, position.z]} castShadow>
      <boxGeometry args={[1.2, 1.2, 1.2]} />
      <meshStandardMaterial color="#ff5555" metalness={0.3} roughness={0.4} />
    </mesh>
  )
}
