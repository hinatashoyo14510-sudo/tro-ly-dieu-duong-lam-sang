import { useState } from "react";
import {
  Printer,
  Copy,
  Check,
  AlertCircle,
  BookOpen,
  RotateCcw,
  ArrowRight,
  Stethoscope,
} from "lucide-react";
import type {
  CarePlanResult,
  NursingDiagnosis,
  PatientInput,
  SampleCase,
} from "../types/nursing";
import { DisclaimerBanner } from "./DisclaimerBanner";
import {
  evaluateBloodPressure,
  evaluatePain,
  evaluatePulse,
  evaluateRespiratoryRate,
  evaluateSpo2,
  evaluateTemperature,
  vitalLevelColorClass,
} from "../utils/vitalsEvaluator";

type ViewMode = "all" | "1" | "2" | "3" | "matrix";

interface CarePlanViewProps {
  patient: PatientInput;
  carePlan: CarePlanResult | null;
  checkedInterventions: Record<string, boolean>;
  onToggleIntervention: (key: string) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  sampleCases: SampleCase[];
  onLoadSample: (sample: SampleCase) => void;
  savedTimestamp?: string;
}

const HERO_IMAGE_PATH = "/src/assets/images/nursing_study_hero_1798302794634.jpg";

function formatVitalSummary(patient: PatientInput) {
  const { vitals, age } = patient;
  const rows = [
    {
      label: "Mạch",
      value: vitals.pulse ? `${vitals.pulse} l/ph` : "—",
      status: evaluatePulse(vitals.pulse, age),
    },
    {
      label: "Nhiệt độ",
      value: vitals.temperature ? `${vitals.temperature} °C` : "—",
      status: evaluateTemperature(vitals.temperature),
    },
    {
      label: "Huyết áp",
      value:
        vitals.bloodPressureSys || vitals.bloodPressureDia
          ? `${vitals.bloodPressureSys || "?"}/${vitals.bloodPressureDia || "?"} mmHg`
          : "—",
      status: evaluateBloodPressure(vitals.bloodPressureSys, vitals.bloodPressureDia),
    },
    {
      label: "Nhịp thở",
      value: vitals.respiratoryRate ? `${vitals.respiratoryRate} l/ph` : "—",
      status: evaluateRespiratoryRate(vitals.respiratoryRate, age),
    },
    {
      label: "SpO₂",
      value: vitals.spo2 ? `${vitals.spo2}%` : "—",
      status: evaluateSpo2(vitals.spo2),
    },
    {
      label: "Đau VAS",
      value: vitals.painScore ? `${vitals.painScore}/10` : "—",
      status: evaluatePain(vitals.painScore),
    },
  ];
  return rows;
}

function buildCopyText(patient: PatientInput, carePlan: CarePlanResult): string {
  const lines: string[] = [];
  lines.push(`KẾ HOẠCH CHĂM SÓC ĐIỀU DƯỠNG — ${carePlan.caseTitle}`);
  lines.push(`Người bệnh: ${patient.age} tuổi · ${patient.gender} · ${patient.medicalDiagnosis}`);
  lines.push("");
  lines.push(`Nhận định ưu tiên lâm sàng: ${carePlan.clinicalReasoning}`);
  lines.push("");

  for (const dx of carePlan.diagnoses) {
    lines.push(
      `ƯU TIÊN ${dx.priority} [NANDA ${dx.nandaCode} - ${dx.nandaDomain}]: ${dx.fullStatement}`
    );
    lines.push(`- Mục tiêu ngắn hạn (${dx.shortTermGoal.timeframe}): ${dx.shortTermGoal.statement}`);
    lines.push(`- Mục tiêu dài hạn (${dx.longTermGoal.timeframe}): ${dx.longTermGoal.statement}`);
    lines.push(`- Theo dõi:`);
    for (const m of dx.interventions.monitoring) {
      lines.push(`  • ${m.action} (${m.frequency})`);
    }
    lines.push(`- Thực hiện y lệnh & chăm sóc:`);
    for (const o of dx.interventions.orders) {
      lines.push(`  • ${o.action} (${o.note})`);
    }
    lines.push(`- Giáo dục sức khỏe:`);
    for (const e of dx.interventions.education) {
      lines.push(`  • ${e.action} (${e.target})`);
    }
    lines.push("");
  }

  if (carePlan.redFlags?.length) {
    lines.push("Dấu hiệu cảnh báo cần báo bác sĩ ngay:");
    for (const flag of carePlan.redFlags) {
      lines.push(`- ${flag}`);
    }
    lines.push("");
  }

  lines.push(carePlan.disclaimer);
  return lines.join("\n");
}

