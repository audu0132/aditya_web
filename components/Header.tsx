"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import MobileNav from "./MobileNav";
import RawThreadLogo from "./brand/RawThreadLogo";

export default function Header() {
  const { totalItems, toggleCart } = useCart();
  const { count: wishCount } = useWishlist();
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [scrolled, setScrolled] = useState(false);
  const [isDarkBg, setIsDarkBg] = useState(isHome);
  const [mobileOpen, setMobileOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number | null>(null);

  const updateThemeFromPosition = useCallback(() => {
    if (typeof window === "undefined") return;

    const scrollY =
      window.scrollY ||
      document.documentElement.scrollTop ||
      document.body.scrollTop ||
      0;

    setScrolled(scrollY > 20);

    const headerEl = headerRef.current;
    const headerRect = headerEl?.getBoundingClientRect();
    const probeY = headerRect
      ? Math.max(0, headerRect.top + headerRect.height / 2)
      : 32;

    const darkSections = document.querySelectorAll<HTMLElement>(
      '[data-nav-theme="dark"]'
    );

    let overDark = false;
    for (let i = 0; i < darkSections.length; i++) {
      const rect = darkSections[i].getBoundingClientRect();
      if (rect.height > 0 && rect.top <= probeY && rect.bottom >= probeY) {
        overDark = true;
        break;
      }
    }

    setIsDarkBg(overDark);
  }, []);

  // Re-evaluate immediately when route changes (prevents stale dark state across pages)
  useEffect(() => {
    setIsDarkBg(isHome);
    const id = requestAnimationFrame(updateThemeFromPosition);
    return () => cancelAnimationFrame(id);
  }, [pathname, isHome, updateThemeFromPosition]);

  // Listen to scroll and resize via requestAnimationFrame to prevent flicker
  useEffect(() => {
    const onScrollOrResize = () => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        updateThemeFromPosition();
      });
    };

    updateThemeFromPosition();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [updateThemeFromPosition]);

  const navLinks = [
    { href: "/shop", label: "Shop" },
    { href: "/shop?sort=new", label: "New Arrivals" },
    { href: "/shop?badge=Best+Seller", label: "Best Sellers" },
    { href: "/collections", label: "Collections" },
    { href: "/about", label: "About" },
  ];

  // Consistent surface & contrast rules:
  // - Dark background at top of homepage -> subtle dark gradient scrim + white text/logo
  // - Dark background while scrolled -> dark translucent bar + white text/logo
  // - Light background (all inner pages + light sections) -> crisp white bar + black text/logo
  const headerSurfaceClass = isDarkBg
    ? scrolled
      ? "bg-zinc-950/90 backdrop-blur-md border-b border-white/10 shadow-sm"
      : "bg-gradient-to-b from-zinc-950/80 via-zinc-950/40 to-transparent"
    : "bg-white/95 backdrop-blur-md border-b border-zinc-200/80 shadow-sm";

  const logoVariant = isDarkBg ? "light" : "dark";
  const iconToneClass = isDarkBg ? "text-white" : "text-zinc-950";
  const badgeToneClass = isDarkBg
    ? "bg-white text-zinc-950"
    : "bg-zinc-950 text-white";

  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 left-0 right-0 z-40 h-16 -mb-16 transition-colors duration-300 ${headerSurfaceClass}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
          {/* Logo */}
          <Link
            href="/"
            className="shrink-0 hover:opacity-85 transition-opacity"
            aria-label="RAW THREAD Home"
          >
            <RawThreadLogo
              size="sm"
              concept="S"
              variant={logoVariant}
              showTagline={false}
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
            {navLinks.map((l) => {
              const isActive =
                l.href === pathname && !l.href.includes("?");
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`text-sm tracking-wide transition-colors relative group py-1 ${
                    isDarkBg
                      ? isActive
                        ? "text-white font-semibold"
                        : "text-zinc-200 hover:text-white font-medium"
                      : isActive
                      ? "text-zinc-950 font-semibold"
                      : "text-zinc-700 hover:text-zinc-950 font-medium"
                  }`}
                >
                  {l.label}
                  <span
                    className={`absolute bottom-0 left-0 h-0.5 transition-all duration-200 ${
                      isActive ? "w-full" : "w-0 group-hover:w-full"
                    } ${isDarkBg ? "bg-white" : "bg-zinc-950"}`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Action Icons */}
          <div className={`flex items-center gap-2 sm:gap-4 shrink-0 ${iconToneClass}`}>
            {/* Search */}
            <Link
              href="/search"
              aria-label="Search"
              className="hidden sm:flex p-2 rounded-full hover:opacity-65 transition-opacity"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </Link>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishCount})`}
              className="hidden sm:flex relative p-2 rounded-full hover:opacity-65 transition-opacity"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {wishCount > 0 && (
                <span
                  className={`absolute top-1 right-1 text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center ${badgeToneClass}`}
                >
                  {wishCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <button
              onClick={() => toggleCart(true)}
              aria-label={`Shopping bag (${totalItems} items)`}
              className="relative p-2 rounded-full hover:opacity-65 transition-opacity cursor-pointer"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              {totalItems > 0 && (
                <span
                  className={`absolute top-1 right-1 text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center ${badgeToneClass}`}
                >
                  {totalItems}
                </span>
              )}
            </button>

            {/* Hamburger (mobile & tablet) */}
            <button
              className="lg:hidden p-2 rounded-full hover:opacity-65 transition-opacity cursor-pointer"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <MobileNav
        links={navLinks}
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
    </>
  );
}
