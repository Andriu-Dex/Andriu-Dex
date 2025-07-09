"use client";

import React from "react";
import { IContactInfo } from "@/types/portfolio";
import styles from "./Footer.module.css";

interface IFooterProps {
  contactInfo: IContactInfo;
}

export const Footer: React.FC<IFooterProps> = ({ contactInfo }) => {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    ...(contactInfo.github
      ? [
          {
            name: "GitHub",
            url: contactInfo.github,
            icon: (
              <svg
                className={styles.footerSocialIcon}
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
            ),
          },
        ]
      : []),
    ...(contactInfo.linkedIn
      ? [
          {
            name: "LinkedIn",
            url: contactInfo.linkedIn,
            icon: (
              <svg
                className={styles.footerSocialIcon}
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            ),
          },
        ]
      : []),
  ];

  const quickLinks = [
    { name: "Home", href: "#home" },
    { name: "About", href: "#about" },
    { name: "Projects", href: "#projects" },
    { name: "Contact", href: "#contact" },
  ];

  const handleScrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className={styles.footerContainer}>
      <div className={styles.footerContent}>
        <div className={styles.footerMain}>
          <div className={styles.footerGrid}>
            {/* Brand Section */}
            <div className={styles.footerBrand}>
              <h3 className={styles.footerLogo}>
                Andriu<span className={styles.footerLogoAccent}>Dex</span>
              </h3>
              <p className={styles.footerDescription}>
                Full-stack developer passionate about creating innovative web
                solutions and bringing ideas to life through code.
              </p>

              {/* Social Links */}
              {socialLinks.length > 0 && (
                <div className={styles.footerSocial}>
                  <h4 className={styles.footerSocialTitle}>Connect with me</h4>
                  <div className={styles.footerSocialLinks}>
                    {socialLinks.map((link) => (
                      <a
                        key={link.name}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.footerSocialLink}
                        title={link.name}
                      >
                        {link.icon}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Links */}
            <div className={styles.footerLinks}>
              <h4 className={styles.footerLinksTitle}>Quick Links</h4>
              <ul className={styles.footerLinksList}>
                {quickLinks.map((link) => (
                  <li key={link.name}>
                    <button
                      onClick={() => handleScrollToSection(link.href)}
                      className={styles.footerLink}
                    >
                      {link.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div className={styles.footerContact}>
              <h4 className={styles.footerContactTitle}>Get in Touch</h4>
              <div className={styles.footerContactInfo}>
                <div className={styles.footerContactItem}>
                  <svg
                    className={styles.footerContactIcon}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <a
                    href={`mailto:${contactInfo.email}`}
                    className={styles.footerContactLink}
                  >
                    {contactInfo.email}
                  </a>
                </div>

                {contactInfo.phone && (
                  <div className={styles.footerContactItem}>
                    <svg
                      className={styles.footerContactIcon}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                    <a
                      href={`tel:${contactInfo.phone}`}
                      className={styles.footerContactLink}
                    >
                      {contactInfo.phone}
                    </a>
                  </div>
                )}

                <div className={styles.footerContactItem}>
                  <svg
                    className={styles.footerContactIcon}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <span className={styles.footerContactText}>
                    {contactInfo.location}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className={styles.footerBottom}>
          <div className={styles.footerBottomContent}>
            <p className={styles.footerCopyright}>
              © {currentYear} AndriuDex. All rights reserved.
            </p>

            <div className={styles.footerBottomLinks}>
              <span className={styles.footerBottomText}>
                Built with ❤️ using Next.js & CSS Modules
              </span>
            </div>
          </div>

          {/* Back to Top Button */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className={styles.footerBackToTop}
            title="Back to top"
          >
            <svg
              className={styles.footerBackToTopIcon}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 10l7-7m0 0l7 7m-7-7v18"
              />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
};
