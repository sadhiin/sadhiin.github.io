/* ==========================================================================
   SCROLL REVEAL

   The 8px/150ms fade-and-rise applied to homepage sections as they enter the
   viewport (docs/03-design-system.md, "Motion"). Deliberately tiny and
   dependency-free — IntersectionObserver only, no library.

   Fail-open by design: the CSS that hides .e-reveal elements is scoped to
   html[data-reveal="on"], and that attribute is only set here, after we've
   confirmed motion is welcome and IntersectionObserver exists. If this file
   never runs, nothing is ever hidden.
   ========================================================================== */

(() => {
  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    return;
  }

  const start = () => {
    const targets = document.querySelectorAll(".e-reveal");
    if (targets.length === 0) {
      return;
    }

    // Arm the hidden state only now, so a JS failure above leaves content visible.
    root.setAttribute("data-reveal", "on");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("e-reveal--in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 }
    );

    targets.forEach((target) => observer.observe(target));

    // If the visitor turns reduced-motion on mid-session, drop everything
    // into its final state and stop observing.
    prefersReducedMotion.addEventListener("change", (event) => {
      if (event.matches) {
        observer.disconnect();
        root.removeAttribute("data-reveal");
        targets.forEach((target) => target.classList.add("e-reveal--in"));
      }
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
