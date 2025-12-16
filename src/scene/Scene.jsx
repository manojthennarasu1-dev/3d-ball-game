import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Sky } from '@react-three/drei'
import Fireball from './Fireball'
import Target from './Target'
import ImpactEffect from './ImpactEffect'
import TrajectoryPreview from './TrajectoryPreview'
import './scene.css'

function Game({ setScore }) {
  const { camera, size, gl } = useThree()
  const [fireballs, setFireballs] = useState([])
  const [targets, setTargets] = useState([])
  const [impacts, setImpacts] = useState([])
  const [score, setLocalScore] = useState({ hits: 0, shots: 0 })
  const [aimData, setAimData] = useState(null)
  const aimStart = useRef(null)
  const aimPreview = useRef(null)

  // sync score to parent
  useEffect(() => {
    setScore(score)
  }, [score, setScore])

  // spawn targets periodically
  useEffect(() => {
    const id = setInterval(() => {
      setTargets((t) => [
        ...t,
        {
          id: Math.random().toString(36).slice(2, 9),
          pos: new THREE.Vector3((Math.random() - 0.5) * 8, 1 + Math.random() * 2, -10 - Math.random() * 10),
          vel: new THREE.Vector3( (Math.random() - 0.5) * 0.5, 0, 0.6 + Math.random() * 0.8 )
        }
      ])
    }, 1800)
    return () => clearInterval(id)
  }, [])

  useFrame((_, delta) => {
    // advance targets
    setTargets((list) =>
      list
        .map((target) => {
          const pos = target.pos.clone().add(target.vel.clone().multiplyScalar(delta))
          // simple bounds
          if (pos.x > 8 || pos.x < -8) target.vel.x *= -1
          return { ...target, pos }
        })
        .filter((t) => t.pos.z < 20)
    )

    // advance fireballs and check collisions
    setFireballs((fballs) => {
      const next = []
      for (const fb of fballs) {
        fb.pos.add(fb.vel.clone().multiplyScalar(delta))
        // collision check
        let hit = null
        for (const targ of targets) {
          if (fb.pos.distanceTo(targ.pos) < 1.2) {
            hit = targ.id
            break
          }
        }
        if (!hit && fb.pos.length() < 200 && fb.pos.y > -10) next.push(fb)
        if (hit) {
          // add impact effect
          setImpacts((imp) => [
            ...imp,
            {
              id: Math.random().toString(36).slice(2, 9),
              pos: fb.pos.clone()
            }
          ])
          // remove target and update score
          setTargets((t) => t.filter((x) => x.id !== hit))
          setLocalScore((s) => ({ ...s, hits: s.hits + 1 }))
        }
      }
      return next
    })
  })

  function spawnFireball(origin, direction, speed) {
    setLocalScore((s) => ({ ...s, shots: s.shots + 1 }))
    setFireballs((f) => [
      ...f,
      {
        id: Math.random().toString(36).slice(2, 9),
        pos: origin.clone(),
        vel: direction.clone().multiplyScalar(speed)
      }
    ])
  }

  // pointer gestures: aim by dragging
  function onPointerDown(e) {
    e.stopPropagation()
    aimStart.current = { x: e.clientX, y: e.clientY }
    setAimData({ start: { x: e.clientX, y: e.clientY }, current: { x: e.clientX, y: e.clientY } })
  }

  function onPointerUp(e) {
    e.stopPropagation()
    if (!aimStart.current) return
    const dx = aimStart.current.x - e.clientX
    const dy = aimStart.current.y - e.clientY
    const drag = Math.sqrt(dx * dx + dy * dy)
    // compute direction by projecting the release point into world
    const x = (e.clientX / size.width) * 2 - 1
    const y = -(e.clientY / size.height) * 2 + 1
    const vec = new THREE.Vector3(x, y, 0.5).unproject(camera)
    const dir = vec.sub(camera.position).normalize()
    const power = Math.min(60, 4 + drag * 0.12)
    const origin = camera.position.clone()
    spawnFireball(origin, dir, power)
    aimStart.current = null
    setAimData(null)
  }

  function onPointerMove(e) {
    if (aimStart.current) {
      setAimData((prev) => ({
        ...prev,
        current: { x: e.clientX, y: e.clientY }
      }))
    }
  }

  return (
    <group onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerMove={onPointerMove}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 7]} intensity={1} />
      <Sky sunPosition={[5, 5, -10]} />

      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0b3d0b" />
      </mesh>

      {/* trajectory preview */}
      {aimData && <TrajectoryPreview aimStart={aimData.start} currentPos={aimData.current} camera={camera} />}

      {/* fireballs */}
      {fireballs.map((fb) => (
        <Fireball key={fb.id} position={fb.pos} />
      ))}

      {/* impact effects */}
      {impacts.map((imp) => (
        <ImpactEffect
          key={imp.id}
          position={imp.pos}
          onComplete={() => {
            setImpacts((i) => i.filter((x) => x.id !== imp.id))
          }}
        />
      ))}

      {/* targets */}
      {targets.map((t) => (
        <Target key={t.id} position={t.pos} />
      ))}
    </group>
  )
}

export default function Scene() {
  const [score, setScore] = useState({ hits: 0, shots: 0 })

  return (
    <>
      <Canvas shadows camera={{ position: [0, 3, 12], fov: 60 }}>
        <OrbitControls makeDefault enablePan={false} maxPolarAngle={Math.PI / 2.1} />
        <GameWithScore setScore={setScore} />
      </Canvas>
      <div className="score-hud">
        <div>Shots: {score.shots}</div>
        <div>Hits: {score.hits}</div>
        <div>Accuracy: {score.shots > 0 ? ((score.hits / score.shots) * 100).toFixed(1) : 0}%</div>
      </div>
    </>
  )
}

function GameWithScore({ setScore }) {
  return <Game setScore={setScore} />
}
