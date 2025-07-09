"use client";

import React from "react";
import styles from "./Header.module.css";

interface IHeaderProps {
  className?: string;
}

export const Header: React.FC<IHeaderProps> = ({ className = "" }) => {
  const navigationItems = [
    { href: "#home", label: "Home" },
    { href: "#about", label: "About" },
    { href: "#projects", label: "Projects" },
    { href: "#skills", label: "Skills" },
    { href: "#contact", label: "Contact" },
  ];

  return (
    <header className={`${styles.headerContainer} ${className}`}>
      <nav className={styles.headerNav}>
        <div className={styles.headerBrand}>
          <a href="#home" className={styles.headerLogo}>
            Andriu<span className={styles.headerAccent}>Dev</span>
          </a>
        </div>

        <div className={styles.headerMenu}>
          <ul className={styles.headerNavList}>
            {navigationItems.map((item) => (
              <li key={item.href} className={styles.headerNavItem}>
                <a href={item.href} className={styles.headerNavLink}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <button
          className={styles.headerMobileToggle}
          aria-label="Toggle mobile menu"
        >
          <span className={styles.headerHamburger}></span>
        </button>
      </nav>
    </header>
  );
};
