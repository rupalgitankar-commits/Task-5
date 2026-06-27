import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Layout from './components/Layout'
import Dashboard from './routes/Dashboard'
import Analytics from './routes/Analytics'
import AiInsights from './routes/AiInsights'

export default function App() {
  const location = useLocation()

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/ai-insights" element={<AiInsights />} />
        </Routes>
      </AnimatePresence>
    </Layout>
  )
}
