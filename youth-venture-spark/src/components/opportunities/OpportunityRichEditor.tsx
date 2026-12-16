import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Heading2,
  List,
  ListOrdered,
  Link2,
  RemoveFormatting,
  Eye,
  Columns2,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { markdownToEditorHtml, sanitizeRichHtml } from "@/lib/richText";
import { OpportunityRichContent } from "./OpportunityRichContent";

type EditorMode = "edit" | "split" | "preview";

interface OpportunityRichEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}

interface ActiveFormats {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  ul: boolean;
  ol: boolean;
  heading: boolean;
}

const DEFAULT_FORMATS: ActiveFormats = {
  bold: false,
  italic: false,
  underline: false,
  ul: false,
  ol: false,
  heading: false,
};

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function plainTextToHtmlFragment(text: string): string {
  const normalized = text.replace(/\r\n?/g, "\n");
  const blocks = normalized.split(/\n{2,}/);
  if (blocks.length === 1) {
    return normalized.split("\n").map(escapeHtmlText).join("<br>");
  }
  return blocks
    .map((block) => `<p>${block.split("\n").map(escapeHtmlText).join("<br>")}</p>`)
    .join("");
}

export function OpportunityRichEditor({
  value,
  onChange,
  placeholder = "Write the opportunity description here...",
  minHeight = 360,
}: OpportunityRichEditorProps) {
  const [mode, setMode] = useState<EditorMode>("edit");
  const [formats, setFormats] = useState<ActiveFormats>(DEFAULT_FORMATS);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");

  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const lastEmittedRef = useRef<string | null>(null);
  const prevModeRef = useRef<EditorMode>("edit");

  const syncFormats = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !el.contains(sel.anchorNode)) {
      return;
    }
    try {
      const blockTag = (document.queryCommandValue("formatBlock") || "").toLowerCase();
      setFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        ul: document.queryCommandState("insertUnorderedList"),
        ol: document.queryCommandState("insertOrderedList"),
        heading: blockTag === "h2" || blockTag === "h3" || blockTag === "h4",
      });
    } catch {
      // ignore browser selection edge cases
    }
  }, []);

  const emitChange = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const plain = (el.textContent ?? "").replace(/\u00A0/g, " ").trim();
    const hasBlocks = Boolean(el.querySelector("li, h2, h3, h4, blockquote, hr"));
    const clean = !plain && !hasBlocks ? "" : sanitizeRichHtml(el.innerHTML);
    lastEmittedRef.current = clean;
    onChange(clean);
    syncFormats();
  }, [onChange, syncFormats]);

  // Hydrate contentEditable on initial load, external resets, or switching back from Preview.
  useEffect(() => {
    const switchedFromPreview = prevModeRef.current === "preview" && mode !== "preview";
    prevModeRef.current = mode;

    const el = editorRef.current;
    if (!el || mode === "preview") return;

    if (!switchedFromPreview && value === lastEmittedRef.current) {
      return;
    }

    const html = markdownToEditorHtml(value);
    if (el.innerHTML !== html) {
      el.innerHTML = html;
    }
    lastEmittedRef.current = value;
  }, [value, mode]);

  useEffect(() => {
    const onSelectionChange = () => syncFormats();
    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, [syncFormats]);

  const ensureParagraphSeparator = () => {
    try {
      document.execCommand("defaultParagraphSeparator", false, "p");
    } catch {
      // unsupported in some environments
    }
  };

  const focusEditor = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    ensureParagraphSeparator();
  };

  const execCommand = (command: string, commandArg?: string) => {
    focusEditor();
    document.execCommand(command, false, commandArg);
    emitChange();
  };

  const toggleHeading = () => {
    focusEditor();
    const current = (document.queryCommandValue("formatBlock") || "").toLowerCase();
    const target = current === "h3" || current === "h2" ? "p" : "h3";
    document.execCommand("formatBlock", false, target);
    emitChange();
  };

  const openLinkPrompt = () => {
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && el.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
      const anchor = (
        sel.anchorNode?.nodeType === Node.ELEMENT_NODE
          ? (sel.anchorNode as Element)
          : sel.anchorNode?.parentElement
      )?.closest("a");
      setLinkUrl(anchor?.getAttribute("href") || "https://");
    } else {
      savedRangeRef.current = null;
      setLinkUrl("https://");
    }
    setLinkOpen((prev) => !prev);
  };

  const applyLink = () => {
    const raw = linkUrl.trim();
    if (!raw || !/^(?:https?:|mailto:|\/|#)/i.test(raw)) {
      setLinkOpen(false);
      return;
    }

    focusEditor();
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }

    if (sel && sel.isCollapsed) {
      const safeHref = escapeHtmlText(raw);
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">${safeHref}</a>`,
      );
    } else {
      document.execCommand("createLink", false, raw);
    }

    savedRangeRef.current = null;
    setLinkOpen(false);
    emitChange();
  };

  const clearFormatting = () => {
    focusEditor();
    document.execCommand("removeFormat", false);
    document.execCommand("unlink", false);
    emitChange();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const key = e.key.toLowerCase();

    if (key === "b") {
      e.preventDefault();
      execCommand("bold");
    } else if (key === "i") {
      e.preventDefault();
      execCommand("italic");
    } else if (key === "u") {
      e.preventDefault();
      execCommand("underline");
    } else if (key === "k") {
      e.preventDefault();
      openLinkPrompt();
    } else if (e.shiftKey && (key === "7" || key === "&")) {
      e.preventDefault();
      execCommand("insertOrderedList");
    } else if (e.shiftKey && (key === "8" || key === "*")) {
      e.preventDefault();
      execCommand("insertUnorderedList");
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    focusEditor();

    const htmlData = e.clipboardData.getData("text/html");
    const plainData = e.clipboardData.getData("text/plain");

    if (htmlData && htmlData.trim()) {
      const cleaned = sanitizeRichHtml(htmlData);
      if (cleaned) {
        document.execCommand("insertHTML", false, cleaned);
        emitChange();
        return;
      }
    }

    if (plainData) {
      const linkified = sanitizeRichHtml(plainTextToHtmlFragment(plainData));
      document.execCommand("insertHTML", false, linkified || plainTextToHtmlFragment(plainData));
      emitChange();
    }
  };

  const toolbarBtnClass = (active: boolean) =>
    cn(
      "inline-flex h-8 items-center justify-center rounded-md px-2 text-xs font-medium transition-colors",
      active
        ? "bg-navy text-white shadow-2xs"
        : "text-navy/80 hover:bg-slate-200/70 hover:text-navy",
    );

  const modeBtnClass = (active: boolean) =>
    cn(
      "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
      active ? "bg-white text-navy shadow-2xs" : "text-muted-foreground hover:text-navy",
    );

  return (
    <div className="rounded-lg border border-border bg-white overflow-hidden">
      {/* Simple, friendly toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-slate-50 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          {mode !== "preview" && (
            <>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execCommand("bold")}
                className={toolbarBtnClass(formats.bold)}
                title="Bold (Ctrl+B)"
                aria-label="Bold"
              >
                <Bold className="size-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execCommand("italic")}
                className={toolbarBtnClass(formats.italic)}
                title="Italic (Ctrl+I)"
                aria-label="Italic"
              >
                <Italic className="size-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execCommand("underline")}
                className={toolbarBtnClass(formats.underline)}
                title="Underline (Ctrl+U)"
                aria-label="Underline"
              >
                <Underline className="size-4" />
              </button>

              <span className="mx-1 h-5 w-px bg-border" />

              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={toggleHeading}
                className={toolbarBtnClass(formats.heading)}
                title="Section Heading"
                aria-label="Section Heading"
              >
                <Heading2 className="size-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execCommand("insertUnorderedList")}
                className={toolbarBtnClass(formats.ul)}
                title="Bullet List (Ctrl+Shift+8)"
                aria-label="Bullet List"
              >
                <List className="size-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execCommand("insertOrderedList")}
                className={toolbarBtnClass(formats.ol)}
                title="Numbered List (Ctrl+Shift+7)"
                aria-label="Numbered List"
              >
                <ListOrdered className="size-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={openLinkPrompt}
                className={toolbarBtnClass(linkOpen)}
                title="Add Link (Ctrl+K)"
                aria-label="Add Link"
              >
                <Link2 className="size-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={clearFormatting}
                className={toolbarBtnClass(false)}
                title="Clear Formatting"
                aria-label="Clear Formatting"
              >
                <RemoveFormatting className="size-4" />
              </button>
            </>
          )}
          {mode === "preview" && (
            <span className="text-xs font-medium text-muted-foreground px-1">
              Previewing exact published formatting
            </span>
          )}
        </div>

        {/* Preview mode switcher */}
        <div className="inline-flex items-center rounded-lg bg-slate-200/75 p-0.5">
          <button
            type="button"
            onClick={() => setMode("edit")}
            className={modeBtnClass(mode === "edit")}
          >
            <Pencil className="size-3.5" /> Edit
          </button>
          <button
            type="button"
            onClick={() => setMode("split")}
            className={modeBtnClass(mode === "split")}
          >
            <Columns2 className="size-3.5" /> Split
          </button>
          <button
            type="button"
            onClick={() => setMode("preview")}
            className={modeBtnClass(mode === "preview")}
          >
            <Eye className="size-3.5" /> Preview
          </button>
        </div>
      </div>

      {/* Inline link bar */}
      {linkOpen && mode !== "preview" && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border bg-amber-50/60 px-3 py-2">
          <span className="text-xs font-medium text-navy">Link URL:</span>
          <Input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              } else if (e.key === "Escape") {
                e.preventDefault();
                setLinkOpen(false);
              }
            }}
            placeholder="https://example.com"
            className="h-8 max-w-sm bg-white text-xs"
            autoFocus
          />
          <Button type="button" size="sm" className="h-8 gap-1 px-2.5 text-xs" onClick={applyLink}>
            <Check className="size-3.5" /> Apply
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8 px-2 text-xs"
            onClick={() => setLinkOpen(false)}
          >
            <X className="size-3.5" />
          </Button>
        </div>
      )}

      {/* Editor + Live Front-End Preview panes */}
      <div
        className={cn(
          mode === "split"
            ? "grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border"
            : "",
        )}
      >
        {mode !== "preview" && (
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onFocus={ensureParagraphSeparator}
            onInput={emitChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onKeyUp={syncFormats}
            onMouseUp={syncFormats}
            data-placeholder={placeholder}
            style={{ minHeight }}
            className="yerh-rich-content yerh-rich-content-lg yerh-rich-editor p-4 outline-none focus:bg-white overflow-y-auto max-h-[600px]"
          />
        )}

        {mode !== "edit" && (
          <div style={{ minHeight }} className="bg-slate-50/40 p-4 overflow-y-auto max-h-[600px]">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Live Preview (as seen when published)
            </div>
            {value?.trim() ? (
              <OpportunityRichContent content={value} size="lg" />
            ) : (
              <p className="text-sm italic text-muted-foreground">
                Start typing in the editor to see how your opportunity will look when published...
              </p>
            )}
          </div>
        )}
      </div>

      {/* Helpful keyboard shortcut hint */}
      <div className="border-t border-border bg-slate-50/60 px-3 py-1.5 text-[11px] text-muted-foreground">
        Press <span className="font-semibold text-navy">Enter</span> for a new line · Shortcuts:{" "}
        <span className="font-medium text-navy">Ctrl+B</span> Bold,{" "}
        <span className="font-medium text-navy">Ctrl+I</span> Italic,{" "}
        <span className="font-medium text-navy">Ctrl+U</span> Underline,{" "}
        <span className="font-medium text-navy">Ctrl+K</span> Link
      </div>
    </div>
  );
}
