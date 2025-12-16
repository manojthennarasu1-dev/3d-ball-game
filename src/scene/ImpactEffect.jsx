import React, { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function ImpactEffect({ position, onComplete }) {
  const ref = useRef()
  const [life, setLife] = useState(1)

  useFrame(() => {
    setLife((l) => {
      const newLife = l - 0.05
      if (newLife <= 0) {
        onComplete?.()
      }
      return Math.max(0, newLife)
    })

    if (ref.current) {
      ref.current.scale.multiplyScalar(1.08)
      ref.current.material.opacity = life * 0.7
    }
  })

  return (
    <mesh ref={ref} position={[position.x, position.y, position.z]}>
      <icosahedronGeometry args={[0.5, 4]} />
      <meshStandardMaterial
        color="#ff5500"
        emissive="#ff2200"
        emissiveIntensity={0.8}
        transparent
        opacity={life * 0.7}
      />
    </mesh>
  )
}
