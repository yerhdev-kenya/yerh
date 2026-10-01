/**
 * Configuration for automated event reminders.
 * Modeled on the GDG Builder Groups style (friendly, concise reminders).
 */

export interface EventReminderOffset {
  type: "24h" | "1h";
  hoursBefore: number;
  label: string;
  emailSubjectTemplate: (eventTitle: string) => string;
}

export const EVENT_REMINDER_OFFSETS: EventReminderOffset[] = [
  {
    type: "24h",
    hoursBefore: 24,
    label: "24 hours before start",
    emailSubjectTemplate: (title) => `Reminder: ${title} is happening tomorrow!`,
  },
  {
    type: "1h",
    hoursBefore: 1,
    label: "1 hour before start",
    emailSubjectTemplate: (title) => `Starting in 1 hour: ${title}`,
  },
];

export const EMAIL_SENDER_NAME = "Youth Entrepreneurship & Resource Hub (YERH)";
export const EVENT_TIMEZONE = "EAT (UTC+3)";
