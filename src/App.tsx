import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import CrossSection from './pages/CrossSection'
import TrafficVolume from './pages/TrafficVolume'
import Pavement from './pages/Pavement'
import Intersection from './pages/Intersection'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="cross-section" element={<CrossSection />} />
          <Route path="traffic-volume" element={<TrafficVolume />} />
          <Route path="pavement" element={<Pavement />} />
          <Route path="intersection" element={<Intersection />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
