import { useRef, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Canvas, useFrame } from '@react-three/fiber'
import { useWeather } from '../context/WeatherContext'
import { Brain, Shield, Zap, AlertTriangle, TrendingUp, Shirt, Plane, Battery } from 'lucide-react'
import SearchBar from '../components/SearchBar'
import * as THREE from 'three'

function MorphingSphere({ condition }) {
  const meshRef = useRef()
  const materialRef = useRef()

  const color = useMemo(() => {
    const colors = {
      clear: '#f97316',
      cloudy: '#6b7280',
      rain: '#3b82f6',
      snow: '#e5e7eb',
      thunderstorm: '#8b5cf6',
      drizzle: '#60a5fa',
      fog: '#9ca3af',
    }
    return colors[condition] || '#06b6d4'
  }, [condition])

  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.elapsedTime
      meshRef.current.rotation.x = t * 0.2
      meshRef.current.rotation.y = t * 0.3
      
      const scale = 1 + Math.sin(t * 0.5) * 0.1 + Math.sin(t * 0.3) * 0.05
      meshRef.current.scale.setScalar(scale)

      const positions = meshRef.current.geometry.attributes.position
      const original = meshRef.current.geometry.userData.originalPositions
      if (original) {
        for (let i = 0; i < positions.count; i++) {
          const x = original[i * 3]
          const y = original[i * 3 + 1]
          const z = original[i * 3 + 2]
          const noise = Math.sin(x * 3 + t) * Math.cos(y * 3 + t) * 0.15
          positions.array[i * 3] = x + noise
          positions.array[i * 3 + 1] = y + Math.cos(z * 3 + t) * 0.1
          positions.array[i * 3 + 2] = z + noise
        }
        positions.needsUpdate = true
      }
    }
  })

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.5, 4]} />
      <meshStandardMaterial
        ref={materialRef}
        color={color}
        wireframe
        transparent
        opacity={0.6}
        emissive={color}
        emissiveIntensity={0.3}
      />
    </mesh>
  )
}

function AiScene({ condition }) {
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 50 }} style={{ width: '100%', height: '100%' }}>
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -5]} intensity={0.5} color="#06b6d4" />
      <MorphingSphere condition={condition} />
    </Canvas>
  )
}

function DiagnosticPanel({ label, value, icon: Icon, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4 flex items-center gap-4"
    >
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1">
        <p className="text-xs text-white/40 uppercase tracking-wider">{label}</p>
        <p className="text-lg font-semibold text-white">{value}</p>
      </div>
    </motion.div>
  )
}

function GaugeRing({ value, max, label, color, delay }) {
  const circumference = 2 * Math.PI * 45
  const progress = (value / max) * circumference

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="flex flex-col items-center"
    >
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
          <motion.circle
            cx="50" cy="50" r="45"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - progress }}
            transition={{ duration: 1.5, delay: delay + 0.3, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-white">{value}</span>
          <span className="text-xs text-white/40">{label}</span>
        </div>
      </div>
    </motion.div>
  )
}

