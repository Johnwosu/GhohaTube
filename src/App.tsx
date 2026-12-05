import { Routes, Route } from 'react-router-dom'

import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import MovieDetails from './pages/MovieDetails'

import './App.css'

function App() {
  return (
    <div className="app-layout">

      <Header />

      <main className="main-content">

        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/movies/:id"
            element={<MovieDetails />}
          />
        </Routes>

      </main>

      <Footer />

    </div>
  )
}

export default App