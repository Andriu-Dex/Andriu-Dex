"use client";

import React from "react";
import "./header.css";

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
    <header className={`header-container-hc ${className}`}>
      <nav className="header-nav-hc">
        <div className="header-brand-hc">
          <a href="#home" className="header-logo-hc">
            Andriu<span className="header-accent-hc">Dev</span>
          </a>
        </div>

        <div className="header-menu-hc">
          <ul className="header-nav-list-hc">
            {navigationItems.map((item) => (
              <li key={item.href} className="header-nav-item-hc">
                <a href={item.href} className="header-nav-link-hc">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <button
          className="header-mobile-toggle-hc"
          aria-label="Toggle mobile menu"
        >
          <span className="header-hamburger-hc"></span>
        </button>
      </nav>
    </header>
  );
};
