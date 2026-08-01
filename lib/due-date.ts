export type DueStatus = "green" | "yellow" | "orange" | "red" | "gray" | "missing";

export function nextDueDate(date: Date, value?: number, unit?: "months" | "years") {
  if (!value || !unit) return null;
  const result = new Date(date);
  result.setMonth(result.getMonth() + (unit === "years" ? value * 12 : value));
  return result;
}

export function dueStatus(dueDate: Date | null, operationalStatus: string, applicable = true, thresholds={greenDays:90,yellowDays:31,orangeDays:1}): DueStatus {
  if (operationalStatus === "out_of_service" || !applicable) return "gray";
  if (!dueDate) return "missing";
  const days = Math.ceil((dueDate.getTime() - Date.now()) / 86_400_000);
  if (days < 0) return "red";
  if (days >= thresholds.orangeDays && days < thresholds.yellowDays) return "orange";
  if (days >= thresholds.yellowDays && days < thresholds.greenDays) return "yellow";
  return "green";
}
