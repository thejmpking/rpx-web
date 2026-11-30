import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, ContactShadows, RoundedBox, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

function Assembly({ reduced = false }: { reduced?: boolean }) {
  const group = useRef<THREE.Group>(null)
  useFrame((state, delta) => {
    if (!group.current || reduced) return
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, -.48 + state.pointer.x * .17, 3, delta)
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, .18 - state.pointer.y * .12, 3, delta)
  })
  const metal = { color: '#7C8798', metalness: .9, roughness: .3 }
  function Beam({ position, rotation = [0, 0, 0], length = 3.2, orange = false }: {position: [number, number, number], rotation?: [number, number, number], length?: number, orange?: boolean}) {
    return <group position={position} rotation={rotation}>
      {[-.3, .3].map(y => <RoundedBox key={y} args={[length, .09, .65]} radius={.025} position={[0, y, 0]}><meshStandardMaterial {...metal} color={orange ? '#2A347D' : metal.color} /></RoundedBox>)}
      <RoundedBox args={[length, .55, .09]} radius={.015}><meshStandardMaterial {...metal} color={orange ? '#2A347D' : metal.color} /></RoundedBox>
      {[-length / 2 + .18, length / 2 - .18].map(x => <mesh key={x} position={[x, .36, .2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.065, .065, .035, 6]} /><meshStandardMaterial color="#C6CDD8" metalness={1} roughness={.22} /></mesh>)}
    </group>
  }
  return <Float enabled={!reduced} speed={1.2} rotationIntensity={.08} floatIntensity={.35}><group ref={group} rotation={[.18, -.48, -.12]} position={[0, .2, 0]}>
    <Beam position={[0, -.95, .7]} length={3.9} />
    <Beam position={[0, -.95, -1.05]} length={3.9} />
    <Beam position={[-1.35, .25, -.15]} rotation={[0, 0, Math.PI / 2]} length={3.1} />
    <Beam position={[1.35, .55, -.15]} rotation={[0, 0, Math.PI / 2]} length={3.7} />
    <Beam position={[0, 2.08, -.15]} length={3.9} orange />
    <Beam position={[0, -.15, -.15]} rotation={[0, 0, .66]} length={2.8} />
    <group position={[-1.9, 1.8, 1]} rotation={[.4, .3, .2]}><mesh><torusGeometry args={[.24, .085, 6, 6]} /><meshStandardMaterial color="#B4BECC" metalness={1} roughness={.24} /></mesh></group>
    <group position={[2, -.5, .9]} rotation={[.2, .5, -.6]}><mesh><cylinderGeometry args={[.12, .12, .7, 20]} /><meshStandardMaterial {...metal} /></mesh><mesh position={[0,.4,0]}><cylinderGeometry args={[.23,.23,.15,6]} /><meshStandardMaterial {...metal} /></mesh></group>
  </group></Float>
}

export default function Scene({label}: {label: string}) {
  const reduced = useReducedMotion()
  return <Canvas frameloop={reduced ? 'demand' : 'always'} dpr={[1, 1.6]} camera={{ position: [6, 3.5, 8], fov: 38 }} gl={{ alpha: true, antialias: true }} aria-label={label}>
    <ambientLight intensity={1.1} /><directionalLight position={[4, 7, 5]} intensity={2.6} /><pointLight position={[-4, 1, 3]} color="#6C7BD0" intensity={18} />
    <Suspense fallback={null}>
      <Environment resolution={128}><Lightformer intensity={4} position={[0, 5, -3]} scale={[10, 2, 1]} /><Lightformer intensity={3} position={[5, 0, 2]} rotation={[0, Math.PI / 2, 0]} scale={[4, 8, 1]} /><Lightformer intensity={2} position={[-5, 2, 1]} rotation={[0, Math.PI / 2, 0]} scale={[4, 8, 1]} /></Environment>
      <Assembly reduced={!!reduced} /><ContactShadows frames={1} position={[0, -2, 0]} opacity={.28} scale={12} blur={3} far={5} color="#2A347D" />
    </Suspense>
  </Canvas>
}
