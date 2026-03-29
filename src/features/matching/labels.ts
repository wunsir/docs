import type { TimeSlot } from "./types";

export const timeSlotLabels: Record<TimeSlot, string> = {
  "weekday-morning": "工作日清晨",
  "weekday-afternoon": "工作日下午",
  "weekday-evening": "工作日晚间",
  "weekend-morning": "周末清晨",
  "weekend-daytime": "周末白天",
  "weekend-evening": "周末晚间",
};

export function formatTimeSlots(slots: TimeSlot[], separator = " / ") {
  return slots.map((slot) => timeSlotLabels[slot]).join(separator);
}
