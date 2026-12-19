"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/lib/i18n/context";

type ResolvedScheme = "light" | "dark";

const STORAGE_KEY = "color-scheme";
const THEME_EVENT = "metro-theme-change";

function getSystemScheme(): ResolvedScheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredOverride(): ResolvedScheme | null {
  if (typeof window === "undefined") return null;
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

function applyMetaScheme(override: ResolvedScheme | null) {
  if (typeof document === "undefined") return;
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  if (meta) {
    meta.content = override ?? "light dark";
  }
}

function subscribeTheme(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => {
    applyMetaScheme(getStoredOverride());
    callback();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      onChange();
    }
  };
  media.addEventListener("change", onChange);
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, onChange);
  };
}

function getSnapshot(): ResolvedScheme {
  return getStoredOverride() ?? getSystemScheme();
}

function getServerSnapshot(): ResolvedScheme {
  return "light";
}

export function ThemeToggle() {
  const { t } = useI18n();
  const resolved = useSyncExternalStore(
    subscribeTheme,
    getSnapshot,
    getServerSnapshot
  );

  const handleToggle = () => {
    const currentRendered: ResolvedScheme = getStoredOverride() ?? getSystemScheme();
    const target: ResolvedScheme = currentRendered === "dark" ? "light" : "dark";
    const system = getSystemScheme();

    try {
      if (target === system) {
        localStorage.removeItem(STORAGE_KEY);
        applyMetaScheme(null);
      } else {
        localStorage.setItem(STORAGE_KEY, target);
        applyMetaScheme(target);
      }
    } catch {
      applyMetaScheme(target);
    }

    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const label =
    resolved === "dark" ? t.nav.switchThemeToLight : t.nav.switchThemeToDark;

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      className="swiss-mono inline-flex h-9 items-center gap-1.5 border border-[var(--rule)] bg-transparent px-2.5 text-[var(--text-primary)] transition hover:border-[var(--rule-strong)] hover:bg-[var(--bg-subtle)]"
    >
      <span
        aria-hidden="true"
        className={`inline-block h-2 w-2 border border-current ${
          resolved === "dark" ? "bg-current" : "bg-transparent"
        }`}
      />
      <span>{resolved === "dark" ? "LIGHT" : "DARK"}</span>
    </button>
  );
}
