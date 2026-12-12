'use client';

import {
  useState,
  useEffect,
  useRef,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import ColorMode from './ColorMode';
import Logo from './Logo';
import ExtLink from '@/components/ExtLink';
import { navDropdowns, type NavDropdown } from '@/data/nav-dropdowns';
import { getIcon } from '@/lib/icons';
import styles from './Navigation.module.css';

type OpenSource = 'hover' | 'click' | 'keyboard' | null;

function normalizePath(path: string): string {
  if (!path || path === '/') return '/';
  return path.endsWith('/') ? path.slice(0, -1) : path;
}

/** Shift an open dropdown panel horizontally so it stays within viewport margins. */
function clampToViewport(el: HTMLDivElement | null) {
  if (!el) return;
  el.style.translate = '';
  const rect = el.getBoundingClientRect();
  const margin = 16;

  if (rect.right > window.innerWidth - margin) {
    const overflowRight = rect.right - (window.innerWidth - margin);
    const maxShift = Math.max(0, rect.left - margin);
    el.style.translate = `-${Math.min(overflowRight, maxShift)}px 0`;
  } else if (rect.left < margin) {
    el.style.translate = `${margin - rect.left}px 0`;
  }
}

function dropdownContainsPath(dropdown: NavDropdown, currentPath: string): boolean {
  if (normalizePath(dropdown.href) === currentPath) return true;
  if (dropdown.featuredItem && normalizePath(dropdown.featuredItem.href) === currentPath) {
    return true;
  }
  return dropdown.sections.some((section) =>
    section.items.some(
      (item) => !item.external && normalizePath(item.href) === currentPath
    )
  );
}

export default function Navigation() {
  const pathname = usePathname();
  const currentPath = normalizePath(pathname ?? '/');

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const navRef = useRef<HTMLElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const menuRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const openedViaRef = useRef<OpenSource>(null);

  const closeDropdown = (returnFocusKey?: string) => {
    setOpenDropdown(null);
    openedViaRef.current = null;
    if (returnFocusKey) {
      triggerRefs.current[returnFocusKey]?.focus();
    }
  };

  const closeMenu = (returnFocusToBurger = false) => {
    setIsMenuOpen(false);
    if (returnFocusToBurger) {
      requestAnimationFrame(() => {
        burgerRef.current?.focus();
      });
    }
  };

  const closeAll = () => {
    setOpenDropdown(null);
    openedViaRef.current = null;
    setIsMenuOpen(false);
  };

  // Close menus on route changes (including browser back/forward navigation).
  useEffect(() => {
    setOpenDropdown(null);
    openedViaRef.current = null;
    setIsMenuOpen(false);
  }, [pathname]);

  // Clamp the active dropdown to viewport bounds on open and window resize.
  useEffect(() => {
    if (!openDropdown) return;
    const panel = menuRefs.current[openDropdown];
    clampToViewport(panel);

    const handleResize = () => clampToViewport(menuRefs.current[openDropdown]);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [openDropdown]);

  // Close open desktop dropdown when clicking outside the navigation bar.
  useEffect(() => {
    if (!openDropdown) return;
    const handlePointerDown = (event: globalThis.PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
        openedViaRef.current = null;
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [openDropdown]);

  // Allow Escape to dismiss hovered/open desktop dropdowns and the mobile menu.
  useEffect(() => {
    if (!openDropdown && !isMenuOpen) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      if (isMenuOpen) {
        setIsMenuOpen(false);
        requestAnimationFrame(() => {
          burgerRef.current?.focus();
        });
      } else if (openDropdown) {
        const keyToFocus =
          navRef.current?.contains(document.activeElement) ? openDropdown : undefined;
        setOpenDropdown(null);
        openedViaRef.current = null;
        if (keyToFocus) {
          triggerRefs.current[keyToFocus]?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [openDropdown, isMenuOpen]);

  // Lock background page scroll while the mobile drawer is open and close on desktop resize.
  useEffect(() => {
    if (!isMenuOpen) return;

    document.body.style.overflow = 'hidden';
    const desktopMql = window.matchMedia('(min-width: 880px)');
    const handleDesktopChange = (event: MediaQueryListEvent) => {
      if (event.matches) setIsMenuOpen(false);
    };
    desktopMql.addEventListener('change', handleDesktopChange);

    return () => {
      document.body.style.removeProperty('overflow');
      desktopMql.removeEventListener('change', handleDesktopChange);
    };
  }, [isMenuOpen]);

  const focusMenuItem = (dropdownKey: string, position: 'first' | 'last') => {
    requestAnimationFrame(() => {
      const panel = menuRefs.current[dropdownKey];
      if (!panel) return;
      const links = panel.querySelectorAll<HTMLAnchorElement>('a[href]');
      if (links.length === 0) return;
      const target = position === 'first' ? links[0] : links[links.length - 1];
      target?.focus();
    });
  };

  const handleContainerPointerEnter = (
    event: PointerEvent<HTMLLIElement>,
    key: string
  ) => {
    if (event.pointerType !== 'mouse') return;
    setOpenDropdown(key);
    openedViaRef.current = 'hover';
  };

  const handleContainerPointerLeave = (
    event: PointerEvent<HTMLLIElement>,
    key: string
  ) => {
    if (event.pointerType !== 'mouse') return;
    if (openDropdown === key && openedViaRef.current === 'hover') {
      setOpenDropdown(null);
      openedViaRef.current = null;
    }
  };

  const handleContainerBlur = (event: FocusEvent<HTMLLIElement>, key: string) => {
    if (openDropdown !== key) return;
    const nextFocused = event.relatedTarget as Node | null;
    if (!event.currentTarget.contains(nextFocused)) {
      setOpenDropdown(null);
      openedViaRef.current = null;
    }
  };

  const handleTriggerClick = (key: string) => {
    if (openDropdown === key && openedViaRef.current === 'hover') {
      // Promote a hover-opened menu to click-pinned instead of flashing closed.
      openedViaRef.current = 'click';
      return;
    }
    if (openDropdown === key) {
      closeDropdown();
    } else {
      setOpenDropdown(key);
      openedViaRef.current = 'click';
    }
  };

  const handleTriggerKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    dropdownIndex: number,
    key: string
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpenDropdown(key);
      openedViaRef.current = 'keyboard';
      focusMenuItem(key, 'first');
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpenDropdown(key);
      openedViaRef.current = 'keyboard';
      focusMenuItem(key, 'last');
      return;
    }

    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const delta = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (dropdownIndex + delta + navDropdowns.length) % navDropdowns.length;
      const nextKey = navDropdowns[nextIndex].key;
      triggerRefs.current[nextKey]?.focus();
      if (openDropdown !== null) {
        setOpenDropdown(nextKey);
        openedViaRef.current = 'keyboard';
      }
    }
  };

  const handleMenuKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    key: string
  ) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') {
      return;
    }

    const panel = menuRefs.current[key];
    if (!panel) return;
    const links = Array.from(panel.querySelectorAll<HTMLAnchorElement>('a[href]'));
    if (links.length === 0) return;

    event.preventDefault();
    const currentIndex = links.indexOf(document.activeElement as HTMLAnchorElement);

    if (event.key === 'Home') {
      links[0].focus();
    } else if (event.key === 'End') {
      links[links.length - 1].focus();
    } else if (event.key === 'ArrowDown') {
      links[(currentIndex + 1 + links.length) % links.length].focus();
    } else if (event.key === 'ArrowUp') {
      links[(currentIndex - 1 + links.length) % links.length].focus();
    }
  };

  return (
    <>
      <header className={styles.header}>
        <nav ref={navRef} className={styles.nav} aria-label="Primary">
          <Link
            href="/"
            className={styles.logoLink}
            aria-label="Convex home"
            onClick={closeAll}
          >
            <Logo
              variant="logo"
              className={styles.logo}
              aria-hidden="true"
              role={undefined}
              aria-label={undefined}
              focusable="false"
            />
          </Link>

          <div className={styles.desktop}>
            <ul className={styles.navList}>
              {navDropdowns.map((dropdown, dropdownIndex) => {
                const isOpen = openDropdown === dropdown.key;
                const isCurrentSection = dropdownContainsPath(dropdown, currentPath);
                const panelId = `nav-panel-${dropdown.key}`;
                const hasGraphic = Boolean(dropdown.graphicKey);
                const isThreeCol = dropdown.sections.length >= 3;
                const menuVariantClass = hasGraphic
                  ? styles.menuWithGraphic
                  : dropdown.featuredItem
                    ? styles.menuWide
                    : isThreeCol
                      ? styles.menuThreeCol
                      : styles.menuCompact;

                const triggerClasses = [
                  styles.trigger,
                  dropdown.navClass === 'nav-link-bold' ? styles.triggerBold : '',
                  isCurrentSection ? styles.triggerCurrent : '',
                  isOpen ? styles.triggerOpen : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <li
                    key={dropdown.key}
                    className={styles.dropdownContainer}
                    onPointerEnter={(e) => handleContainerPointerEnter(e, dropdown.key)}
                    onPointerLeave={(e) => handleContainerPointerLeave(e, dropdown.key)}
                    onBlur={(e) => handleContainerBlur(e, dropdown.key)}
                  >
                    <button
                      ref={(el) => {
                        triggerRefs.current[dropdown.key] = el;
                      }}
                      type="button"
                      className={triggerClasses}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => handleTriggerClick(dropdown.key)}
                      onKeyDown={(e) => handleTriggerKeyDown(e, dropdownIndex, dropdown.key)}
                    >
                      <span className={styles.triggerLabel}>{dropdown.label}</span>
                      <ChevronDown
                        size={16}
                        strokeWidth={1.75}
                        className={styles.triggerChevron}
                        aria-hidden="true"
                        focusable="false"
                      />
                    </button>

                    <div
                      id={panelId}
                      ref={(el) => {
                        menuRefs.current[dropdown.key] = el;
                      }}
                      className={`${styles.menu} ${isOpen ? styles.menuOpen : ''}`}
                      inert={!isOpen}
                      onKeyDown={(e) => handleMenuKeyDown(e, dropdown.key)}
                    >
                      <div className={`${styles.menuInner} ${menuVariantClass}`}>
                        <div className={styles.menuBody}>
                          {dropdown.featuredItem && (
                            <Link
                              href={dropdown.featuredItem.href}
                              className={styles.featured}
                              aria-current={
                                normalizePath(dropdown.featuredItem.href) === currentPath
                                  ? 'page'
                                  : undefined
                              }
                              onClick={() => closeDropdown()}
                            >
                              <svg
                                width="18"
                                height="18"
                                viewBox="-60 -60 120 120"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={styles.featuredIcon}
                                aria-hidden="true"
                                focusable="false"
                              >
                                <path d="M 0,-52 L 45,-26 L 45,26 L 0,52 L -45,26 L -45,-26 Z" />
                                <line x1="0" y1="52" x2="-45" y2="-26" />
                                <line x1="0" y1="52" x2="0" y2="-52" />
                                <line x1="0" y1="52" x2="45" y2="-26" />
                              </svg>
                              <span className={styles.featuredLabel}>
                                {dropdown.featuredItem.label}
                              </span>
                              {dropdown.featuredItem.description && (
                                <span className={styles.featuredDesc}>
                                  {dropdown.featuredItem.description}
                                </span>
                              )}
                            </Link>
                          )}

                          <div
                            className={`${styles.sections} ${
                              isThreeCol ? styles.sectionsThreeCol : styles.sectionsTwoCol
                            }`}
                          >
                            {dropdown.sections.map((section, idx) => (
                              <div key={section.title ?? idx} className={styles.section}>
                                {section.title && (
                                  <span className={styles.groupHeading}>{section.title}</span>
                                )}
                                <ul className={styles.sectionList}>
                                  {section.items.map((item) => {
                                    const Icon = getIcon(item.icon);
                                    const isCurrent =
                                      !item.external &&
                                      normalizePath(item.href) === currentPath;
                                    const itemClass = `${styles.item} ${
                                      item.featured || isCurrent ? styles.itemActive : ''
                                    }`;

                                    const content = (
                                      <>
                                        <span className={styles.itemIcon} aria-hidden="true">
                                          <Icon
                                            size={16}
                                            strokeWidth={1.75}
                                            focusable="false"
                                          />
                                        </span>
                                        <span className={styles.itemContent}>
                                          <span className={styles.itemLabelRow}>
                                            <span className={styles.itemLabel}>{item.label}</span>
                                            {item.external && (
                                              <ArrowUpRight
                                                size={14}
                                                strokeWidth={1.75}
                                                className={styles.externalIcon}
                                                aria-hidden="true"
                                                focusable="false"
                                              />
                                            )}
                                          </span>
                                          {item.description && (
                                            <span className={styles.itemDesc}>
                                              {item.description}
                                            </span>
                                          )}
                                        </span>
                                      </>
                                    );

                                    return (
                                      <li key={item.label}>
                                        {item.external ? (
                                          <ExtLink
                                            href={item.href}
                                            className={itemClass}
                                            onClick={() => closeDropdown()}
                                          >
                                            {content}
                                          </ExtLink>
                                        ) : (
                                          <Link
                                            href={item.href}
                                            className={itemClass}
                                            aria-current={isCurrent ? 'page' : undefined}
                                            onClick={() => closeDropdown()}
                                          >
                                            {content}
                                          </Link>
                                        )}
                                      </li>
                                    );
                                  })}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>

                        {dropdown.graphicKey && (
                          <div className={styles.graphic} aria-hidden="true">
                            <Image
                              src={`/images/navbar/${dropdown.graphicKey}.webp`}
                              alt=""
                              width={440}
                              height={700}
                              className={styles.graphicImg}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className={styles.actions}>
            <ColorMode />
            <button
              ref={burgerRef}
              type="button"
              className={styles.burger}
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation-menu"
            >
              {isMenuOpen ? (
                <X size={20} strokeWidth={1.75} aria-hidden="true" focusable="false" />
              ) : (
                <Menu size={20} strokeWidth={1.75} aria-hidden="true" focusable="false" />
              )}
            </button>
          </div>
        </nav>
      </header>

      {isMenuOpen && (
        <div
          id="mobile-navigation-menu"
          className={styles.mobileMenu}
          role="region"
          aria-label="Mobile navigation"
        >
          <div className={styles.mobileInner}>
            {navDropdowns.map((dropdown) => {
              const isCurrentGroup = dropdownContainsPath(dropdown, currentPath);

              return (
              <div key={dropdown.key} className={styles.mobileGroup}>
                <Link
                  href={dropdown.href}
                  onClick={() => closeMenu()}
                  className={`${styles.mobileGroupHeading} ${
                    isCurrentGroup ? styles.mobileGroupHeadingCurrent : ''
                  }`}
                >
                  {dropdown.label}
                </Link>

                {dropdown.featuredItem && (
                  <Link
                    href={dropdown.featuredItem.href}
                    onClick={() => closeMenu()}
                    className={styles.mobileFeatured}
                    aria-current={
                      normalizePath(dropdown.featuredItem.href) === currentPath
                        ? 'page'
                        : undefined
                    }
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="-60 -60 120 120"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={styles.featuredIcon}
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="M 0,-52 L 45,-26 L 45,26 L 0,52 L -45,26 L -45,-26 Z" />
                      <line x1="0" y1="52" x2="-45" y2="-26" />
                      <line x1="0" y1="52" x2="0" y2="-52" />
                      <line x1="0" y1="52" x2="45" y2="-26" />
                    </svg>
                    <span className={styles.featuredContent}>
                      <span className={styles.featuredLabel}>
                        {dropdown.featuredItem.label}
                      </span>
                      {dropdown.featuredItem.description && (
                        <span className={styles.featuredDesc}>
                          {dropdown.featuredItem.description}
                        </span>
                      )}
                    </span>
                  </Link>
                )}

                {dropdown.sections.map((section, sectionIdx) => (
                  <div
                    key={section.title ?? sectionIdx}
                    className={styles.mobileSubgroup}
                  >
                    {section.title && (
                      <span className={styles.mobileSubgroupTitle}>{section.title}</span>
                    )}
                    <ul className={styles.mobileSubitems}>
                      {section.items.map((item) => {
                        const Icon = getIcon(item.icon);
                        const isCurrent =
                          !item.external && normalizePath(item.href) === currentPath;
                        const sublinkClass = `${styles.mobileSublink} ${
                          item.featured || isCurrent ? styles.mobileSublinkActive : ''
                        }`;

                        const itemBody = (
                          <>
                            <span className={styles.mobileSublinkIcon} aria-hidden="true">
                              <Icon size={16} strokeWidth={1.75} focusable="false" />
                            </span>
                            <span className={styles.mobileSublinkLabel}>{item.label}</span>
                            {item.external && (
                              <ArrowUpRight
                                size={16}
                                strokeWidth={1.75}
                                className={styles.externalIcon}
                                aria-hidden="true"
                                focusable="false"
                              />
                            )}
                          </>
                        );

                        return (
                          <li key={`${dropdown.key}-${item.label}`}>
                            {item.external ? (
                              <ExtLink
                                href={item.href}
                                onClick={() => closeMenu()}
                                className={sublinkClass}
                              >
                                {itemBody}
                              </ExtLink>
                            ) : (
                              <Link
                                href={item.href}
                                onClick={() => closeMenu()}
                                className={sublinkClass}
                                aria-current={isCurrent ? 'page' : undefined}
                              >
                                {itemBody}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
