import { Avatar, AvatarFallback, AvatarImage } from "@/app/components/ui/avatar";
import { getBlogAuthor, hasHtml } from "@/lib/blog";
import { sanitizeBlogHtml } from "@/lib/blog-html";
import { Calendar } from "lucide-react";

export default function BlogInfo({ blog }) {
  const data = blog?.data;
  const author = getBlogAuthor(blog);
  const initials = author.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
  // Formatted posts (bold, sizes, lists...) arrive as HTML from the CMS
  // editor; older posts are plain text.
  const isFormatted = hasHtml(data?.body);

  const date = data?.date ? new Date(data.date) : null;
  const formattedDate = date ? date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }) : "";

  return (
    <div className="py-8 sm:py-12 lg:py-15 px-4 sm:px-6 lg:px-10">
      {/* Title */}
      <h3 className="text-[#0E0E0E]
        text-[26px] sm:text-[32px] lg:text-[40px]
        leading-tight lg:leading-12
        mb-4 sm:mb-5
        font-bold"
      >
        {data?.title}
      </h3>

      {/* Meta Info */}
      <ul className="flex flex-wrap items-center gap-4 sm:gap-6
        pb-4 mb-6 sm:mb-10 border-b"
      >
        {/* Author */}
        <li className="flex items-center gap-2.5">
          <Avatar className="w-7 h-7 sm:w-8 sm:h-8">
            {author.avatar && <AvatarImage src={author.avatar} alt={author.name} />}
            <AvatarFallback className="bg-brand text-white text-xs">{initials}</AvatarFallback>
          </Avatar>

          <p className="text-[14px] sm:text-[16px] font-medium leading-6">
            {author.name}
          </p>
        </li>

        {/* Date */}
        <li className="flex gap-2 items-center">
          <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-brand" />
          <span className="text-[14px] sm:text-[16px] font-medium leading-6 text-gray">
            {formattedDate}
          </span>
        </li>
      </ul>

      {/* Content */}
      {isFormatted ? (
        <div
          className="blog-content text-[14px] sm:text-[15px] lg:text-[16px] leading-6 sm:leading-7 text-dark"
          dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(data?.body) }}
        />
      ) : (
        <div className="text-[14px] sm:text-[15px] lg:text-[16px]
          leading-6 sm:leading-7 text-dark whitespace-pre-line"
        >
          {data?.body}
        </div>
      )}
    </div>
  );
}