import Navbar from './Navbar'
import WeatherCanvas from './WeatherCanvas'
import { useWeather } from '../context/WeatherContext'

export default function Layout({ children }) {
  const { getWeatherCondition } = useWeather()
  const condition = getWeatherCondition()

  return (
    <div className="relative min-h-screen">
      <WeatherCanvas condition={condition} />
      <Navbar />
      <main className="relative z-10 pt-16">
        {children}
      </main>
    </div>
  )
}
