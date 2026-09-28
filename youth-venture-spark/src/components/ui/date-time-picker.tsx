"use client";

import * as React from "react";
import { format, parseISO, isValid } from "date-fns";
import { Calendar as CalendarIcon, Clock, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface DateTimePickerProps {
  id?: string;
  value?: string; // HTML datetime-local format: "YYYY-MM-DDTHH:mm"
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
  /** Automatically dismiss calendar once both date and time are chosen */
  autoCloseOnSelect?: boolean;
}

const COMMON_TIMES = [
  { label: "08:00 AM", value: "08:00" },
  { label: "09:00 AM", value: "09:00" },
  { label: "10:00 AM", value: "10:00" },
  { label: "11:00 AM", value: "11:00" },
  { label: "01:00 PM", value: "13:00" },
  { label: "02:00 PM", value: "14:00" },
  { label: "03:00 PM", value: "15:00" },
  { label: "04:00 PM", value: "16:00" },
  { label: "05:00 PM", value: "17:00" },
  { label: "06:00 PM", value: "18:00" },
];

export function DateTimePicker({
  id,
  value,
  onChange,
  placeholder = "Select date, day & time...",
  disabled = false,
  className,
  autoCloseOnSelect = true,
}: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);

  // Parse existing value
  const parsedDate = React.useMemo(() => {
    if (!value) return undefined;
    try {
      const d = parseISO(value);
      return isValid(d) ? d : undefined;
    } catch {
      return undefined;
    }
  }, [value]);

  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(parsedDate);
  const [selectedTime, setSelectedTime] = React.useState<string>(() => {
    if (value && value.includes("T")) {
      const [, t] = value.split("T");
      return t ? t.slice(0, 5) : "09:00";
    }
    return "09:00";
  });

  // Sync state when external value changes
  React.useEffect(() => {
    if (parsedDate) {
      setSelectedDate(parsedDate);
      if (value && value.includes("T")) {
        const [, t] = value.split("T");
        if (t) setSelectedTime(t.slice(0, 5));
      }
    } else if (!value) {
      setSelectedDate(undefined);
    }
  }, [value, parsedDate]);

  // Combine date and time and emit
  const emitDateTime = (date: Date | undefined, time: string, shouldClose = false) => {
    if (!date) return;
    const datePart = format(date, "yyyy-MM-dd");
    const formatted = `${datePart}T${time || "09:00"}`;
    onChange(formatted);
    if (shouldClose) {
      setOpen(false);
    }
  };

  // When a day on the calendar is selected
  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      const timeToUse = selectedTime || "09:00";
      // Emit the new date with current time
      const datePart = format(date, "yyyy-MM-dd");
      const formatted = `${datePart}T${timeToUse}`;
      onChange(formatted);
    }
  };

  // When a time preset is clicked
  const handlePresetTime = (timeVal: string) => {
    setSelectedTime(timeVal);
    const dateToUse = selectedDate || new Date();
    setSelectedDate(dateToUse);
    // Once date & time are selected, calendar immediately disappears
    emitDateTime(dateToUse, timeVal, true);
  };

  // When manual time input changes
  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    setSelectedTime(newTime);
    if (selectedDate && newTime) {
      emitDateTime(selectedDate, newTime, false);
    }
  };

  // Explicit confirmation button: closes calendar and moves forward
  const handleConfirm = () => {
    const dateToUse = selectedDate || new Date();
    emitDateTime(dateToUse, selectedTime || "09:00", true);
  };

  // Clear value
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedDate(undefined);
    onChange("");
  };

  // Formatted preview label for trigger
  const displayLabel = React.useMemo(() => {
    if (!parsedDate) return null;
    try {
      // E.g. "Wed, Oct 14, 2026 · 10:00 AM"
      return format(parsedDate, "EEE, MMM d, yyyy · hh:mm a");
    } catch {
      return null;
    }
  }, [parsedDate]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          className={cn(
            "flex h-9 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors",
            "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
            !displayLabel && "text-muted-foreground",
            className,
          )}
        >
          <div className="flex items-center gap-2 truncate">
            <CalendarIcon className="size-4 shrink-0 text-gold" />
            <span className="truncate">
              {displayLabel ? (
                <span className="font-medium text-foreground">{displayLabel}</span>
              ) : (
                <span>{placeholder}</span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 ml-2">
            {displayLabel && (
              <span
                role="button"
                tabIndex={0}
                onClick={handleClear}
                className="rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                title="Clear date"
              >
                <X className="size-3.5" />
              </span>
            )}
            <Clock className="size-3.5 text-muted-foreground" />
          </div>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-auto p-0 shadow-xl border-border bg-white rounded-2xl overflow-hidden z-50"
      >
        <div className="p-3 bg-muted/30 border-b border-border/60 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-navy">
            <CalendarIcon className="size-3.5 text-gold" />
            <span>Select Date, Day & Time</span>
          </div>
          {selectedDate && (
            <span className="text-xs font-medium text-muted-foreground">
              {format(selectedDate, "EEEE, MMM d")}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-border/60">
          {/* Calendar Picker (Day & Date) */}
          <div className="p-2 flex flex-col justify-between">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDateSelect}
              initialFocus
              className="rounded-lg"
            />
            {selectedDate && (
              <div className="mt-1 pt-2 border-t border-border/50 flex items-center justify-between text-xs px-2">
                <span className="text-muted-foreground truncate">
                  {format(selectedDate, "EEE, MMM d, yyyy")}
                </span>
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="font-medium text-navy hover:text-gold transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Check className="size-3 text-gold" />
                  Confirm Date
                </button>
              </div>
            )}
          </div>

          {/* Time Picker & Quick Presets */}
          <div className="p-3 sm:w-52 flex flex-col justify-between bg-muted/10 space-y-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Time (HH:MM)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={selectedTime}
                  onChange={handleTimeChange}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleConfirm();
                    }
                  }}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-muted-foreground mb-1.5 flex items-center justify-between">
                <span>Quick select (closes):</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
                {COMMON_TIMES.map((slot) => {
                  const isSelected = selectedTime === slot.value;
                  return (
                    <button
                      key={slot.value}
                      type="button"
                      onClick={() => handlePresetTime(slot.value)}
                      className={cn(
                        "rounded-md px-2 py-1 text-xs font-medium text-left transition-all",
                        isSelected
                          ? "bg-navy text-white shadow-xs"
                          : "bg-white border border-border/70 text-slate-700 hover:border-gold hover:text-navy hover:bg-gold/5",
                      )}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Confirm & Close Button */}
            <div className="pt-2 border-t border-border/60">
              <Button
                type="button"
                size="sm"
                onClick={handleConfirm}
                className="w-full bg-navy hover:bg-navy/90 text-white font-medium text-xs h-8 flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Check className="size-3.5 text-gold" />
                Done & Continue
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
