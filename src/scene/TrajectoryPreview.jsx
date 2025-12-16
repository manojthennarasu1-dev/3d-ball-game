import React, { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export default function TrajectoryPreview({ aimStart, currentPos, camera }) {
  const ref = useRef()
  const lineRef = useRef()

  useFrame(() => {
    if (!aimStart || !currentPos || !ref.current) return

    // Calculate drag vector
    const dx = aimStart.x - currentPos.x
    const dy = aimStart.y - currentPos.y
    const drag = Math.sqrt(dx * dx + dy * dy)

    // Project current position to world space
    const x = (currentPos.x / window.innerWidth) * 2 - 1
    const y = -(currentPos.y / window.innerHeight) * 2 + 1
    const vec = new THREE.Vector3(x, y, 0.5).unproject(camera)
    const dir = vec.sub(camera.position).normalize()
    const power = Math.min(40, 4 + drag * 0.08)

    // Draw trajectory line
    const points = [camera.position.clone()]
    let pos = camera.position.clone()
    const vel = dir.clone().multiplyScalar(power)

    for (let i = 0; i < 40; i++) {
      pos = pos.clone().add(vel.clone().multiplyScalar(0.1))
      pos.y -= 0.098 * 0.1 // simple gravity
      points.push(pos.clone())
      if (pos.y < -5) break
    }

    if (lineRef.current) {
      lineRef.current.geometry.setFromPoints(points)
    }
  })

  return (
    <line ref={lineRef}>
      <bufferGeometry />
      <lineBasicMaterial color="#ffaa00" linewidth={2} transparent opacity={0.6} />
    </line>
  )
}
