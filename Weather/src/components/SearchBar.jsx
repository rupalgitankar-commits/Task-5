import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MapPin, Loader2 } from 'lucide-react'
import { useWeather } from '../context/WeatherContext'

export default function SearchBar() {
  const [query, setQuery] = useState('')
  const [isExpanded, setIsExpanded] = useState(true)
  const { fetchWeather, loading, searchedCity } = useWeather()
  const inputRef = useRef()

  useEffect(() => {
    if (searchedCity) setIsExpanded(false)
  }, [searchedCity])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (query.trim()) {
      fetchWeather(query.trim())
      setTimeout(() => setIsExpanded(false), 600)
    }
  }

  return (
    <div className="flex items-center justify-center w-full">
      <AnimatePresence mode="wait">
        {isExpanded ? (
          <motion.form
            key="expanded"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
            className="w-full max-w-lg"
          >
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-2xl blur-lg group-hover:blur-xl transition-all opacity-60" />
              <div className="relative flex items-center bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl overflow-hidden shadow-2xl">
                <div className="pl-5">
                  <MapPin className="w-5 h-5 text-cyan-400" />
                </div>
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search any city..."
                  className="flex-1 bg-transparent px-4 py-4 text-lg text-white placeholder-white/40 outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  className="mr-2 p-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Search className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </motion.form>
        ) : (
          <motion.button
            key="collapsed"
            onClick={() => { setIsExpanded(true); setQuery('') }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full text-white/70 hover:text-white hover:bg-white/15 transition-all"
          >
            <MapPin className="w-4 h-4 text-cyan-400" />
            <span className="font-medium">{searchedCity}</span>
            <Search className="w-3.5 h-3.5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
