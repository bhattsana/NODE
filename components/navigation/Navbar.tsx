"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";

const links = [
  { number: "01", name: "Home", href: "/" },
  { number: "02", name: "About", href: "/about" },
  { number: "03", name: "Community", href: "/community" },
  { number: "04", name: "Initiatives", href: "/initiatives" },
  { number: "05", name: "Events", href: "/events" },
  { number: "06", name: "Join NODE", href: "/join" },
  { number: "07", name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = open ? "hidden" : "";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="navbar container">
        <Link href="/" className="navbar-logo" onClick={() => setOpen(false)}>
            <Image
                src="/node-logo-v2.png"
                alt="NODE"
                width={120}
                height={50}
                priority
                className="navbar-logo-image"
            />
        </Link>
        

        <button
          className={`menu-toggle ${open ? "active" : ""}`}
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="node-menu"
          aria-label={open ? "Close navigation" : "Open navigation"}
        >
          <span>{open ? "CLOSE" : "MENU"}</span>
          <span className="menu-icon">
            <i />
            <i />
          </span>
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="node-menu"
            className="menu-overlay"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="menu-inner container">
              <div className="menu-top">
                <span className="eyebrow">NODE / NAVIGATION</span>
                <span className="eyebrow">EXPLORE THE NETWORK</span>
              </div>

              <nav className="menu-links" aria-label="Main navigation">
                {links.map((link, index) => (
                  <motion.div
                    key={link.number}
                    initial={{ opacity: 0, y: 35 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.12 + index * 0.07,
                      duration: 0.45,
                    }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="menu-link"
                    >
                      <span className="menu-number">{link.number}</span>
                      <span>{link.name}</span>
                      <span className="menu-arrow">↗</span>
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="menu-bottom">
                <span className="eyebrow">
                  IDEAS CONNECT HERE.
                </span>
                <span className="eyebrow orange">
                  CONNECT. BUILD. LAUNCH.
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
