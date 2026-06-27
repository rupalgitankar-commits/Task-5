import { createContext, useContext, useState, useCallback } from 'react'
import axios from 'axios'

const WeatherContext = createContext()

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || 'YOUR_API_KEY_HERE'
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather?units=metric&q='
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast?units=metric&q='

export function WeatherProvider({ children }) {
  const [currentWeather, setCurrentWeather] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [searchedCity, setSearchedCity] = useState('')

  const fetchWeather = useCallback(async (city) => {
    if (!city.trim()) return
    setLoading(true)
    setError(null)
    try {
      const [weatherRes, forecastRes] = await Promise.all([
        axios.get(`${BASE_URL}${city}&appid=${API_KEY}`),
        axios.get(`${FORECAST_URL}${city}&appid=${API_KEY}`)
      ])
      setCurrentWeather(weatherRes.data)
      setForecast(forecastRes.data)
      setSearchedCity(city)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch weather data')
    } finally {
      setLoading(false)
    }
  }, [])

  const getWeatherCondition = () => {
    if (!currentWeather) return 'clear'
    const id = currentWeather.weather[0].id
    if (id >= 200 && id < 300) return 'thunderstorm'
    if (id >= 300 && id < 400) return 'drizzle'
    if (id >= 500 && id < 600) return 'rain'
    if (id >= 600 && id < 700) return 'snow'
    if (id >= 700 && id < 800) return 'fog'
    if (id === 800) return 'clear'
    if (id > 800) return 'cloudy'
    return 'clear'
  }

  return (
    <WeatherContext.Provider value={{
      currentWeather, forecast, loading, error, searchedCity,
      fetchWeather, getWeatherCondition
    }}>
      {children}
    </WeatherContext.Provider>
  )
}

export function useWeather() {
  const context = useContext(WeatherContext)
  if (!context) throw new Error('useWeather must be used within WeatherProvider')
  return context
}
