import type { PatientVitals } from "../types/nursing";

export type VitalLevel = "normal" | "warn" | "danger" | "empty";

export interface VitalStatus {
  level: VitalLevel;
  label: string;
}

function parseNum(value: string): number | null {
  const cleaned = value.trim().replace(",", ".");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function evaluatePulse(value: string, ageStr: string): VitalStatus {
  const v = parseNum(value);
  if (v === null) return { level: "empty", label: "" };
  const age = parseNum(ageStr) ?? 30;
  const isChild = age < 12;

  if (isChild) {
    if (v > 150) return { level: "danger", label: "Rất nhanh" };
    if (v > 130) return { level: "warn", label: "Nhanh" };
    if (v < 70) return { level: "danger", label: "Chậm" };
    return { level: "normal", label: "Ổn định" };
  }

  if (v >= 120 || v < 50) return { level: "danger", label: v >= 120 ? "Rất nhanh" : "Rất chậm" };
  if (v > 100) return { level: "warn", label: "Nhanh" };
  if (v < 60) return { level: "warn", label: "Chậm" };
  return { level: "normal", label: "Bình thường" };
}

export function evaluateTemperature(value: string): VitalStatus {
  const v = parseNum(value);
  if (v === null) return { level: "empty", label: "" };
  if (v >= 39.0 || v < 35.5) return { level: "danger", label: v >= 39.0 ? "Sốt cao" : "Hạ thân nhiệt" };
  if (v >= 37.5) return { level: "warn", label: "Sốt nhẹ/vừa" };
  if (v < 36.1) return { level: "warn", label: "Hơi thấp" };
  return { level: "normal", label: "Bình thường" };
}

export function evaluateBloodPressure(sysStr: string, diaStr: string): VitalStatus {
  const sys = parseNum(sysStr);
  const dia = parseNum(diaStr);
  if (sys === null && dia === null) return { level: "empty", label: "" };
  if ((sys !== null && sys >= 180) || (dia !== null && dia >= 110)) {
    return { level: "danger", label: "Tăng rất cao" };
  }
  if ((sys !== null && sys < 90) || (dia !== null && dia < 60)) {
    return { level: "danger", label: "Huyết áp thấp" };
  }
  if ((sys !== null && sys >= 140) || (dia !== null && dia >= 90)) {
    return { level: "warn", label: "Tăng HA" };
  }
  if (sys !== null && sys >= 130) {
    return { level: "warn", label: "Hơi cao" };
  }
  return { level: "normal", label: "Bình thường" };
}

export function evaluateRespiratoryRate(value: string, ageStr: string): VitalStatus {
  const v = parseNum(value);
  if (v === null) return { level: "empty", label: "" };
  const age = parseNum(ageStr) ?? 30;
  const isChild = age < 12;

  if (isChild) {
    if (v >= 40 || v < 18) return { level: "danger", label: v >= 40 ? "Thở rất nhanh" : "Thở chậm" };
    if (v > 30) return { level: "warn", label: "Thở nhanh" };
    return { level: "normal", label: "Ổn định" };
  }

  if (v >= 28 || v < 10) return { level: "danger", label: v >= 28 ? "Rất nhanh" : "Rất chậm" };
  if (v > 20) return { level: "warn", label: "Thở nhanh" };
  if (v < 12) return { level: "warn", label: "Thở chậm" };
  return { level: "normal", label: "Bình thường" };
}

export function evaluateSpo2(value: string): VitalStatus {
  const v = parseNum(value);
  if (v === null) return { level: "empty", label: "" };
  if (v < 90) return { level: "danger", label: "Giảm nặng" };
  if (v < 95) return { level: "warn", label: "Giảm nhẹ" };
  return { level: "normal", label: "Bình thường" };
}

export function evaluatePain(value: string): VitalStatus {
  const v = parseNum(value);
  if (v === null) return { level: "empty", label: "" };
  if (v >= 7) return { level: "danger", label: "Đau nặng" };
  if (v >= 4) return { level: "warn", label: "Đau vừa" };
  if (v >= 1) return { level: "normal", label: "Đau nhẹ" };
  return { level: "normal", label: "Không đau" };
}

export function vitalLevelColorClass(level: VitalLevel): string {
  switch (level) {
    case "danger":
      return "text-[#B91C1C]";
    case "warn":
      return "text-[#B45309]";
    case "normal":
      return "text-[#0D7A52]";
    default:
      return "text-[#64748B]";
  }
}

export function hasAnyVitalAlert(vitals: PatientVitals, age: string): boolean {
  const checks = [
    evaluatePulse(vitals.pulse, age),
    evaluateTemperature(vitals.temperature),
    evaluateBloodPressure(vitals.bloodPressureSys, vitals.bloodPressureDia),
    evaluateRespiratoryRate(vitals.respiratoryRate, age),
    evaluateSpo2(vitals.spo2),
  ];
  return checks.some((c) => c.level === "warn" || c.level === "danger");
}
