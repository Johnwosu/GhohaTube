function Footer() {
  return (
    <footer className="site-footer">
      <div className="container text-center">

        <h5 className="fw-bold">GhohaTube</h5>

        <p>
          Discover movies. Explore ratings. Read critic reviews.
        </p>

        <hr />

        <small>
          &copy; {new Date().getFullYear()} GhohaTube.
          All rights reserved.
        </small>

      </div>
    </footer>
  )
}

export default Footer