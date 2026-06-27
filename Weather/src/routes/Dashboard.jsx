import { motion } from 'framer-motion'
import { useWeather } from '../context/WeatherContext'
import SearchBar from '../components/SearchBar'
import MetricsDock from '../components/MetricsDock'
import { CloudRain, Sun, Cloud, CloudSnow, CloudLightning, CloudFog } from 'lucide-react'

const weatherIcons = {
  clear: Sun,
  cloudy: Cloud,
  rain: CloudRain,
  drizzle: CloudRain,
  snow: CloudSnow,
  thunderstorm: CloudLightning,
  fog: CloudFog,
}

export default function Dashboard() {
  const { currentWeather, loading, error, searchedCity, getWeatherCondition } = useWeather()
  const condition = getWeatherCondition()
  const WeatherIcon = weatherIcons[condition] || Sun

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen flex flex-col items-center px-4"
    >
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-3xl mx-auto pt-16 pb-32">
        {!currentWeather && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h1 className="text-5xl sm:text-7xl font-bold mb-4 bg-gradient-to-r from-white via-cyan-200 to-blue-300 bg-clip-text text-transparent">
              WeatherAI
            </h1>
            <p className="text-lg text-white/50 max-w-md mx-auto">
              Real-time weather intelligence with 3D visualization and AI-powered insights
            </p>
          </motion.div>
        )}

        {/* Search Bar */}
        <div className="w-full max-w-lg mb-12">
          <SearchBar />
        </div>

        {/* Loading State */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="w-16 h-16 border-4 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
            <p className="text-white/50">Fetching weather data...</p>
          </motion.div>
        )}

        {/* Error State */}
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="px-6 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300"
          >
            {error}
          </motion.div>
        )}

        {/* Weather Display */}
        {currentWeather && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full text-center"
          >
            <motion.div
              className="flex flex-col items-center mb-8"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', bounce: 0.3, duration: 0.8, delay: 0.3 }}
            >
              <WeatherIcon className="w-24 h-24 text-white/80 mb-4 drop-shadow-lg" />
              <h2 className="text-7xl sm:text-8xl font-bold text-white mb-2 drop-shadow-lg">
                {Math.round(currentWeather.main.temp)}°
              </h2>
              <p className="text-2xl text-white/70 font-medium capitalize">
                {currentWeather.weather[0].description}
              </p>
              <p className="text-lg text-white/40 mt-2">
                {currentWeather.name}, {currentWeather.sys.country}
              </p>
            </motion.div>

            {/* Mini Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex justify-center gap-8 text-white/60"
            >
              <div className="text-center">
                <p className="text-xs uppercase tracking-wider mb-1">High</p>
                <p className="text-xl font-semibold text-white">{Math.round(currentWeather.main.temp_max)}°</p>
              </div>
              <div className="w-px bg-white/10" />
              <div className="text-center">
                <p className="text-xs uppercase tracking-wider mb-1">Low</p>
                <p className="text-xl font-semibold text-white">{Math.round(currentWeather.main.temp_min)}°</p>
              </div>
              <div className="w-px bg-white/10" />
              <div className="text-center">
                <p className="text-xs uppercase tracking-wider mb-1">Sunrise</p>
                <p className="text-xl font-semibold text-white">
                  {new Date(currentWeather.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div className="w-px bg-white/10" />
              <div className="text-center">
                <p className="text-xs uppercase tracking-wider mb-1">Sunset</p>
                <p className="text-xl font-semibold text-white">
                  {new Date(currentWeather.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Metrics Dock */}
      <MetricsDock className="items-center flex justify-center"/>
    </motion.div>
  )
}