export default function AiInsights() {
  const { currentWeather, forecast, searchedCity, getWeatherCondition } = useWeather()
  const condition = getWeatherCondition()

  if (!currentWeather) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen flex flex-col items-center justify-center px-4"
      >
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-violet-400 to-fuchsia-500 bg-clip-text text-transparent">
            AI Climate Predictor
          </h1>
          <p className="text-white/50">Search a city to activate AI-powered weather diagnostics</p>
        </div>
        <SearchBar />
      </motion.div>
    )
  }

  // Generate simulated AI diagnostics
  const stabilityScore = Math.round(70 + Math.random() * 25)
  const comfortIndex = Math.round(60 + Math.random() * 30)
  const uvIndex = Math.round(Math.random() * 10 + 1)

  const suggestions = []
  if (currentWeather.main.temp > 30) suggestions.push({ icon: Shirt, text: 'Wear light, breathable clothing', color: 'bg-orange-500/20' })
  if (currentWeather.main.temp < 5) suggestions.push({ icon: Shirt, text: 'Bundle up with warm layers', color: 'bg-blue-500/20' })
  if (currentWeather.wind.speed > 10) suggestions.push({ icon: Plane, text: 'Avoid open areas - high wind advisory', color: 'bg-cyan-500/20' })
  if (currentWeather.main.humidity > 80) suggestions.push({ icon: Battery, text: 'High humidity - expect slower evaporation', color: 'bg-purple-500/20' })
  if (currentWeather.weather[0].id >= 500 && currentWeather.weather[0].id < 600) suggestions.push({ icon: Shield, text: 'Rain expected - carry an umbrella', color: 'bg-indigo-500/20' })
  if (suggestions.length === 0) suggestions.push({ icon: Zap, text: 'Great conditions for outdoor activities', color: 'bg-green-500/20' })

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen px-4 py-8 max-w-7xl mx-auto"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl font-bold bg-gradient-to-r from-violet-400 to-fuchsia-500 bg-clip-text text-transparent"
          >
            AI Climate Predictor
          </motion.h1>
          <p className="text-white/40 mt-1">{searchedCity} - Atmospheric analysis</p>
        </div>
        <div className="w-72">
          <SearchBar />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Core Visualization */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden"
          style={{ minHeight: 400 }}
        >
          <div className="h-64">
            <AiScene condition={condition} />
          </div>
          <div className="p-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Brain className="w-5 h-5 text-violet-400" />
              <span className="text-sm text-white/60 uppercase tracking-wider">AI Core Active</span>
            </div>
            <p className="text-white/80 text-sm">
              Analyzing atmospheric patterns for <span className="text-white font-medium">{searchedCity}</span>
            </p>
          </div>
        </motion.div>

        {/* Diagnostic Readouts */}
        <div className="lg:col-span-2 space-y-4">
          {/* Gauge Rings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6"
          >
            <h3 className="text-lg font-semibold text-white mb-6">Atmospheric Diagnostics</h3>
            <div className="flex justify-around flex-wrap gap-4">
              <GaugeRing value={stabilityScore} max={100} label="Stability" color="#10b981" delay={0.4} />
              <GaugeRing value={comfortIndex} max={100} label="Comfort" color="#06b6d4" delay={0.5} />
              <GaugeRing value={uvIndex} max={11} label="UV Index" color="#f97316" delay={0.6} />
              <GaugeRing value={currentWeather.main.humidity} max={100} label="Humidity" color="#3b82f6" delay={0.7} />
            </div>
          </motion.div>

          {/* Diagnostic Panels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DiagnosticPanel
              label="Atmospheric Stability"
              value={stabilityScore > 80 ? 'Stable' : stabilityScore > 60 ? 'Moderate' : 'Unstable'}
              icon={Shield}
              color={stabilityScore > 80 ? 'bg-green-500/20' : stabilityScore > 60 ? 'bg-yellow-500/20' : 'bg-red-500/20'}
              delay={0.5}
            />
            <DiagnosticPanel
              label="Air Quality Index"
              value={currentWeather.main.humidity < 60 ? 'Good' : currentWeather.main.humidity < 80 ? 'Moderate' : 'Poor'}
              icon={Zap}
              color="bg-violet-500/20"
              delay={0.6}
            />
            <DiagnosticPanel
              label="Weather Alert"
              value={currentWeather.weather[0].id >= 500 ? 'Active Advisory' : 'No Alerts'}
              icon={AlertTriangle}
              color={currentWeather.weather[0].id >= 500 ? 'bg-orange-500/20' : 'bg-green-500/20'}
              delay={0.7}
            />
            <DiagnosticPanel
              label="Trend Forecast"
              value={forecast ? 'Data Available' : 'Awaiting Data'}
              icon={TrendingUp}
              color="bg-cyan-500/20"
              delay={0.8}
            />
          </div>

          {/* Smart Suggestions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6"
          >
            <h3 className="text-lg font-semibold text-white mb-4">Dynamic Smart Suggestions</h3>
            <div className="space-y-3">
              {suggestions.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + i * 0.1 }}
                  className="flex items-center gap-3 p-3 bg-white/5 rounded-xl"
                >
                  <div className={`p-2 rounded-lg ${s.color}`}>
                    <s.icon className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-white/80 text-sm">{s.text}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
