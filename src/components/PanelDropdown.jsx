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
        event.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape, true);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape, true);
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
          className="flex cursor-pointer items-center gap-3 rounded-full px-3 py-3 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-page"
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
          border border-sage-400/30
          bg-evergreen p-2.5 text-page
          shadow-xl shadow-forest/25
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
              `group flex min-h-12 items-center gap-3
              rounded-xl px-3 py-2
              text-lg font-bold leading-tight xl:text-xl
              focus-visible:outline-2
              focus-visible:outline-sage-200
              motion-safe:transition-colors
              motion-safe:duration-200 ${
                isActive
                  ? "bg-sage-400/25 text-band"
                  : "text-page hover:bg-sage-400/15"
              }`
            }
          >
            <span
              className="grid size-7 shrink-0 place-items-center xl:size-9
                motion-safe:transition-transform
                motion-safe:duration-200
                motion-safe:group-hover:scale-105"
            >
              {link.icon &&
                (link.icon === "/paw.svg" ? (
                  <span
                    aria-hidden="true"
                    className="size-7 bg-current xl:size-9"
                    style={{
                      mask: "url(/paw.svg) center / contain no-repeat",
                      WebkitMask: "url(/paw.svg) center / contain no-repeat",
                    }}
                  />
                ) : (
                  <img
                    src={`/panel${link.icon}`}
                    alt=""
                    aria-hidden="true"
                    className="size-7 object-contain xl:size-9"
                    style={{ filter: "none" }}
                  />
                ))}
            </span>

            <span>{link.label}</span>
          </NavLink>
        ))}

        <div className="mx-3 my-2 border-t border-sage-400/30" />

        <button
          type="button"
          onClick={() => {
            setIsOpen(false);
            onNavigate?.();
            onLogout?.();
          }}
          className="group flex min-h-12 w-full cursor-pointer
            items-center gap-3 rounded-xl px-3 py-2
            text-left text-lg font-bold leading-tight
            text-paw-200 xl:text-xl
            hover:bg-paw-200/10
            focus-visible:outline-2
            focus-visible:outline-paw-200
            motion-safe:transition-colors
            motion-safe:duration-200"
        >
          <span className="grid size-7 shrink-0 place-items-center xl:size-9">
            <img
              src="/panel/logout.svg"
              alt=""
              aria-hidden="true"
              className="size-7 object-contain xl:size-9
                motion-safe:transition-transform
                motion-safe:duration-200
                motion-safe:group-hover:scale-105"
              style={{ filter: "none" }}
            />
          </span>

          <span>Log Out</span>
        </button>
      </nav>
    </div>
  );
}