function DiagnosisSection({
  dx,
  checkedInterventions,
  onToggleIntervention,
}: {
  dx: NursingDiagnosis;
  checkedInterventions: Record<string, boolean>;
  onToggleIntervention: (key: string) => void;
}) {
  const totalItems =
    dx.interventions.monitoring.length +
    dx.interventions.orders.length +
    dx.interventions.education.length;

  let doneCount = 0;
  dx.interventions.monitoring.forEach((_, i) => {
    if (checkedInterventions[`d${dx.priority}-m${i}`]) doneCount += 1;
  });
  dx.interventions.orders.forEach((_, i) => {
    if (checkedInterventions[`d${dx.priority}-o${i}`]) doneCount += 1;
  });
  dx.interventions.education.forEach((_, i) => {
    if (checkedInterventions[`d${dx.priority}-e${i}`]) doneCount += 1;
  });

  return (
    <article className="print-break-avoid border-t border-[#E2E8F0] pt-8 first:border-t-0 first:pt-0">
      {/* Quiet unboxed kicker metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#64748B]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-[#0F6E6E]">Ưu tiên {dx.priority}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">NANDA {dx.nandaCode}</span>
          <span aria-hidden="true">·</span>
          <span>{dx.nandaDomain}</span>
          <span aria-hidden="true">·</span>
          <span>{dx.diagnosisType}</span>
        </div>
        <span className="print-hide font-mono tabular-nums text-[12px] text-[#64748B]">
          Thực hành: {doneCount}/{totalItems}
        </span>
      </div>

      {/* Main NANDA title & PES breakdown */}
      <h3 className="mt-2 text-[20px] font-semibold tracking-tight text-[#0F172A] leading-snug">
        {dx.title}
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-[#1E293B]">{dx.fullStatement}</p>

      <dl className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 rounded-lg bg-[#F8FAFC] p-4 text-[13px] leading-relaxed">
        <div>
          <dt className="font-semibold text-[#475569]">Liên quan đến / Yếu tố nguy cơ (R/T)</dt>
          <dd className="mt-1 text-[#0F172A]">{dx.relatedTo}</dd>
        </div>
        <div>
          <dt className="font-semibold text-[#475569]">Biểu hiện qua (AEB)</dt>
          <dd className="mt-1 text-[#0F172A]">{dx.evidencedBy}</dd>
        </div>
      </dl>

      <p className="mt-3 text-[13px] leading-relaxed text-[#475569]">
        <span className="font-semibold text-[#1E293B]">Cơ sở ưu tiên: </span>
        {dx.rationale}
      </p>

      {/* Short-term & long-term SMART goals */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[#E2E8F0] pt-5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="text-[14px] font-semibold text-[#0F172A]">Mục tiêu ngắn hạn</h4>
            <span className="text-[12px] text-[#0F6E6E] font-medium shrink-0">
              {dx.shortTermGoal.timeframe}
            </span>
          </div>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[#1E293B]">
            {dx.shortTermGoal.statement}
          </p>
          <ul className="mt-2.5 space-y-1 text-[13px] leading-relaxed text-[#475569]">
            {dx.shortTermGoal.criteria.map((criterion, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F6E6E]" aria-hidden="true" />
                <span>{criterion}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:border-l md:border-[#E2E8F0] md:pl-6">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="text-[14px] font-semibold text-[#0F172A]">Mục tiêu dài hạn</h4>
            <span className="text-[12px] text-[#475569] font-medium shrink-0">
              {dx.longTermGoal.timeframe}
            </span>
          </div>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[#1E293B]">
            {dx.longTermGoal.statement}
          </p>
          <ul className="mt-2.5 space-y-1 text-[13px] leading-relaxed text-[#475569]">
            {dx.longTermGoal.criteria.map((criterion, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#64748B]" aria-hidden="true" />
                <span>{criterion}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interventions in 3 clinical categories */}
      <div className="mt-6 border-t border-[#E2E8F0] pt-5 space-y-6">
        <InterventionGroup
          title="1. Theo dõi và đánh giá"
          items={dx.interventions.monitoring.map((item, idx) => ({
            key: `d${dx.priority}-m${idx}`,
            action: item.action,
            meta: item.frequency,
            rationale: item.rationale,
          }))}
          checkedInterventions={checkedInterventions}
          onToggleIntervention={onToggleIntervention}
        />

        <InterventionGroup
          title="2. Thực hiện y lệnh và chăm sóc điều dưỡng"
          items={dx.interventions.orders.map((item, idx) => ({
            key: `d${dx.priority}-o${idx}`,
            action: item.action,
            meta: item.note,
            rationale: item.rationale,
          }))}
          checkedInterventions={checkedInterventions}
          onToggleIntervention={onToggleIntervention}
        />

        <InterventionGroup
          title="3. Giáo dục sức khỏe và tư vấn"
          items={dx.interventions.education.map((item, idx) => ({
            key: `d${dx.priority}-e${idx}`,
            action: item.action,
            meta: item.target,
            rationale: item.rationale,
          }))}
          checkedInterventions={checkedInterventions}
          onToggleIntervention={onToggleIntervention}
        />
      </div>
    </article>
  );
}

function InterventionGroup({
  title,
  items,
  checkedInterventions,
  onToggleIntervention,
}: {
  title: string;
  items: Array<{ key: string; action: string; meta: string; rationale: string }>;
  checkedInterventions: Record<string, boolean>;
  onToggleIntervention: (key: string) => void;
}) {
  return (
    <div>
      <h4 className="text-[13px] font-semibold text-[#0F172A] mb-2.5">{title}</h4>
      <ul className="divide-y divide-[#F1F5F9]">
        {items.map((item) => {
          const isChecked = Boolean(checkedInterventions[item.key]);
          return (
            <li key={item.key} className="py-2.5 first:pt-0 last:pb-0">
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleIntervention(item.key)}
                  className="print-hide mt-1 h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#0F6E6E] cursor-pointer"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span
                      className={`text-[14px] leading-relaxed transition-colors ${
                        isChecked
                          ? "line-through text-[#64748B]"
                          : "text-[#0F172A] group-hover:text-[#0F6E6E]"
                      }`}
                    >
                      {item.action}
                    </span>
                    {item.meta && (
                      <span className="text-[12px] text-[#0F6E6E] font-medium">
                        ({item.meta})
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#64748B]">
                    Lý do: {item.rationale}
                  </p>
                </div>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function CarePlanView({
  patient,
  carePlan,
  checkedInterventions,
  onToggleIntervention,
  isLoading,
  error,
  onRetry,
  sampleCases,
  onLoadSample,
  savedTimestamp,
}: CarePlanViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handleCopy = async () => {
    if (!carePlan) return;
    try {
      await navigator.clipboard.writeText(buildCopyText(patient, carePlan));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    setViewMode("all");
    window.setTimeout(() => window.print(), 80);
  };

  // Loading state matching care plan geometry
  if (isLoading) {
    return (
      <section
        aria-live="polite"
        className="rounded-xl border border-[#E2E8F0] bg-white p-6 md:p-8"
      >
        <div className="flex items-center gap-3 pb-6 border-b border-[#E2E8F0]">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#ECF6F6] text-[#0F6E6E]">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-[17px] font-semibold text-[#0F172A]">
              Giảng viên lâm sàng AI đang xây dựng kế hoạch chăm sóc
            </h2>
            <p className="text-[13px] text-[#64748B]">
              Đang đối chiếu dấu hiệu sinh tồn, ưu tiên theo ABC/Maslow và chuẩn hóa chẩn đoán NANDA...
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-6 animate-pulse">
          <div className="h-16 w-full rounded-lg bg-[#F1F5F9]" />
          <div className="space-y-3">
            <div className="h-4 w-48 rounded bg-[#E2E8F0]" />
            <div className="h-6 w-3/4 rounded bg-[#E2E8F0]" />
            <div className="h-20 w-full rounded-lg bg-[#F1F5F9]" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-28 rounded-lg bg-[#F1F5F9]" />
            <div className="h-28 rounded-lg bg-[#F1F5F9]" />
          </div>
          <div className="space-y-2.5">
            <div className="h-4 w-1/3 rounded bg-[#E2E8F0]" />
            <div className="h-10 w-full rounded bg-[#F1F5F9]" />
            <div className="h-10 w-full rounded bg-[#F1F5F9]" />
          </div>
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 md:p-8 space-y-6">
        <div
          role="alert"
          className="rounded-lg border border-[#F5C2C2] bg-[#FEF2F2] p-5 text-[#7F1D1D]"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-[#B91C1C] mt-0.5" aria-hidden="true" />
            <div className="flex-1">
              <h2 className="text-[15px] font-semibold">Không thể tạo kế hoạch chăm sóc</h2>
              <p className="mt-1 text-[14px] leading-relaxed">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#991B1B] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#7F1D1D]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Thử lại</span>
              </button>
            </div>
          </div>
        </div>
        <DisclaimerBanner />
      </section>
    );
  }

  // Empty state with editorial visual & quick starter cases
  if (!carePlan) {
    return (
      <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
        <div className="relative h-52 md:h-60 w-full bg-[#DCE9E9] overflow-hidden">
          {!imgFailed ? (
            <img
              src={HERO_IMAGE_PATH}
              alt="Bàn trực điều dưỡng sáng sủa với ống nghe, kẹp hồ sơ và sách y khoa"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#DCE9E9] to-[#F1F5F9]">
              <Stethoscope className="h-12 w-12 text-[#0F6E6E]/40" aria-hidden="true" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/75 via-[#0F172A]/30 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
            <h1
              className="text-[24px] md:text-[28px] font-semibold tracking-tight leading-tight max-w-2xl"
              style={{ textWrap: "balance" }}
            >
              Trợ lý Lập kế hoạch Chăm sóc Điều dưỡng
            </h1>
            <p className="mt-1.5 text-[14px] text-white/90 max-w-xl leading-relaxed">
              Phân tích ca bệnh theo quy trình ADPIE: đề xuất 3 chẩn đoán ưu tiên NANDA, mục tiêu SMART và can thiệp điều dưỡng cụ thể.
            </p>
          </div>
        </div>

        <div className="p-6 md:p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-8 border-b border-[#E2E8F0]">
            <div>
              <p className="font-mono text-[12px] font-medium text-[#0F6E6E]">01</p>
              <h2 className="mt-1 text-[14px] font-semibold text-[#0F172A]">
                3 chẩn đoán ưu tiên NANDA
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[#64748B]">
                Sắp xếp theo ABC và Maslow, trình bày rõ cấu trúc PES kèm lý luận lâm sàng.
              </p>
            </div>
            <div>
              <p className="font-mono text-[12px] font-medium text-[#0F6E6E]">02</p>
              <h2 className="mt-1 text-[14px] font-semibold text-[#0F172A]">
                Mục tiêu ngắn và dài hạn
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[#64748B]">
                Thiết lập mốc thời gian và tiêu chí lượng giá cụ thể, đo lường được tại buồng bệnh.
              </p>
            </div>
            <div>
              <p className="font-mono text-[12px] font-medium text-[#0F6E6E]">03</p>
              <h2 className="mt-1 text-[14px] font-semibold text-[#0F172A]">
                Can thiệp theo 3 nhóm
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[#64748B]">
                Gồm theo dõi, thực hiện y lệnh/chăm sóc và giáo dục sức khỏe kèm ô đánh dấu thực hành.
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-[15px] font-semibold text-[#0F172A]">
                Bắt đầu nhanh với ca bệnh thực tập
              </h2>
              <span className="text-[12px] text-[#64748B]">Chọn để nạp vào biểu mẫu</span>
            </div>
            <div className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
              {sampleCases.slice(0, 4).map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onLoadSample(sample)}
                  className="w-full py-3.5 text-left transition-colors hover:bg-[#F8FAFC] px-2 -mx-2 rounded-md flex items-center justify-between gap-4 group"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#64748B]">
                      <span className="font-medium text-[#0F6E6E]">{sample.specialty}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {sample.patient.age} tuổi, {sample.patient.gender}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{sample.difficulty}</span>
                    </div>
                    <p className="mt-0.5 text-[14px] font-semibold text-[#0F172A] group-hover:text-[#0F6E6E] transition-colors">
                      {sample.title}
                    </p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0F6E6E]"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>

          <DisclaimerBanner compact />
        </div>
      </section>
    );
  }

  const vitalRows = formatVitalSummary(patient);
  const filteredDiagnoses =
    viewMode === "all" || viewMode === "matrix"
      ? carePlan.diagnoses
      : carePlan.diagnoses.filter((d) => String(d.priority) === viewMode);

  return (
    <section className="print-full rounded-xl border border-[#E2E8F0] bg-white p-6 md:p-8 space-y-8">
      {/* Header & actions */}
      <header className="border-b border-[#E2E8F0] pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#64748B]">
              <span className="font-medium text-[#0F6E6E]">Kế hoạch chăm sóc điều dưỡng</span>
              <span aria-hidden="true">·</span>
              <span>
                {patient.age} tuổi, {patient.gender}
              </span>
              {savedTimestamp && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{savedTimestamp}</span>
                </>
              )}
            </div>
            <h1 className="mt-1.5 text-[24px] font-semibold tracking-tight text-[#0F172A] leading-snug">
              {carePlan.caseTitle}
            </h1>
            <p className="mt-1 text-[14px] text-[#475569]">{patient.medicalDiagnosis}</p>
          </div>

          <div className="print-hide flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium text-[#1E293B] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0D7A52]" aria-hidden="true" />
                  <span>Đã sao chép</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sao chép</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F6E6E] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0B5555] whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>In kế hoạch</span>
            </button>
          </div>
        </div>

        {/* Vital signs compact strip */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-3 gap-x-4 rounded-lg bg-[#F8FAFC] px-4 py-3">
          {vitalRows.map((row) => (
            <div key={row.label}>
              <p className="text-[11px] font-medium text-[#64748B]">{row.label}</p>
              <p className="mt-0.5 font-mono tabular-nums text-[14px] font-semibold text-[#0F172A]">
                {row.value}
              </p>
              {row.status.label && (
                <p className={`text-[11px] font-medium ${vitalLevelColorClass(row.status.level)}`}>
                  {row.status.label}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Instructor clinical reasoning */}
        <div className="mt-5">
          <h2 className="text-[13px] font-semibold text-[#0F172A]">
            Nhận định ưu tiên lâm sàng (ABC / Maslow)
          </h2>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[#334155]">
            {carePlan.clinicalReasoning}
          </p>
        </div>
      </header>

      {/* Interactive view mode switcher */}
      <div className="print-hide flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F5F9] p-1 w-fit max-w-full overflow-x-auto">
        {[
          { id: "all", label: "Tất cả (3)" },
          { id: "1", label: "Ưu tiên 1" },
          { id: "2", label: "Ưu tiên 2" },
          { id: "3", label: "Ưu tiên 3" },
          { id: "matrix", label: "Bảng tổng hợp" },
        ].map((tab) => {
          const active = viewMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id as ViewMode)}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? "bg-white text-[#0F6E6E] shadow-xs"
                  : "text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Content: Detailed view or summary matrix */}
      {viewMode === "matrix" ? (
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[780px] border-collapse text-left text-[13px] leading-relaxed">
            <thead>
              <tr className="border-b border-[#CBD5E1] text-[#0F172A]">
                <th className="py-3 pr-4 font-semibold w-[22%]">Chẩn đoán điều dưỡng (NANDA)</th>
                <th className="py-3 px-4 font-semibold w-[22%]">Mục tiêu chăm sóc</th>
                <th className="py-3 px-4 font-semibold w-[18%]">Theo dõi</th>
                <th className="py-3 px-4 font-semibold w-[20%]">Thực hiện y lệnh / Chăm sóc</th>
                <th className="py-3 pl-4 font-semibold w-[18%]">Giáo dục sức khỏe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {carePlan.diagnoses.map((dx) => (
                <tr key={dx.priority} className="align-top">
                  <td className="py-4 pr-4">
                    <p className="text-[11px] font-semibold text-[#0F6E6E]">
                      Ưu tiên {dx.priority} · <span className="font-mono">{dx.nandaCode}</span>
                    </p>
                    <p className="mt-1 font-semibold text-[#0F172A]">{dx.title}</p>
                    <p className="mt-1 text-[12px] text-[#475569]">{dx.fullStatement}</p>
                  </td>
                  <td className="py-4 px-4 space-y-2.5">
                    <div>
                      <p className="text-[11px] font-semibold text-[#0F172A]">
                        Ngắn hạn ({dx.shortTermGoal.timeframe})
                      </p>
                      <p className="text-[#334155]">{dx.shortTermGoal.statement}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[#0F172A]">
                        Dài hạn ({dx.longTermGoal.timeframe})
                      </p>
                      <p className="text-[#334155]">{dx.longTermGoal.statement}</p>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <ul className="space-y-2 text-[#334155]">
                      {dx.interventions.monitoring.map((m, i) => (
                        <li key={i}>
                          • {m.action}{" "}
                          <span className="text-[#64748B]">({m.frequency})</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="py-4 px-4">
                    <ul className="space-y-2 text-[#334155]">
                      {dx.interventions.orders.map((o, i) => (
                        <li key={i}>• {o.action}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="py-4 pl-4">
                    <ul className="space-y-2 text-[#334155]">
                      {dx.interventions.education.map((e, i) => (
                        <li key={i}>• {e.action}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredDiagnoses.map((dx) => (
            <DiagnosisSection
              key={`${dx.priority}-${dx.nandaCode}`}
              dx={dx}
              checkedInterventions={checkedInterventions}
              onToggleIntervention={onToggleIntervention}
            />
          ))}
        </div>
      )}

      {/* Red flags & Instructor teaching notes */}
      {(carePlan.redFlags?.length > 0 || carePlan.instructorNotes?.length > 0) && (
        <div className="print-break-avoid grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[#E2E8F0] pt-6">
          {carePlan.redFlags?.length > 0 && (
            <div className="rounded-lg border border-[#F5C2C2] bg-[#FEF2F2]/70 p-4">
              <h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#991B1B]">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Dấu hiệu cảnh báo cần báo bác sĩ ngay</span>
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-[13px] leading-relaxed text-[#7F1D1D]">
                {carePlan.redFlags.map((flag, idx) => (
                  <li key={idx}>• {flag}</li>
                ))}
              </ul>
            </div>
          )}

          {carePlan.instructorNotes?.length > 0 && (
            <div className="rounded-lg border border-[#BFE0E0] bg-[#ECF6F6]/60 p-4">
              <h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#0B4A4A]">
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Ghi chú từ giảng viên lâm sàng</span>
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-[13px] leading-relaxed text-[#134E4A]">
                {carePlan.instructorNotes.map((note, idx) => (
                  <li key={idx}>• {note}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Mandatory medical disclaimer at the very end of the result */}
      <DisclaimerBanner text={carePlan.disclaimer} />
    </section>
  );
}
