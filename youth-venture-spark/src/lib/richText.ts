const BLOCK_HTML_START_RE = /^<(?:p|ul|ol|h[1-6]|div|blockquote)\b/i;
const BLOCK_HTML_END_RE = /<\/(?:p|ul|ol|h[1-6]|div|blockquote)>/i;

const STRIP_COMPLETELY = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "meta",
  "link",
  "noscript",
  "svg",
  "form",
  "input",
  "button",
]);

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "em",
  "u",
  "ul",
  "ol",
  "li",
  "h2",
  "h3",
  "h4",
  "a",
  "blockquote",
  "hr",
]);

const SAFE_HREF_RE = /^(?:https?:|mailto:|\/|#)/i;

/**
 * Distinguishes structured WYSIWYG HTML from legacy Markdown (which may still
 * include raw `<br>` tags or inline `<u>` tags).
 */
export function isRichHtml(input: string | null | undefined): boolean {
  const s = (input ?? "").trim();
  if (!s) return false;
  return BLOCK_HTML_START_RE.test(s) || BLOCK_HTML_END_RE.test(s);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isSafeHref(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!SAFE_HREF_RE.test(trimmed)) return null;
  return trimmed;
}

const BARE_URL_RE = /((?:https?:\/\/|www\.)[^\s<>"'`]+)/gi;

function linkifyTextNode(text: string, doc: Document): Node[] {
  const nodes: Node[] = [];
  let lastIndex = 0;

  BARE_URL_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = BARE_URL_RE.exec(text)) !== null) {
    const start = match.index;
    if (start > lastIndex) {
      nodes.push(doc.createTextNode(text.slice(lastIndex, start)));
    }

    let urlText = match[1];
    let suffix = "";

    while (urlText.length > 0) {
      const last = urlText[urlText.length - 1];
      if (/[.,;:!?\]}]/.test(last)) {
        suffix = last + suffix;
        urlText = urlText.slice(0, -1);
        continue;
      }
      if (last === ")") {
        const opens = (urlText.match(/\(/g) ?? []).length;
        const closes = (urlText.match(/\)/g) ?? []).length;
        if (closes > opens) {
          suffix = ")" + suffix;
          urlText = urlText.slice(0, -1);
          continue;
        }
      }
      break;
    }

    const candidateHref = /^www\./i.test(urlText) ? `https://${urlText}` : urlText;
    const safe = isSafeHref(candidateHref);

    if (safe && urlText.length > 0) {
      const anchor = doc.createElement("a");
      anchor.setAttribute("href", safe);
      anchor.setAttribute("target", "_blank");
      anchor.setAttribute("rel", "noopener noreferrer");
      anchor.appendChild(doc.createTextNode(urlText));
      nodes.push(anchor);
    } else {
      nodes.push(doc.createTextNode(match[1]));
      suffix = "";
    }

    if (suffix) {
      nodes.push(doc.createTextNode(suffix));
    }
    lastIndex = start + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(doc.createTextNode(text.slice(lastIndex)));
  }

  return nodes;
}

function sanitizeNodeList(
  nodes: NodeListOf<ChildNode>,
  doc: Document,
  insideAnchor = false,
): Node[] {
  const out: Node[] = [];

  nodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      if (!insideAnchor && text) {
        out.push(...linkifyTextNode(text, doc));
      } else {
        out.push(doc.createTextNode(text));
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const el = node as HTMLElement;
    let tag = el.tagName.toLowerCase();

    if (STRIP_COMPLETELY.has(tag)) return;

    if (tag === "b") tag = "strong";
    else if (tag === "i") tag = "em";
    else if (tag === "h1") tag = "h2";
    else if (tag === "h5" || tag === "h6") tag = "h4";
    else if (tag === "div") tag = "p";

    const cleanChildren = sanitizeNodeList(el.childNodes, doc, insideAnchor || tag === "a");

    if (!ALLOWED_TAGS.has(tag)) {
      out.push(...cleanChildren);
      return;
    }

    if (tag === "a") {
      const href = isSafeHref(el.getAttribute("href"));
      if (!href) {
        out.push(...cleanChildren);
        return;
      }
      const anchor = doc.createElement("a");
      anchor.setAttribute("href", href);
      anchor.setAttribute("target", "_blank");
      anchor.setAttribute("rel", "noopener noreferrer");
      cleanChildren.forEach((child) => anchor.appendChild(child));
      out.push(anchor);
      return;
    }

    const cleanEl = doc.createElement(tag);
    cleanChildren.forEach((child) => cleanEl.appendChild(child));
    out.push(cleanEl);
  });

  return out;
}

/**
 * Strips inline styles, scripts, event handlers, and Word/Google Docs wrapper
 * bloat while keeping bold, italic, underline, lists, headings, links, and breaks.
 */
