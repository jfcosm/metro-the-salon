"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

type ResolvedScheme = "light" | "dark";

const STORAGE_KEY = "color-scheme";
const THEME_EVENT = "metro-theme-change";

function getSystemScheme(): ResolvedScheme {
  if (typeof window === "undefined") return "dark";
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
  return "dark";
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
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
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition hover:border-[var(--accent-copper)] ${
        compact ? "h-9 w-9" : "h-9 px-3 text-xs font-medium"
      }`}
    >
      {resolved === "dark" ? (
        <Sun className="h-4 w-4 text-[var(--accent-copper)]" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-[var(--accent-copper)]" aria-hidden="true" />
      )}
      {!compact && (
        <span className="hidden xl:inline">
          {resolved === "dark" ? "Light" : "Dark"}
        </span>
      )}
    </button>
  );
}
