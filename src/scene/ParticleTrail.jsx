import React, { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function ParticleTrail({ fireballPos }) {
  const ref = useRef()
  const particlesRef = useRef([])

  useFrame(() => {
    if (!ref.current) return

    // Add new particle at fireball position
    particlesRef.current.push({
      pos: fireballPos.clone(),
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2
      ),
      life: 0.8,
      maxLife: 0.8
    })

    // Update particles
    particlesRef.current = particlesRef.current
      .map((p) => {
        p.pos.add(p.vel.clone().multiplyScalar(0.016))
        p.vel.multiplyScalar(0.98)
        p.life -= 0.016
        return p
      })
      .filter((p) => p.life > 0)

    // Update geometry
    const positions = new Float32Array(particlesRef.current.length * 3)
    particlesRef.current.forEach((p, i) => {
      positions[i * 3] = p.pos.x
      positions[i * 3 + 1] = p.pos.y
      positions[i * 3 + 2] = p.pos.z
    })

    if (ref.current.geometry) {
      ref.current.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      ref.current.geometry.attributes.position.needsUpdate = true
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={0} array={new Float32Array()} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.15} color="#ff7722" sizeAttenuation transparent opacity={0.8} />
    </points>
  )
}
