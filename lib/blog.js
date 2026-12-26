// Helpers for CMS blog posts. Safe to use in client and server components.

const DEFAULT_AUTHOR = "RunRise Nation";

const blogImages = (blog) =>
  Array.isArray(blog?.images?.list) ? blog.images.list : [];

/**
 * The writer of a post. The CMS has no author field: it is either an image
 * marked "author" (its short title is the name), or the title's
 * "... by <Name>" ending, which every post uses.
 */
export function getBlogAuthor(blog) {
  const authorImage = blogImages(blog).find((image) => image?.isAuthor === "on");
  const fromImage = authorImage?.short_title?.trim();
  const fromTitle = String(blog?.data?.title || "")
    .match(/\s(?:by|By|BY)\s+([^|–—]{2,60})$/)?.[1]
    ?.trim();

  return {
    name: fromImage || fromTitle || DEFAULT_AUTHOR,
    avatar: authorImage?.full_path || null,
  };
}

/** The title without its trailing "by <Name>", when the name is shown separately. */
export function getBlogTitleWithoutAuthor(blog) {
  const title = String(blog?.data?.title || "");
  return title.replace(/\s(?:by|By|BY)\s+[^|–—]{2,60}$/, "").trim() || title;
}

/** True when the CMS sent formatted (HTML) content rather than plain text. */
export const hasHtml = (text) => /<\/?[a-z][a-z0-9]*[\s>/]/i.test(String(text || ""));

/** Plain text of a post body (HTML tags removed), for excerpts and meta tags. */
export function getBlogPlainText(body) {
  const text = String(body || "");
  if (!hasHtml(text)) return text;
  return text
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6])\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function getBlogExcerpt(body, length = 200) {
  const text = getBlogPlainText(body).replace(/\s+/g, " ").trim();
  return text.length > length ? `${text.slice(0, length).trimEnd()}...` : text;
}