export function sanitizeRichHtml(html: string): string {
  const raw = (html ?? "").trim();
  if (!raw) return "";

  if (typeof DOMParser === "undefined") {
    return raw.replace(/<script[\s\S]*?<\/script>/gi, "");
  }

  const parser = new DOMParser();
  const parsed = parser.parseFromString(raw, "text/html");
  const container = parsed.createElement("div");
  const cleanNodes = sanitizeNodeList(parsed.body.childNodes, parsed);
  cleanNodes.forEach((n) => container.appendChild(n));

  return container.innerHTML;
}

function formatInlineMarkdown(raw: string): string {
  // Preserve explicit <u>...</u> spans safely before escaping HTML
  const uTokens: string[] = [];
  let text = raw.replace(/<u>([\s\S]*?)<\/u>/gi, (_, inner) => {
    const idx = uTokens.length;
    uTokens.push(formatInlineMarkdown(inner));
    return `@@U_${idx}@@`;
  });

  // Preserve markdown links [label](url)
  const linkTokens: string[] = [];
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const safe = isSafeHref(url);
    const idx = linkTokens.length;
    if (safe) {
      linkTokens.push(
        `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`,
      );
    } else {
      linkTokens.push(escapeHtml(label));
    }
    return `@@LNK_${idx}@@`;
  });

  text = escapeHtml(text);

  // Bold (**text** or __text__)
  text = text.replace(/\*\*([\s\S]+?)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/(^|[\s(])__([^_\n]+?)__(?=[\s).,!?:;]|$)/g, "$1<strong>$2</strong>");

  // Italic (*text* or _text_)
  text = text.replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>");
  text = text.replace(/(^|[\s(])_([^_\n]+?)_(?=[\s).,!?:;]|$)/g, "$1<em>$2</em>");

  text = text.replace(/@@LNK_(\d+)@@/g, (_, idx) => linkTokens[Number(idx)] ?? "");
  text = text.replace(/@@U_(\d+)@@/g, (_, idx) => `<u>${uTokens[Number(idx)] ?? ""}</u>`);

  return text;
}

/**
 * Converts either already-stored WYSIWYG HTML or legacy Markdown (including
 * single line breaks) into clean HTML for the WYSIWYG editor.
 */
export function markdownToEditorHtml(input: string | null | undefined): string {
  const raw = (input ?? "").trim();
  if (!raw) return "";

  if (isRichHtml(raw)) {
    return sanitizeRichHtml(raw);
  }

  const normalized = raw.replace(/\r\n?/g, "\n").replace(/<br\s*\/?>/gi, "\n");
  const lines = normalized.split("\n");
  const htmlParts: string[] = [];
  let paragraphLines: string[] = [];
  let listType: "ul" | "ol" | null = null;
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    htmlParts.push(`<p>${paragraphLines.map(formatInlineMarkdown).join("<br>")}</p>`);
    paragraphLines = [];
  };

  const flushList = () => {
    if (!listType || listItems.length === 0) return;
    const itemsHtml = listItems.map((item) => `<li>${formatInlineMarkdown(item)}</li>`).join("");
    htmlParts.push(`<${listType}>${itemsHtml}</${listType}>`);
    listType = null;
    listItems = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      flushList();
      flushParagraph();
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      flushList();
      flushParagraph();
      const level = headingMatch[1].length <= 2 ? "h2" : "h3";
      htmlParts.push(`<${level}>${formatInlineMarkdown(headingMatch[2])}</${level}>`);
      continue;
    }

    const ulMatch = /^(?:[-*•])\s+(.+)$/.exec(trimmed);
    if (ulMatch) {
      flushParagraph();
      if (listType === "ol") flushList();
      listType = "ul";
      listItems.push(ulMatch[1]);
      continue;
    }

    const olMatch = /^\d+[.)]\s+(.+)$/.exec(trimmed);
    if (olMatch) {
      flushParagraph();
      if (listType === "ul") flushList();
      listType = "ol";
      listItems.push(olMatch[1]);
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushList();
  flushParagraph();

  return sanitizeRichHtml(htmlParts.join(""));
}

/**
 * Extracts clean plain text with preserved line breaks for fallback text columns.
 */
export function richHtmlToPlainText(input: string | null | undefined): string {
  const raw = (input ?? "").trim();
  if (!raw) return "";

  if (!isRichHtml(raw)) {
    return raw
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/?u>/gi, "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  if (typeof DOMParser === "undefined") {
    return raw
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(?:p|div|h[1-6]|li|blockquote)>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  const clean = sanitizeRichHtml(raw);
  const withMarkers = clean
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li\b[^>]*>/gi, "\n• ")
    .replace(/<\/(?:p|h[1-6]|blockquote|ul|ol)>/gi, "\n\n");

  const doc = new DOMParser().parseFromString(withMarkers, "text/html");
  return (doc.body.textContent ?? "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
