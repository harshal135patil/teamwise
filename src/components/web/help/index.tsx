const HelpSection = () => {
  return (
    <div>
      <div className="home-section">
        <nav className="navbar navbar-expand-lg">
          <div className="container custom-container">
            <div className="main-menu">
              <a className="navbar-brand" href="index.html">
                <img src="assets/images/logo/logo.svg" alt="" />
              </a>
              <div>
                <button
                  className="navbar-toggler collapsed"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#navbarSupportedContent"
                  aria-controls="navbarSupportedContent"
                  aria-expanded="false"
                  aria-label="Toggle navigation"
                >
                  <i className="fa fa-bars"> </i>
                </button>
                <div className="collapse navbar-collapse" id="navbarSupportedContent">
                  <ul className="navbar-nav menu">
                    <li className="nav-item active">
                      <a
                        className="nav-link"
                        href="https://themeforest.net/user/pixelstrap"
                        role="button"
                        aria-haspopup="true"
                        aria-expanded="false"
                        target="_blank"
                      >
                        Purchase
                      </a>
                    </li>
                    <li className="nav-item">
                      <a
                        className="nav-link"
                        href="https://support.pixelstrap.com/"
                        role="button"
                        aria-haspopup="true"
                        aria-expanded="false"
                        target="_blank"
                      >
                        Support
                      </a>
                    </li>
                    <li className="nav-item">
                      <a
                        className="nav-link"
                        href="https://landing.pixelstrap.net/react/multikart/"
                        role="button"
                        aria-haspopup="true"
                        aria-expanded="false"
                        target="_blank"
                      >
                        Demo
                      </a>
                    </li>
                    <li className="nav-item">
                      <a
                        className="nav-link"
                        href="features.html"
                        role="button"
                        aria-haspopup="true"
                        aria-expanded="false"
                        target="_blank"
                      >
                        Feature{' '}
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
              <ul className="nav-right">
                <li>
                  <div className="btn-group">
                    <a className="decrease btn btn-doc" href="#" title="Decrease font size">
                      A-
                    </a>
                    <a className="reset btn btn-doc" href="#" title="Default font size">
                      A
                    </a>
                    <a className="increase btn btn-doc" href="#" title="Increase font size">
                      A+
                    </a>
                  </div>
                </li>
                <li>
                  <a className="btn btn-light mode" href="#" title="Dark">
                    <i className="fa fa-moon-o"></i>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </nav>
        <div className="container custom-container">
          <div className="document">TeamWise documentation</div>
          <div className="top-heading">
            <h2>Chat, collaborate, and create teams effortlessly with Teamwise</h2>
            <div className="home-search">
              <input type="search" name="text" placeholder="Search..." />
              <i className="fa fa-search" aria-hidden="true"></i>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HelpSection
