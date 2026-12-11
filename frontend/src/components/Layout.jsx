import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./Layout.module.css";

function initialTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// NavLink marks the current page by itself
function navClass({ isActive }) {
  return isActive ? `${styles.link} ${styles.active}` : styles.link;
}

export default function Layout() {
  const [theme, setTheme] = useState(initialTheme);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function handleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
  }

  return (
    <>
      <header className={styles.header}>
        <div className={styles.inner}>
          <span className={styles.logo}>WeldStock</span>
          <div className={styles.right}>
            <nav className={styles.nav} data-testid="nav">
              {user && (
                <NavLink to="/" end className={navClass}>
                  Inventory
                </NavLink>
              )}
              <NavLink to="/despre" className={navClass}>
                About
              </NavLink>
              {user ? (
                <>
                  <span className={styles.user}>{user.nume}</span>
                  <button className={styles.logout} onClick={handleLogout} data-testid="logout">
                    Ieșire
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className={navClass}>
                    Autentificare
                  </NavLink>
                  <NavLink to="/register" className={navClass}>
                    Cont nou
                  </NavLink>
                </>
              )}
            </nav>
            <button
              className={styles.themeToggle}
              onClick={handleTheme}
              aria-pressed={theme === "dark"}
            >
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </button>
          </div>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>WeldStock · Web Technologies project</footer>
    </>
  );
}
