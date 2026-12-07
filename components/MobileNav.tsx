"use client";
import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import RawThreadLogo from "./brand/RawThreadLogo";

interface MobileNavProps {
  links: { href: string; label: string }[];
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileNav({ links, isOpen, onClose }: MobileNavProps) {
  const pathname = usePathname();

  // Lock body scroll & support Escape key when open
  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="drawer-backdrop" onClick={onClose} aria-hidden />

      {/* Slide-out Panel */}
      <div
        className="fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] bg-white text-zinc-950 flex flex-col shadow-2xl"
        style={{ animation: "slideInLeft 0.3s cubic-bezier(0.32,0,0.67,0) forwards" }}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 h-16 border-b border-zinc-200">
          <Link href="/" onClick={onClose} aria-label="RAW THREAD Home">
            <RawThreadLogo
              size="sm"
              concept="S"
              variant="dark"
              showTagline={false}
            />
          </Link>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="p-2 text-zinc-950 hover:opacity-60 transition-opacity cursor-pointer"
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
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-5" aria-label="Mobile Navigation">
          {links.map((l, i) => {
            const isActive = l.href === pathname && !l.href.includes("?");
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={onClose}
                className={`text-2xl font-bold tracking-tight transition-colors animate-fade-up opacity-0 flex items-center justify-between ${
                  isActive
                    ? "text-zinc-950 underline decoration-2 underline-offset-4"
                    : "text-zinc-800 hover:text-zinc-950"
                }`}
                style={{
                  animationDelay: `${i * 0.05}s`,
                  animationFillMode: "forwards",
                }}
              >
                <span>{l.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer quick links */}
        <div className="px-6 py-5 border-t border-zinc-200 flex items-center gap-6 bg-zinc-50">
          <Link
            href="/search"
            onClick={onClose}
            className="text-sm font-medium text-zinc-700 hover:text-zinc-950 transition-colors"
          >
            Search
          </Link>
          <Link
            href="/wishlist"
            onClick={onClose}
            className="text-sm font-medium text-zinc-700 hover:text-zinc-950 transition-colors"
          >
            Wishlist
          </Link>
        </div>
      </div>
    </>
  );
}
