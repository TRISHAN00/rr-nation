import "server-only";
import sanitizeHtml from "sanitize-html";

// Formatting a CMS rich-text editor produces. Anything else (scripts, event
// handlers, iframes, javascript: links) is removed before it reaches the page.
const OPTIONS = {
  allowedTags: [
    "p", "br", "hr", "div", "span", "font",
    "strong", "b", "em", "i", "u", "s", "strike", "del", "mark", "small", "sub", "sup",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "ul", "ol", "li", "blockquote", "pre", "code",
    "a", "img", "figure", "figcaption",
    "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption",
  ],
  allowedAttributes: {
    "*": ["style", "class"],
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
    font: ["size", "color", "face"],
    td: ["colspan", "rowspan"],
    th: ["colspan", "rowspan"],
  },
  allowedStyles: {
    "*": {
      color: [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i, /^[a-z]+$/i],
      "background-color": [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i, /^[a-z]+$/i],
      "font-size": [/^\d+(?:\.\d+)?(?:px|pt|em|rem|%)$/, /^(?:x?x-)?(?:small|large)$/, /^medium$/],
      "font-weight": [/^(?:bold|bolder|lighter|normal|[1-9]00)$/],
      "font-style": [/^(?:italic|normal)$/],
      "text-align": [/^(?:left|right|center|justify)$/],
      "text-decoration": [/^[a-z\s-]+$/],
      "line-height": [/^\d+(?:\.\d+)?(?:px|em|rem|%)?$/],
    },
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https", "data"] },
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer" },
    }),
  },
};

/** Clean CMS HTML so it can be rendered with dangerouslySetInnerHTML. */
export function sanitizeBlogHtml(html) {
  return sanitizeHtml(String(html || ""), OPTIONS);
}
