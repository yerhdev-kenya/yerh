import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function ScrollRevealProvider() {
  const { pathname } = useLocation();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" },
    );

    // Wait a tick for DOM to update after route change
    setTimeout(() => {
      // Dynamically add reveal class to all sections that don't have it
      // Heroes run their own mount animation (.hero-reveal-*), so exclude
      // them here or they get faded in twice and arrive looking sluggish.
      const sections = document.querySelectorAll(
        "section:not(.reveal-on-scroll):not(.hero-reveal)",
      );
      sections.forEach((el) => el.classList.add("reveal-on-scroll"));

      const elements = document.querySelectorAll(".reveal-on-scroll:not(.is-revealed)");
      elements.forEach((el) => observer.observe(el));
    }, 100);

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
