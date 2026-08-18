import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollToTopButton() {
  const [isVisible, setIsVisible] = useState(false);

  // Show button when page is scrolled down
  const toggleVisibility = () => {
    if (window.scrollY > 300) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  return (
    <div
      className={`fixed bottom-24 left-4 md:left-6 lg:left-auto lg:bottom-10 lg:right-10 z-[999] transition-all duration-300 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"}`}
    >
      <button
        onClick={scrollToTop}
        className="p-3 bg-navy text-white rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:bg-gold hover:shadow-[0_8px_30px_rgba(212,175,55,0.3)] hover:-translate-y-1 transition-all flex items-center justify-center border-2 border-transparent"
        title="Go to top"
      >
        <ArrowUp className="size-6" />
      </button>
    </div>
  );
}
