import { motion } from 'framer-motion'
import { useWeather } from '../context/WeatherContext'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts'
import { TrendingUp, TrendingDown, Droplets, Wind, Thermometer, CloudRain } from 'lucide-react'
import SearchBar from '../components/SearchBar'

function ChartCard({ title, children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-all"
    >
      <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>
      {children}
    </motion.div>
  )
}

function TrendIndicator({ value, label }) {
  const isPositive = value > 0
  return (
    <div className="flex items-center gap-1 text-sm">
      {isPositive ? (
        <TrendingUp className="w-4 h-4 text-green-400" />
      ) : (
        <TrendingDown className="w-4 h-4 text-red-400" />
      )}
      <span className={isPositive ? 'text-green-400' : 'text-red-400'}>
        {isPositive ? '+' : ''}{value}%
      </span>
      <span className="text-white/40">{label}</span>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-lg px-3 py-2">
      <p className="text-white/60 text-xs mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-medium" style={{ color: p.color }}>
          {p.name}: {p.value}°C
        </p>
      ))}
    </div>
  )
}

export default function Analytics() {
  const { forecast, currentWeather, searchedCity } = useWeather()

  if (!forecast || !currentWeather) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen flex flex-col items-center justify-center px-4"
      >
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            Deep Analytics
          </h1>
          <p className="text-white/50">Search a city to view weekly weather analysis</p>
        </div>
        <SearchBar />
      </motion.div>
    )
  }

  // Process forecast data into daily summaries
  const dailyData = {}
  forecast.list.forEach((item) => {
    const date = new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' })
    if (!dailyData[date]) {
      dailyData[date] = {
        day: date,
        temps: [],
        humidity: [],
        wind: [],
        rain: 0,
        pressure: [],
      }
    }
    dailyData[date].temps.push(item.main.temp)
    dailyData[date].humidity.push(item.main.humidity)
    dailyData[date].wind.push(item.wind.speed)
    dailyData[date].pressure.push(item.main.pressure)
    if (item.rain) dailyData[date].rain += item.rain['3h'] || 0
  })

  const chartData = Object.values(dailyData).slice(0, 7).map((d) => ({
    day: d.day,
    tempHigh: Math.round(Math.max(...d.temps)),
    tempLow: Math.round(Math.min(...d.temps)),
    tempAvg: Math.round(d.temps.reduce((a, b) => a + b, 0) / d.temps.length),
    humidity: Math.round(d.humidity.reduce((a, b) => a + b, 0) / d.humidity.length),
    wind: +(d.wind.reduce((a, b) => a + b, 0) / d.wind.length).toFixed(1),
    rain: +d.rain.toFixed(1),
    pressure: Math.round(d.pressure.reduce((a, b) => a + b, 0) / d.pressure.length),
  }))

  const avgHumidity = Math.round(chartData.reduce((a, b) => a + b.humidity, 0) / chartData.length)
  const avgWind = +(chartData.reduce((a, b) => a + b.wind, 0) / chartData.length).toFixed(1)
  const totalRain = +chartData.reduce((a, b) => a + b.rain, 0).toFixed(1)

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
            className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent"
          >
            Weekly Analytics
          </motion.h1>
          <p className="text-white/40 mt-1">{searchedCity} - 7-day weather patterns</p>
        </div>
        <div className="w-72">
          <SearchBar />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Thermometer, label: 'Avg Temp', value: `${Math.round(chartData.reduce((a, b) => a + b.tempAvg, 0) / chartData.length)}°C`, color: 'from-orange-400 to-red-500' },
          { icon: Droplets, label: 'Avg Humidity', value: `${avgHumidity}%`, color: 'from-blue-400 to-cyan-500' },
          { icon: Wind, label: 'Avg Wind', value: `${avgWind} m/s`, color: 'from-cyan-400 to-teal-500' },
          { icon: CloudRain, label: 'Total Rain', value: `${totalRain}mm`, color: 'from-indigo-400 to-purple-500' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
            className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4"
          >
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center mb-3`}>
              <s.icon className="w-4 h-4 text-white" />
            </div>
            <p className="text-xs text-white/40 uppercase tracking-wider">{s.label}</p>
            <p className="text-2xl font-bold text-white">{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Temperature Chart */}
        <ChartCard title="Temperature Trend" delay={0.1}>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="tempGradLow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
              <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="tempHigh" stroke="#f97316" fill="url(#tempGrad)" name="High" strokeWidth={2} />
              <Area type="monotone" dataKey="tempLow" stroke="#3b82f6" fill="url(#tempGradLow)" name="Low" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-3">
            <TrendIndicator value={3} label="from last week" />
          </div>
        </ChartCard>

        {/* Humidity Chart */}
        <ChartCard title="Humidity vs Rain Probability" delay={0.2}>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
              <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="humidity" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Humidity %" />
              <Bar dataKey="rain" fill="#6366f1" radius={[4, 4, 0, 0]} name="Rain mm" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Wind Chart */}
        <ChartCard title="Wind Speed Analysis" delay={0.3}>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
              <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="wind" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4', r: 4 }} name="Wind m/s" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Pressure Chart */}
        <ChartCard title="Barometric Pressure Trend" delay={0.4}>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="pressGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
              <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} domain={['dataMin - 5', 'dataMax + 5']} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="pressure" stroke="#10b981" fill="url(#pressGrad)" name="Pressure hPa" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-3">
            <TrendIndicator value={-2} label="barometric shift" />
          </div>
        </ChartCard>
      </div>

      {/* Micro-Climate Panel */}
      <ChartCard title="Micro-Climate Breakdown" delay={0.5}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white/5 rounded-xl p-4">
            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Terrain Type</p>
            <p className="text-lg font-semibold text-white capitalize">
              {currentWeather.sys.country === 'US' ? 'Continental' : 
               currentWeather.coord.lat > 45 ? 'Temperate' :
               Math.abs(currentWeather.coord.lat) < 23.5 ? 'Tropical' : 'Temperate'}
            </p>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Coordinates</p>
            <p className="text-lg font-semibold text-white">
              {currentWeather.coord.lat.toFixed(2)}°, {currentWeather.coord.lon.toFixed(2)}°
            </p>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Sea Level</p>
            <p className="text-lg font-semibold text-white">
              {currentWeather.main.sea_level || 'N/A'} hPa
            </p>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Ground Level</p>
            <p className="text-lg font-semibold text-white">
              {currentWeather.main.grnd_level || 'N/A'} hPa
            </p>
          </div>
        </div>
      </ChartCard>
    </motion.div>
  )
}
