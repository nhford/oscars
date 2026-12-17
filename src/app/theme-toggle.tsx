"use client";

import Sun from "@mui/icons-material/LightModeOutlined";
import Moon from "@mui/icons-material/DarkModeOutlined";

export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("noah-oscars-theme", next);
    } catch {
      // The current page still switches when storage is disabled.
    }
  }

  return (
    <button type="button" className="themeToggle" onClick={toggle}>
      <span className="chooseLight" title="Switch to light mode">
        <Sun /> <span>Light mode</span>
      </span>
      <span className="chooseDark" title="Switch to dark mode">
        <Moon /> <span>Dark mode</span>
      </span>
    </button>
  );
}
