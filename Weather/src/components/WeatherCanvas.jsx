import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Points, PointMaterial } from '@react-three/drei'
import * as THREE from 'three'

function ParticleField({ color, count = 2000, speed = 0.5, size = 0.02, spread = 10 }) {
  const ref = useRef()

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * spread
      pos[i + 1] = (Math.random() - 0.5) * spread
      pos[i + 2] = (Math.random() - 0.5) * spread
    }
    return pos
  }, [count, spread])

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * speed * 0.1
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * speed * 0.05) * 0.1
    }
  })

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color={color}
        size={size}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  )
}

function RainEffect() {
  const ref = useRef()
  const count = 3000

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 20
      pos[i + 1] = Math.random() * 20 - 10
      pos[i + 2] = (Math.random() - 0.5) * 20
    }
    return pos
  }, [])

  useFrame(() => {
    if (ref.current) {
      const posArray = ref.current.geometry.attributes.position.array
      for (let i = 1; i < count * 3; i += 3) {
        posArray[i] -= 0.3
        if (posArray[i] < -10) posArray[i] = 10
      }
      ref.current.geometry.attributes.position.needsUpdate = true
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        color="#6eb5ff"
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function SnowEffect() {
  const ref = useRef()
  const count = 2000

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 20
      pos[i + 1] = Math.random() * 20 - 10
      pos[i + 2] = (Math.random() - 0.5) * 20
    }
    return pos
  }, [])

  useFrame((state) => {
    if (ref.current) {
      const posArray = ref.current.geometry.attributes.position.array
      const t = state.clock.elapsedTime
      for (let i = 0; i < count * 3; i += 3) {
        posArray[i] += Math.sin(t + i) * 0.002
        posArray[i + 1] -= 0.02
        posArray[i + 2] += Math.cos(t + i) * 0.002
        if (posArray[i + 1] < -10) posArray[i + 1] = 10
      }
      ref.current.geometry.attributes.position.needsUpdate = true
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#ffffff"
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function SunGlow() {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) {
      ref.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 0.5) * 0.1)
    }
  })
  return (
    <mesh ref={ref} position={[0, 2, -5]}>
      <sphereGeometry args={[1.5, 32, 32]} />
      <meshBasicMaterial color="#ffaa33" transparent opacity={0.15} />
    </mesh>
  )
}

const conditionConfig = {
  clear: { color1: '#ffaa33', color2: '#ff6b35', Component: ParticleField, props: { speed: 0.2, size: 0.015, color: '#ffcc66' } },
  cloudy: { color1: '#556677', color2: '#334455', Component: ParticleField, props: { speed: 0.3, size: 0.025, color: '#8899aa', count: 3000 } },
  rain: { color1: '#1a2a4a', color2: '#0d1b2a', Component: RainEffect, props: {} },
  drizzle: { color1: '#1a2a4a', color2: '#0d1b2a', Component: RainEffect, props: {} },
  snow: { color1: '#1a1a3a', color2: '#0a0a2a', Component: SnowEffect, props: {} },
  thunderstorm: { color1: '#1a0a2a', color2: '#0a0515', Component: RainEffect, props: {} },
  fog: { color1: '#2a3a4a', color2: '#1a2535', Component: ParticleField, props: { speed: 0.1, size: 0.04, color: '#aabbcc', count: 1500 } },
}

export default function WeatherCanvas({ condition = 'clear' }) {
  const config = conditionConfig[condition] || conditionConfig.clear
  const { Component: ParticleComponent, props } = config

  return (
    <div className="fixed inset-0 z-0">
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${config.color1}22 0%, ${config.color2} 70%, #0a0a1a 100%)`,
        }}
      />
      <Canvas
        camera={{ position: [0, 0, 5], fov: 60 }}
        style={{ position: 'absolute', inset: 0 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <ParticleComponent {...props} />
        {condition === 'clear' && <SunGlow />}
      </Canvas>
    </div>
  )
}
