import { Link, useLocation } from 'react-router-dom';

function Navbar() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { path: '/', label: 'الرئيسية' },
    { path: '/college/prep-engineering', label: 'إعدادي هندسه' },
    { path: '/profile', label: 'البروفايل' }
  ];

  return (
    <nav className="navbar navbar-expand-lg bg-primary shadow-lg sticky-top" dir="rtl">
      <div className="container">

        {/* Logo */}
        <Link className="navbar-brand d-flex align-items-center gap-2 text-white" to="/">
          <div className="bg-white rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: '45px', height: '45px' }}>
            <i className="fa-solid fa-graduation-cap text-primary fs-4"></i>
          </div>

          <div className="d-none d-sm-block">
            <div className="fw-bold fs-5">منصة التعليم الهندسي</div>
            <small className="opacity-75">تعلم بذكاء، انجح بتميز</small>
          </div>
        </Link>

        {/* Toggler */}
        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Menu */}
        <div className="collapse navbar-collapse" id="navbarContent">

          {/* Links */}
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 text-center text-lg-start">
            {navLinks.map((link) => (
              <li className="nav-item" key={link.path}>
                <Link
                  to={link.path}
                  className={`nav-link px-3 py-2 rounded ${
                    isActive(link.path)
                      ? 'bg-white text-primary fw-bold'
                      : 'text-white opacity-75'
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Buttons */}
          <div className="d-flex gap-2 mt-3 mt-lg-0 justify-content-center">

            <Link
              to="/"
              className="btn btn-light text-primary fw-bold"
            >
              ابدأ التعلم
            </Link>

            <Link
              to="/login"
              className="btn btn-outline-light fw-semibold"
            >
              تسجيل الدخول
            </Link>

          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;