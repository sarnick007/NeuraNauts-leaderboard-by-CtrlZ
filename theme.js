(() => {
  "use strict";

  const storageKey = "neuranauts-theme";
  const root = document.documentElement;
  const button = document.getElementById("themeToggle");
  const symbol = document.getElementById("themeSymbol");
  const label = document.getElementById("themeLabel");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme, persist = false) {
    const selected = theme === "dark" ? "dark" : "light";
    root.dataset.theme = selected;

    if (themeMeta) {
      themeMeta.setAttribute("content", selected === "dark" ? "#070b14" : "#ffffff");
    }

    const isDark = selected === "dark";
    if (button) {
      button.setAttribute("aria-pressed", String(isDark));
      button.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      button.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
    }
    if (symbol) symbol.textContent = isDark ? "☀" : "☾";
    if (label) label.textContent = isDark ? "Light" : "Dark";

    if (persist) {
      try {
        localStorage.setItem(storageKey, selected);
      } catch (error) {
        console.warn("Unable to save the theme preference:", error);
      }
    }
  }

  let initialTheme = root.dataset.theme === "dark" ? "dark" : "light";
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") initialTheme = saved;
  } catch (_) {}

  applyTheme(initialTheme);

  if (button) {
    button.addEventListener("click", () => {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });
  }
})();