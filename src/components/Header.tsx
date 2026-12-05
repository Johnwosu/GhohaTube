import { Link } from 'react-router-dom'

function Header() {
  return (
    <header className="site-header">
      <div className="container d-flex align-items-center justify-content-between flex-wrap gap-3">

        {/* GhohaTube Logo */}
        <Link to="/" className="brand">
          <span className="brand-icon">GT</span>

          <span>
            Ghoha<span className="brand-accent">Tube</span>
          </span>
        </Link>

        {/* Navigation */}
        <nav className="site-navigation" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/#movies">Movies</Link>
        </nav>

      </div>
    </header>
  )
}

export default Header