import { motion } from 'framer-motion'
import { Wind, Droplets, Thermometer, Eye, Gauge, Sun } from 'lucide-react'
import { useWeather } from '../context/WeatherContext'

function MetricCard({ icon: Icon, label, value, unit, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="flex items-center justify-center gap-4 px-6 py-4 min-h-[72px] bg-white/5 backdrop-blur-md border border-white/10 rounded-xl hover:bg-white/10 transition-all group"
    >
      <div className={`p-3 rounded-lg ${color} group-hover:scale-110 transition-transform`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-xs text-white/40 uppercase tracking-wider">{label}</p>
        <p className="text-xl font-semibold text-white">
          {value}<span className="text-sm text-white/50 ml-1">{unit}</span>
        </p>
      </div>
    </motion.div>
  )
}

export default function MetricsDock() {
  const { currentWeather } = useWeather()

  if (!currentWeather) return null

  const metrics = [
    { icon: Wind, label: 'Wind', value: currentWeather.wind.speed.toFixed(1), unit: 'm/s', color: 'bg-cyan-500/20' },
    { icon: Droplets, label: 'Humidity', value: currentWeather.main.humidity, unit: '%', color: 'bg-blue-500/20' },
    { icon: Thermometer, label: 'Feels Like', value: Math.round(currentWeather.main.feels_like), unit: '°C', color: 'bg-orange-500/20' },
    { icon: Eye, label: 'Visibility', value: (currentWeather.visibility / 1000).toFixed(1), unit: 'km', color: 'bg-purple-500/20' },
    { icon: Gauge, label: 'Pressure', value: currentWeather.main.pressure, unit: 'hPa', color: 'bg-green-500/20' },
    { icon: Sun, label: 'Clouds', value: currentWeather.clouds.all, unit: '%', color: 'bg-yellow-500/20' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.3 }}
      className="fixed inset-x-0 bottom-6 z-40 p-12
       flex justify-center"
    >
      <div className="mx-auto w-full max-w-3xl px-4 pb-6">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-xl shadow-black/10">
          <div className="flex flex-wrap justify-center gap-4">
            {metrics.map((m, i) => (
              <div key={m.label} className="flex-shrink-0 min-w-[170px]">
                <MetricCard {...m} delay={0.1 * i} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
