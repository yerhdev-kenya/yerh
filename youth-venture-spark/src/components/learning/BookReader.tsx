"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  BookOpen,
  CheckCircle2,
  ArrowRight,
  Maximize2,
  Minimize2,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/shared";
import type { BookPage } from "@/lib/rows.learning";

interface BookReaderProps {
  title: string;
  pdfUrl?: string | null;
  pages?: BookPage[] | null;
  fallbackText?: string | null;
  isCompleted?: boolean;
  onComplete?: () => void;
  onNext?: () => void;
}

export function BookReader({
  title,
  pdfUrl,
  pages: initialPages,
  fallbackText,
  isCompleted = false,
  onComplete,
  onNext,
}: BookReaderProps) {
  // Generate pages from fallbackText if pages are empty
  const pages: BookPage[] = React.useMemo(() => {
    if (initialPages && initialPages.length > 0) return initialPages;
    if (!fallbackText) {
      return [
        {
          pageNumber: 1,
          title: title || "Reading Material",
          text: "No reading text content has been extracted yet. You can download the complete original document using the button above.",
        },
      ];
    }

    // Split markdown or text into book pages (~1200 chars per page)
    const paragraphs = fallbackText.split(/\n\s*\n/);
    const generated: BookPage[] = [];
    let currentPageText = "";
    let pageNum = 1;

    for (const p of paragraphs) {
      if ((currentPageText + p).length > 1100 && currentPageText.length > 0) {
        generated.push({
          pageNumber: pageNum++,
          title: pageNum === 2 ? title : `Chapter ${pageNum - 1}`,
          text: currentPageText.trim(),
        });
        currentPageText = p + "\n\n";
      } else {
        currentPageText += p + "\n\n";
      }
    }

    if (currentPageText.trim().length > 0) {
      generated.push({
        pageNumber: pageNum,
        title: pageNum === 1 ? title : `Section ${pageNum}`,
        text: currentPageText.trim(),
      });
    }

    return generated;
  }, [initialPages, fallbackText, title]);

  const totalPages = pages.length;
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDirection, setFlipDirection] = useState<"next" | "prev">("next");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  // Check prefers-reduced-motion
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Check if reached the end of the book -> mark complete
  useEffect(() => {
    if (currentPageIndex >= totalPages - 1 && onComplete && !isCompleted) {
      onComplete();
    }
  }, [currentPageIndex, totalPages, onComplete, isCompleted]);

  // Turn page action
  const goToNextPage = useCallback(() => {
    if (currentPageIndex < totalPages - 1 && !isFlipping) {
      setFlipDirection("next");
      setIsFlipping(true);
      setTimeout(
        () => {
          setCurrentPageIndex((prev) => prev + 1);
          setIsFlipping(false);
        },
        reducedMotion ? 150 : 350,
      );
    }
  }, [currentPageIndex, totalPages, isFlipping, reducedMotion]);

  const goToPrevPage = useCallback(() => {
    if (currentPageIndex > 0 && !isFlipping) {
      setFlipDirection("prev");
      setIsFlipping(true);
      setTimeout(
        () => {
          setCurrentPageIndex((prev) => prev - 1);
          setIsFlipping(false);
        },
        reducedMotion ? 150 : 350,
      );
    }
  }, [currentPageIndex, isFlipping, reducedMotion]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        goToNextPage();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        goToPrevPage();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToNextPage, goToPrevPage]);

  // Touch Swipe navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;
    if (diff > 50) {
      // Swiped left -> next page
      goToNextPage();
    } else if (diff < -50) {
      // Swiped right -> prev page
      goToPrevPage();
    }
    setTouchStart(null);
  };

  const currentPage = pages[currentPageIndex] || pages[0];
  const progressPercent = Math.round(((currentPageIndex + 1) / totalPages) * 100);

  return (
    <div
      ref={containerRef}
      className={`flex flex-col bg-white rounded-none border border-border/70 shadow-sm overflow-hidden ${
        isFullscreen ? "fixed inset-0 z-50 p-6 bg-slate-50 overflow-y-auto" : ""
      }`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Reader Toolbar */}
      <div className="flex flex-wrap items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-2.5 gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="size-4 text-gold shrink-0" />
          <span className="font-semibold text-xs uppercase tracking-wider text-navy truncate max-w-[240px] sm:max-w-md">
            {title}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground ml-1">
            Page {currentPageIndex + 1} of {totalPages}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {pdfUrl && (
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="inline-flex items-center gap-1.5 text-xs text-navy hover:text-gold transition font-medium px-2 py-1 rounded bg-white border border-border/60"
            >
              <Download className="size-3.5 text-gold" />
              <span>Original PDF</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 text-muted-foreground hover:text-navy transition"
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </button>
        </div>
      </div>

      {/* Progress Strip */}
      <div className="w-full bg-muted/40 h-1">
        <div
          className="bg-gold h-1 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Book Reading Area with CSS 3D Perspective */}
      <div
        className="relative min-h-[460px] md:min-h-[520px] p-6 sm:p-10 flex flex-col justify-between bg-surface/30 select-text"
        style={{ perspective: "1400px" }}
      >
        {/* Animated Page Flip Container */}
        <div
          className={`flex-1 flex flex-col justify-between bg-white border border-border/80 p-6 sm:p-8 rounded-sm shadow-md transition-all duration-350 ${
            isFlipping
              ? reducedMotion
                ? "opacity-40"
                : flipDirection === "next"
                  ? "rotate-y-[-12deg] opacity-75 scale-95 shadow-xl"
                  : "rotate-y-[12deg] opacity-75 scale-95 shadow-xl"
              : "rotate-y-0 opacity-100 scale-100"
          }`}
          style={{
            transformStyle: "preserve-3d",
            transitionProperty: "transform, opacity",
          }}
        >
          {/* Page Header */}
          <div className="border-b border-border/40 pb-3 flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-display font-medium text-navy uppercase tracking-wider">
              {currentPage?.title || title}
            </span>
            <span>YERH Learning Materials</span>
          </div>

          {/* Page Body Text */}
          <div className="py-6 flex-1 text-slate-800 text-sm sm:text-base leading-relaxed font-sans space-y-4 whitespace-pre-line">
            {currentPage?.text}
          </div>

          {/* Page Footer Number */}
          <div className="border-t border-border/40 pt-3 flex items-center justify-between text-xs text-muted-foreground font-mono">
            <span>{isCompleted ? "✓ Completed" : "Reading in progress"}</span>
            <span>— {currentPageIndex + 1} —</span>
          </div>
        </div>

        {/* Floating Page Navigation Arrows */}
        <button
          type="button"
          onClick={goToPrevPage}
          disabled={currentPageIndex === 0 || isFlipping}
          className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full p-2 bg-white/90 shadow-md border border-border text-navy hover:bg-gold hover:text-navy disabled:opacity-20 disabled:cursor-not-allowed transition-all"
          aria-label="Previous Page"
        >
          <ChevronLeft className="size-5" />
        </button>

        <button
          type="button"
          onClick={goToNextPage}
          disabled={currentPageIndex === totalPages - 1 || isFlipping}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 bg-white/90 shadow-md border border-border text-navy hover:bg-gold hover:text-navy disabled:opacity-20 disabled:cursor-not-allowed transition-all"
          aria-label="Next Page"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      {/* Bottom Controls Bar */}
      <div className="border-t border-border/60 bg-muted/20 px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="outline"
            onClick={goToPrevPage}
            disabled={currentPageIndex === 0}
            className="text-xs border-navy/30 text-navy hover:bg-navy/5"
          >
            <ChevronLeft className="size-3.5 mr-1" /> Previous page
          </Button>

          <span className="text-xs font-medium text-slate-600">
            {currentPageIndex + 1} / {totalPages} pages
          </span>

          <Button
            size="sm"
            variant="outline"
            onClick={goToNextPage}
            disabled={currentPageIndex === totalPages - 1}
            className="text-xs border-navy/30 text-navy hover:bg-navy/5"
          >
            Next page <ChevronRight className="size-3.5 ml-1" />
          </Button>
        </div>

        {/* Completion & Next Sub-topic action */}
        <div className="flex items-center gap-2">
          {currentPageIndex >= totalPages - 1 && onNext && (
            <Button
              size="sm"
              onClick={onNext}
              className="bg-gold text-navy font-semibold hover:bg-gold/90 text-xs shadow-xs flex items-center gap-1.5"
            >
              <span>Next sub-topic</span>
              <ArrowRight className="size-3.5" />
            </Button>
          )}

          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
              <CheckCircle2 className="size-3.5 text-emerald-600" />
              Completed
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
