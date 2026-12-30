"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { NavbarContent } from "@/types/cms";

interface NavbarProps {
  content?: NavbarContent;
}

export default function Navbar({
  content = DEFAULT_SITE_CONTENT.navbar,
}: NavbarProps) {
  const [solid, setSolid] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const links =
    content.links && content.links.length > 0
      ? content.links
      : DEFAULT_SITE_CONTENT.navbar.links;

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = links
      .map((l) => l.href.replace(/^#/, ""))
      .filter(Boolean)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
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
  }, [links]);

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
      href={content.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      {content.hireLabel}
    </a>
  );

  return (
    <nav id="nav" className={solid ? "solid" : undefined}>
      <a href="#" className="logo">
        {content.brandPrefix}
        <b>.</b>
        {content.brandSuffix}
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
        {links.map((link, idx) => {
          const targetId = link.href.replace(/^#/, "");
          return (
            <li key={`${link.href}-${idx}`}>
              <a
                href={link.href}
                className={targetId && activeId === targetId ? "active" : undefined}
              >
                {link.label}
              </a>
            </li>
          );
        })}
        <li className="mobile-only" id="menu-hire">
          {isMobile ? hireLink : null}
        </li>
      </ul>
      {!isMobile ? hireLink : null}
    </nav>
  );
}
