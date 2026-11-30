"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { browserClient } from "@/lib/browser-client";
export type NavItem = {
  label: string;
  href: string;
  children: { label: string; href: string }[];
};
function SearchIcon() {
  return (<svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </svg>);
}
const Search = ({ id }: { id: string }) => (
  <form action="/search" role="search" className="site-search">
    <label className="sr-only" htmlFor={id}>
      Search All Things Gwinnett
    </label>
    <input
      id={id}
      name="q"
      placeholder="Search the site"
      type="search"
      maxLength={100}
    />
    <button aria-label="Search" type="submit">
      <SearchIcon />
    </button>
  </form>
);
export default function SiteHeader({ items }: { items: NavItem[] }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState(false),
    [expanded, setExpanded] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    header = useRef<HTMLElement>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    const client = browserClient();
    if (!client) { setSignedIn(false); return; }
    const { data } = client.auth.onAuthStateChange((event, session) => {
      setSignedIn(Boolean(session));
      if (event === "PASSWORD_RECOVERY" && location.pathname !== "/reset-password") location.replace("/reset-password");
    });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (searchOpen) header.current?.querySelector<HTMLInputElement>("#header-search")?.focus();
  }, [searchOpen]);
  const pathname = usePathname();
  useEffect(() => {
    setMenu(false);
    setSearchOpen(false);
    setExpanded(null);
  }, [pathname]);
  useEffect(() => {
    if (!menu) return;
    const d = dialog.current;
    d?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      d?.close();
      document.body.style.overflow = previous;
      trigger.current?.focus();
    };
  }, [menu]);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!header.current?.contains(e.target as Node)) {
        setExpanded(null);
        setSearchOpen(false);
      }
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  const collapse = () => {
    setMenu(false);
    setSearchOpen(false);
    setExpanded(null);
  };
  const accountLinks = signedIn === null ? null : signedIn ? (
    <Link className="text-link" href="/account" onClick={collapse}>My account</Link>
  ) : (
    <>
      <a className="text-link" href="/account?mode=signin">Sign in</a>
      <a className="text-link" href="/create-account">Create an account</a>
    </>
  );
  return (
    <header
      className="site-header"
      ref={header}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (searchOpen) {
            setSearchOpen(false);
            searchTrigger.current?.focus();
          }
          setExpanded(null);
          (e.target as HTMLElement)
            .closest(".nav-group")
            ?.querySelector("button")
            ?.focus();
        }
      }}
    >
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="site-width masthead">
        <Link href="/" aria-label="All Things Gwinnett home" onClick={collapse}>
          <img
            className="brand-logo"
            src="/brand/logo.svg"
            alt="All Things Gwinnett"
            width="260"
            height="86"
          />
        </Link>
        <div className="desktop-tools">
          <Link className="header-account" href={signedIn ? "/account" : "/account?mode=signin"}>Account</Link>
          <Search id="desktop-search" />
          <Link className="button button-orange" href="/newsletter">
            Get the newsletter
          </Link>
        </div>
        <div className="mobile-header-actions">
          <button className="header-search-trigger" ref={searchTrigger} aria-label="Search the site"
            aria-expanded={searchOpen} aria-controls="header-search-panel" onClick={() => setSearchOpen(!searchOpen)}>
            <SearchIcon />
          </button>
        <button
          className="menu-trigger"
          ref={trigger}
          onClick={() => { setSearchOpen(false); setMenu(true); }}
          aria-haspopup="dialog"
          aria-expanded={menu}
        >
          Menu{" "}
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>
        </div>
      </div>
      <div className="header-search-panel" id="header-search-panel" hidden={!searchOpen}>
        <Search id="header-search" />
      </div>
      <nav aria-label="Main navigation" className="site-width desktop-nav">
        {items.map((item, i) => (
          <div
            className="nav-group"
            key={item.href}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node))
                setExpanded(null);
            }}
          >
            <Link
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
            >
              {item.label}
            </Link>
            {item.children.length > 0 && <button
              aria-label={`Show ${item.label} links`}
              aria-expanded={expanded === item.href}
              aria-controls={`nav-submenu-${i}`}
              onClick={() =>
                setExpanded(expanded === item.href ? null : item.href)
              }
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="m3 6 5 5 5-5" />
              </svg>
            </button>}
            {expanded === item.href && (
              <ul id={`nav-submenu-${i}`} className="nav-submenu">
                {item.children.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} onClick={collapse}>
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </nav>
      <dialog
        ref={dialog}
        className="mobile-menu"
        aria-label="Navigation"
        onCancel={() => setMenu(false)}
      >
        <div className="menu-top">
          <Link href="/" onClick={collapse}>
            <img
              src="/brand/logo.svg"
              alt="All Things Gwinnett home"
              width="240"
              height="80"
            />
          </Link>
          <button
            className="icon-button"
            aria-label="Close menu"
            onClick={collapse}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="m5 5 14 14M19 5 5 19" />
            </svg>
          </button>
        </div>
        <Search id="mobile-search" />
        <nav aria-label="Mobile navigation">
          {items.map((item) => item.children.length === 0 ? (
            <Link key={item.href} href={item.href} className="mobile-section-link" aria-current={pathname === item.href ? "page" : undefined} onClick={collapse}>{item.label}</Link>
          ) : (
            <details key={item.href}>
              <summary>
                {item.label}
                <svg
                  className="disclosure-icon"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <path d="M4 12h16" />
                  <path className="disclosure-vertical" d="M12 4v16" />
                </svg>
              </summary>
              <ul>
                {item.children.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} onClick={collapse}>
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <div className="menu-shortcuts">
            {accountLinks}
            <Link href="/guides" onClick={collapse}>
              Browse all guides
            </Link>
            <Link href="/areas" onClick={collapse}>
              Explore by area
            </Link>
            <Link
              href="/newsletter"
              className="button button-orange"
              onClick={collapse}
            >
              Get the newsletter
            </Link>
            <a href="https://www.facebook.com/groups/allthingsgwinnett">
              Join the Facebook group
            </a>
          </div>
        </nav>
      </dialog>
    </header>
  );
}
