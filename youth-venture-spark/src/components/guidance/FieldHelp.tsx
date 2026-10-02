import React from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HelpCircle } from "lucide-react";

interface FieldHelpProps {
  content: string;
  className?: string;
}

export function FieldHelp({ content, className = "" }: FieldHelpProps) {
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className={`inline-flex items-center text-muted-foreground hover:text-navy focus:outline-none transition-colors ${className}`}
            aria-label={content}
          >
            <HelpCircle className="size-3.5" />
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs text-xs font-normal bg-navy text-navy-foreground p-2.5 shadow-lg border border-gold/30">
          {content}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
