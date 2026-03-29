import type { SortMode, TimeSlot } from "./types";

export const sortModeLabels: Record<SortMode, string> = {
  "best-fit": "最适合",
  growth: "最能成长",
  "time-save": "最省时间",
};

export const scaffoldNotes = [
  "排序由固定权重的规则引擎决定，不让 AI 接管最终名次。",
  "每条结果都包含理由、注意事项、时间诊断和维度分解，便于 UI 稳定渲染。",
  "时间诊断单独输出 conflictLevel、matchedSlots 和 missedSlots，方便后续扩展筛选。",
];

const slotLabelMap: Record<TimeSlot, string> = {
  "weekday-morning": "工作日早晨",
  "weekday-afternoon": "工作日下午",
  "weekday-evening": "工作日晚间",
  "weekend-morning": "周末早晨",
  "weekend-daytime": "周末白天",
  "weekend-evening": "周末晚间",
};

export function getTimeSlotLabel(slot: TimeSlot) {
  return slotLabelMap[slot] ?? slot;
}

export function formatTimeSlots(slots: TimeSlot[]) {
  if (slots.length === 0) {
    return "当前空档之外的时段";
  }

  return slots.map((slot) => getTimeSlotLabel(slot)).join("和");
}
