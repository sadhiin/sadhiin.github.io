/* ==========================================================================
   THEME TOGGLE

   Vanilla-JS light/dark switch, extracted out of _main.js in Phase 2 of the
   portfolio redesign so the theme layer no longer depends on jQuery and can
   be reasoned about on its own (docs/03-design-system.md).

   The *applying* of the stored theme happens in a tiny inline snippet in
   _includes/head.html, which runs before first paint so there's no
   light-to-dark flash. This file only owns the parts that can safely wait
   for the DOM: the toggle button, its icon, and following the OS preference
   while no explicit choice is stored.

   Concatenated ahead of _main.js by `npm run build:js`, so the helpers below
   stay in scope for the Plotly code there.
   ========================================================================== */

// Expected state of the toggle: "dark", "light", or "system" (the default,
// meaning "no explicit choice stored, follow the OS").
let determineThemeSetting = () => {
  let themeSetting = localStorage.getItem("theme");
  return (themeSetting != "dark" && themeSetting != "light") ? "system" : themeSetting;
};

// Resolve that down to the theme actually in effect: "dark" or "light".
let determineComputedTheme = () => {
  let themeSetting = determineThemeSetting();
  if (themeSetting != "system") {
    return themeSetting;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

// Apply a theme to the document and sync the toggle icon.
let setTheme = (theme) => {
  const useTheme = theme || determineComputedTheme();
  const root = document.documentElement;
  const icon = document.getElementById("theme-icon");
  const button = document.querySelector("#theme-toggle a");

  if (useTheme === "dark") {
    root.setAttribute("data-theme", "dark");
  } else {
    root.removeAttribute("data-theme");
  }

  if (icon) {
    icon.classList.toggle("fa-moon", useTheme === "dark");
    icon.classList.toggle("fa-sun", useTheme !== "dark");
  }
  if (button) {
    button.setAttribute("aria-pressed", useTheme === "dark" ? "true" : "false");
    button.setAttribute(
      "aria-label",
      useTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );
  }

  // Let other scripts (e.g. the Plotly renderer in _main.js) react.
  document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: useTheme } }));
};

// Flip to the opposite of whatever is currently rendered, and remember it.
let toggleTheme = () => {
  const newTheme = determineComputedTheme() === "dark" ? "light" : "dark";
  localStorage.setItem("theme", newTheme);
  setTheme(newTheme);
};

(() => {
  const init = () => {
    // head.html has already set data-theme; this syncs the icon to it.
    setTheme();

    const toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", (event) => {
        event.preventDefault();
        toggleTheme();
      });
      // The toggle is an <a role="button">, so Space needs wiring by hand.
      toggle.addEventListener("keydown", (event) => {
        if (event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          toggleTheme();
        }
      });
    }

    // Follow the OS only while the visitor hasn't made an explicit choice.
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
      if (determineThemeSetting() === "system") {
        setTheme(event.matches ? "dark" : "light");
      }
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
