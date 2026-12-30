"use client";

import { useEffect, useRef, useState } from "react";

const NAV_LINKS = [
  { href: "#promotion", id: "promotion", label: "Promotion" },
  { href: "#aftermovies", id: "aftermovies", label: "After Movies" },
  { href: "#grade", id: "grade", label: "Colour" },
  { href: "#about", id: "about", label: "About" },
  { href: "#contact", id: "contact", label: "Contact" },
];

const WHATSAPP_HREF =
  "https://wa.me/919370863774?text=Hi%20Maheshh%2C%20I%20saw%20your%20portfolio%20and%20want%20to%20discuss%20a%20project.";

export default function Navbar() {
  const [solid, setSolid] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((sec) => io.observe(sec));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const update = () => {
      setIsMobile(mq.matches);
      setMenuOpen(false);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const hireLink = (
    <a
      className="hire"
      id="hire"
      href={WHATSAPP_HREF}
      target="_blank"
      rel="noopener noreferrer"
    >
      Available — Hire me
    </a>
  );

  return (
    <nav id="nav" className={solid ? "solid" : undefined}>
      <a href="#" className="logo">
        Maheshh<b>.</b>K
      </a>
      <button
        ref={menuBtnRef}
        className="menu-btn"
        aria-label="Menu"
        aria-controls="menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        ☰
      </button>
      <ul
        id="menu"
        className={menuOpen ? "open" : undefined}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) {
            setMenuOpen(false);
          }
        }}
      >
        {NAV_LINKS.map((link) => (
          <li key={link.id}>
            <a
              href={link.href}
              className={activeId === link.id ? "active" : undefined}
            >
              {link.label}
            </a>
          </li>
        ))}
        <li className="mobile-only" id="menu-hire">
          {isMobile ? hireLink : null}
        </li>
      </ul>
      {!isMobile ? hireLink : null}
    </nav>
  );
}

