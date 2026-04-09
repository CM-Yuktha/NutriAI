import { Link, useLocation } from "wouter";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { Utensils, BarChart3, History, Upload, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { href: "/", label: "Home", icon: Utensils },
  { href: "/analyze", label: "Analyze", icon: Upload },
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/history", label: "History", icon: History },
];

export function Navigation() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled
          ? "rgba(250,248,244,0.85)"
          : "rgba(250,248,244,0.55)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: scrolled
          ? "1px solid rgba(217,119,6,0.15)"
          : "1px solid transparent",
        boxShadow: scrolled ? "0 4px 24px rgba(0,0,0,0.06)" : "none",
      }}
      data-testid="navigation-header"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group" data-testid="link-logo">
            <div
              className="relative w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105"
              style={{
                background: "linear-gradient(135deg,#d97706,#b45309)",
                boxShadow: "0 4px 14px rgba(217,119,6,0.35)",
              }}
            >
              <Utensils className="w-4 h-4 text-white" />
            </div>
            <span
              className="text-xl font-black"
              style={{
                fontFamily: "'Playfair Display', serif",
                background: "linear-gradient(135deg,#d97706,#b45309)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Āhāra-Viśleṣaṇam
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1" data-testid="nav-desktop">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Button
                  asChild
                  key={item.href}
                  variant="ghost"
                  size="sm"
                  className={`
                    relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all
                    ${isActive
                      ? "text-amber-700"
                      : "text-stone-600 hover:text-stone-900 hover:bg-amber-50/60"
                    }
                  `}
                  style={
                    isActive
                      ? {
                          background: "rgba(217,119,6,0.10)",
                          border: "1px solid rgba(217,119,6,0.20)",
                        }
                      : {}
                  }
                  data-testid={`nav-link-${item.label.toLowerCase()}`}
                >
                  <Link href={item.href}>
                    <Icon className="w-4 h-4" />
                    {item.label}
                    {isActive && (
                      <motion.div
                        layoutId="nav-pill"
                        className="pointer-events-none absolute inset-0 rounded-xl"
                        style={{ background: "rgba(217,119,6,0.06)" }}
                      />
                    )}
                  </Link>
                </Button>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Analyze CTA */}
            <Button
              asChild
              size="sm"
              className="hidden md:inline-flex gap-1.5 rounded-xl text-sm font-semibold"
              style={{
                background: "linear-gradient(135deg,#d97706,#b45309)",
                border: "none",
                color: "#fff",
                boxShadow: "0 4px 14px rgba(217,119,6,0.30)",
              }}
            >
              <Link href="/analyze">
                <Upload className="w-3.5 h-3.5" />
                Analyze
              </Link>
            </Button>

            <ThemeToggle />

            {/* Mobile menu btn */}
            <button
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl transition-colors"
              style={{ background: mobileMenuOpen ? "rgba(217,119,6,0.10)" : "transparent" }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen
                ? <X className="w-5 h-5 text-amber-700" />
                : <Menu className="w-5 h-5 text-stone-600" />
              }
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              background: "rgba(250,248,244,0.95)",
              borderTop: "1px solid rgba(217,119,6,0.12)",
            }}
            data-testid="nav-mobile"
          >
            <div className="px-4 py-3 space-y-1">
              {navItems.map((item) => {
                const isActive = location === item.href;
                const Icon = item.icon;
                return (
                  <Button
                    asChild
                    key={item.href}
                    variant="ghost"
                    className="w-full justify-start px-4 py-3 rounded-xl transition-all text-sm font-medium"
                    style={
                      isActive
                        ? { background: "rgba(217,119,6,0.10)", color: "#b45309" }
                        : { color: "#57534e" }
                    }
                    data-testid={`mobile-nav-link-${item.label.toLowerCase()}`}
                  >
                    <Link href={item.href} onClick={() => setMobileMenuOpen(false)}>
                      <Icon className="w-5 h-5" />
                      {item.label}
                    </Link>
                  </Button>
                );
              })}
              <Button
                asChild
                className="w-full mt-2 gap-2 rounded-xl"
                style={{
                  background: "linear-gradient(135deg,#d97706,#b45309)",
                  border: "none",
                  color: "#fff",
                }}
              >
                <Link href="/analyze" onClick={() => setMobileMenuOpen(false)}>
                  <Upload className="w-4 h-4" />
                  Analyze Food
                </Link>
              </Button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}