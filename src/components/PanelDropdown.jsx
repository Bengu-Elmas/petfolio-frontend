import { useEffect, useRef, useState, useId } from "react";
import { NavLink } from "react-router-dom";
import LoginButton from "./LoginButton";
import { panelNavigation } from "../config/panelNavigation";

export default function PanelDropdown({ role, onLogout, onNavigate }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const menuId = useId();

  const panel = panelNavigation[role];

  useEffect(() => {
    function handleOutsideClick(event) {
      if (!dropdownRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  if (!panel) return <LoginButton />;

  return (
    <div
      ref={dropdownRef}
      className="relative flex w-full flex-col items-start xl:inline-flex xl:w-auto"
    >
      <LoginButton>
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex cursor-pointer items-center gap-3 rounded-full px-3 py-3 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {panel.label}

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
            className={`size-5 motion-safe:transition-transform motion-safe:duration-300 ${
              isOpen ? "rotate-180" : ""
            }`}
          >
            <path
              d="m6 9 6 6 6-6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </LoginButton>

      <nav
        id={menuId}
        aria-label={panel.label}
        inert={!isOpen}
        className={`relative z-50 mt-3 w-full
  origin-top-right rounded-2xl
  border border-cyan-100/20
  bg-evergreen p-2 text-white
  shadow-[0_10px_35px_rgba(0,0,0,0.25)]
  xl:absolute xl:right-0 xl:top-full xl:w-72
  motion-safe:transition-all motion-safe:duration-200
  ${
    isOpen
      ? "visible translate-y-0 scale-100 opacity-100"
      : "hidden xl:block xl:invisible xl:-translate-y-2 xl:scale-95 xl:opacity-0"
  }`}
      >
        {panel.links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            onClick={() => {
              setIsOpen(false);
              onNavigate?.();
            }}
            className={({ isActive }) =>
              `block rounded-xl px-4 py-3 text-sm font-semibold
              focus-visible:outline-2 focus-visible:outline-white
              motion-safe:transition-colors ${
                isActive
                  ? "bg-white/20 text-white"
                  : "text-white/90 hover:bg-white/10"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}

        <div className="mx-3 my-2 border-t border-white/15" />

        <button
          type="button"
          onClick={() => {
            setIsOpen(false);
            onNavigate?.();
            onLogout?.();
          }}
          className="w-full cursor-pointer rounded-xl px-4 py-3 text-left text-sm font-bold text-rose-200 hover:bg-rose-400/10 focus-visible:outline-2 focus-visible:outline-white"
        >
          Log Out
        </button>
      </nav>
    </div>
  );
}
