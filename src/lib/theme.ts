import type { Appearance } from "../models/smoke";

export function normalizeAppearance(value: unknown): Appearance {
  return value === "dark" ? "dark" : "light";
}

export function applyAppearance(appearance: Appearance) {
  document.documentElement.dataset.theme = appearance;
  document.documentElement.style.colorScheme = appearance;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  themeColor?.setAttribute("content", appearance === "dark" ? "#090a0c" : "#0f766e");
}
