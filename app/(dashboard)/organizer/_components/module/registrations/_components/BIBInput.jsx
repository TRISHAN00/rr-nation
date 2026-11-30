"use client";

import { Badge } from "@/app/components/ui/badge";
import { Hash, Info } from "lucide-react";

export default function BIBInput({ item }) {
  const bib = item?.bib || {};
  const bibNumber = item?.participant?.bibNumber || bib.bibNumber || "Not assigned";
  const hasData =
    bibNumber !== "Not assigned" ||
    Boolean(bib.bibAttachment) ||
    Boolean(bib.submissionLinks?.length);

  return (
    <div className="mb-6 rounded-lg border border-dashed border-primary/20 bg-primary/5 p-4">
      <div className="mb-2 flex items-center gap-2">
        <Hash className="h-3.5 w-3.5 text-primary" />
        <h5 className="text-[11px] font-bold uppercase tracking-wider text-primary">
          BIB Information
        </h5>
      </div>

      {hasData ? (
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">BIB number</span>
            <Badge variant="secondary">{bibNumber}</Badge>
          </div>
          {bib.bibAttachment && (
            <a
              href={bib.bibAttachment}
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate text-xs font-medium text-primary hover:underline"
            >
              View BIB attachment
            </a>
          )}
          {bib.submissionLinks?.length > 0 && (
            <div className="space-y-1">
              {bib.submissionLinks.map((link, index) => (
                <a
                  key={`${link?.title || "submission"}-${index}`}
                  href={link?.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate text-xs font-medium text-primary hover:underline"
                >
                  {link?.title || `Submission ${index + 1}`}
                </a>
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Info className="h-3.5 w-3.5" /> No BIB has been assigned yet.
        </p>
      )}
    </div>
  );
}
