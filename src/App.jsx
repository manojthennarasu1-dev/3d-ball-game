import Scene from './scene/Scene'
import './App.css'

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <Scene />

      <div className="hud">3D Fireball Practice — Drag mouse and release to cast</div>
      <div className="instructions">Aim: drag then release • Hit moving red boxes</div>
    </div>
  )
}
