import type { FormEvent } from "react";
import { RotateCcw, Loader2, ClipboardList } from "lucide-react";
import type { PatientInput, SampleCase } from "../types/nursing";
import {
  evaluateBloodPressure,
  evaluatePain,
  evaluatePulse,
  evaluateRespiratoryRate,
  evaluateSpo2,
  evaluateTemperature,
  vitalLevelColorClass,
} from "../utils/vitalsEvaluator";

interface PatientIntakeFormProps {
  patient: PatientInput;
  onChange: (next: PatientInput) => void;
  onSubmit: () => void;
  onReset: () => void;
  onLoadSample: (sample: SampleCase) => void;
  sampleCases: SampleCase[];
  isLoading: boolean;
  validationError: string | null;
}

const GENDERS: Array<PatientInput["gender"]> = ["Nam", "Nữ", "Khác"];

export function PatientIntakeForm({
  patient,
  onChange,
  onSubmit,
  onReset,
  onLoadSample,
  sampleCases,
  isLoading,
  validationError,
}: PatientIntakeFormProps) {
  const pulseStatus = evaluatePulse(patient.vitals.pulse, patient.age);
  const tempStatus = evaluateTemperature(patient.vitals.temperature);
  const bpStatus = evaluateBloodPressure(
    patient.vitals.bloodPressureSys,
    patient.vitals.bloodPressureDia
  );
  const rrStatus = evaluateRespiratoryRate(patient.vitals.respiratoryRate, patient.age);
  const spo2Status = evaluateSpo2(patient.vitals.spo2);
  const painStatus = evaluatePain(patient.vitals.painScore);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const updateVital = (field: keyof PatientInput["vitals"], value: string) => {
    onChange({
      ...patient,
      vitals: {
        ...patient.vitals,
        [field]: value,
      },
    });
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="print-hide rounded-xl border border-[#E2E8F0] bg-white p-6"
      noValidate
    >
      <div className="flex items-start justify-between gap-3 pb-5 border-b border-[#E2E8F0]">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight text-[#0F172A]">
            Hồ sơ đánh giá người bệnh
          </h2>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Nhập dữ liệu lâm sàng để nhận 3 chẩn đoán ưu tiên NANDA.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={isLoading}
          title="Xóa biểu mẫu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:opacity-50"
          aria-label="Xóa thông tin biểu mẫu"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Quick sample selector */}
      <div className="py-4 border-b border-[#E2E8F0]">
        <label
          htmlFor="quick-case-select"
          className="block text-[12px] font-medium text-[#475569] mb-2"
        >
          Nạp nhanh ca bệnh mẫu
        </label>
        <select
          id="quick-case-select"
          defaultValue=""
          onChange={(e) => {
            const selected = sampleCases.find((c) => c.id === e.target.value);
            if (selected) {
              onLoadSample(selected);
              e.target.value = "";
            }
          }}
          disabled={isLoading}
          className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-[13px] text-[#0F172A] transition-colors hover:border-[#94A3B8] focus:border-[#0F6E6E] focus:bg-white focus:outline-none disabled:opacity-50"
        >
          <option value="">Chọn tình huống lâm sàng thực tập...</option>
          {sampleCases.map((sample) => (
            <option key={sample.id} value={sample.id}>
              {sample.specialty} — {sample.title} ({sample.patient.age} tuổi)
            </option>
          ))}
        </select>
      </div>

      {/* Core demographics */}
      <div className="space-y-4 py-5 border-b border-[#E2E8F0]">
        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-5">
            <label
              htmlFor="patient-age"
              className="block text-[13px] font-medium text-[#1E293B] mb-1.5"
            >
              Tuổi <span className="text-[#B91C1C]">*</span>
            </label>
            <div className="relative">
              <input
                id="patient-age"
                type="number"
                min={0}
                max={130}
                inputMode="numeric"
                placeholder="VD: 68"
                value={patient.age}
                onChange={(e) => onChange({ ...patient, age: e.target.value })}
                disabled={isLoading}
                className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white pl-3 pr-11 text-[14px] font-mono tabular-nums text-[#0F172A] placeholder:font-sans placeholder:text-[#94A3B8] transition-colors focus:border-[#0F6E6E] focus:outline-none disabled:bg-[#F8FAFC]"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-[#64748B]">
                tuổi
              </span>
            </div>
          </div>

          <div className="col-span-7">
            <span className="block text-[13px] font-medium text-[#1E293B] mb-1.5">
              Giới tính <span className="text-[#B91C1C]">*</span>
            </span>
            <div
              role="group"
              aria-label="Chọn giới tính"
              className="grid grid-cols-3 gap-1 rounded-lg bg-[#F1F5F9] p-1 h-10"
            >
              {GENDERS.map((gender) => {
                const active = patient.gender === gender;
                return (
                  <button
                    key={gender}
                    type="button"
                    onClick={() => onChange({ ...patient, gender })}
                    disabled={isLoading}
                    aria-pressed={active}
                    className={`rounded-md text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-white text-[#0F6E6E] shadow-xs"
                        : "text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    {gender}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="medical-diagnosis"
            className="block text-[13px] font-medium text-[#1E293B] mb-1.5"
          >
            Chẩn đoán y khoa <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="medical-diagnosis"
            type="text"
            placeholder="VD: Viêm phổi cộng đồng mức độ trung bình"
            value={patient.medicalDiagnosis}
            onChange={(e) => onChange({ ...patient, medicalDiagnosis: e.target.value })}
            disabled={isLoading}
            className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F6E6E] focus:outline-none disabled:bg-[#F8FAFC]"
          />
        </div>
      </div>

      {/* Vital signs */}
      <div className="py-5 border-b border-[#E2E8F0]">
        <div className="flex items-baseline justify-between mb-3">
          <h3 className="text-[13px] font-semibold text-[#1E293B]">Dấu hiệu sinh tồn</h3>
          <span className="text-[12px] text-[#64748B]">Tự động nhận định</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Pulse */}
          <div>
            <div className="flex items-baseline justify-between mb-1">
              <label htmlFor="vital-pulse" className="text-[12px] font-medium text-[#475569]">
                Mạch (l/ph)
              </label>
              {pulseStatus.label && (
                <span className={`text-[11px] font-medium ${vitalLevelColorClass(pulseStatus.level)}`}>
                  {pulseStatus.label}
                </span>
              )}
            </div>
            <input
              id="vital-pulse"
              type="text"
              inputMode="decimal"
              placeholder="80"
              value={patient.vitals.pulse}
              onChange={(e) => updateVital("pulse", e.target.value)}
              disabled={isLoading}
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[14px] font-mono tabular-nums text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F6E6E] focus:outline-none disabled:bg-[#F8FAFC]"
            />
          </div>

          {/* Temperature */}
          <div>
            <div className="flex items-baseline justify-between mb-1">
              <label htmlFor="vital-temp" className="text-[12px] font-medium text-[#475569]">
                Nhiệt độ (°C)
              </label>
              {tempStatus.label && (
                <span className={`text-[11px] font-medium ${vitalLevelColorClass(tempStatus.level)}`}>
                  {tempStatus.label}
                </span>
              )}
            </div>
            <input
              id="vital-temp"
              type="text"
              inputMode="decimal"
              placeholder="37.0"
              value={patient.vitals.temperature}
              onChange={(e) => updateVital("temperature", e.target.value)}
              disabled={isLoading}
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[14px] font-mono tabular-nums text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F6E6E] focus:outline-none disabled:bg-[#F8FAFC]"
            />
          </div>

          {/* Blood pressure */}
          <div className="col-span-2">
            <div className="flex items-baseline justify-between mb-1">
              <label htmlFor="vital-bp-sys" className="text-[12px] font-medium text-[#475569]">
                Huyết áp (mmHg)
              </label>
              {bpStatus.label && (
                <span className={`text-[11px] font-medium ${vitalLevelColorClass(bpStatus.level)}`}>
                  {bpStatus.label}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                id="vital-bp-sys"
                type="text"
                inputMode="decimal"
                placeholder="Tâm thu (120)"
                aria-label="Huyết áp tâm thu"
                value={patient.vitals.bloodPressureSys}
                onChange={(e) => updateVital("bloodPressureSys", e.target.value)}
                disabled={isLoading}
                className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[14px] font-mono tabular-nums text-[#0F172A] placeholder:font-sans placeholder:text-[13px] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F6E6E] focus:outline-none disabled:bg-[#F8FAFC]"
              />
              <span className="text-[#94A3B8] font-mono text-sm" aria-hidden="true">
                /
              </span>
              <input
                id="vital-bp-dia"
                type="text"
                inputMode="decimal"
                placeholder="Tâm trương (80)"
                aria-label="Huyết áp tâm trương"
                value={patient.vitals.bloodPressureDia}
                onChange={(e) => updateVital("bloodPressureDia", e.target.value)}
                disabled={isLoading}
                className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[14px] font-mono tabular-nums text-[#0F172A] placeholder:font-sans placeholder:text-[13px] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F6E6E] focus:outline-none disabled:bg-[#F8FAFC]"
              />
            </div>
          </div>

          {/* Respiratory rate */}
          <div>
            <div className="flex items-baseline justify-between mb-1">
              <label htmlFor="vital-rr" className="text-[12px] font-medium text-[#475569]">
                Nhịp thở (l/ph)
              </label>
              {rrStatus.label && (
                <span className={`text-[11px] font-medium ${vitalLevelColorClass(rrStatus.level)}`}>
                  {rrStatus.label}
                </span>
              )}
            </div>
            <input
              id="vital-rr"
              type="text"
              inputMode="decimal"
              placeholder="18"
              value={patient.vitals.respiratoryRate}
              onChange={(e) => updateVital("respiratoryRate", e.target.value)}
              disabled={isLoading}
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[14px] font-mono tabular-nums text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F6E6E] focus:outline-none disabled:bg-[#F8FAFC]"
            />
          </div>

          {/* SpO2 */}
          <div>
            <div className="flex items-baseline justify-between mb-1">
              <label htmlFor="vital-spo2" className="text-[12px] font-medium text-[#475569]">
                SpO₂ (%)
              </label>
              {spo2Status.label && (
                <span className={`text-[11px] font-medium ${vitalLevelColorClass(spo2Status.level)}`}>
                  {spo2Status.label}
                </span>
              )}
            </div>
            <input
              id="vital-spo2"
              type="text"
              inputMode="decimal"
              placeholder="98"
              value={patient.vitals.spo2}
              onChange={(e) => updateVital("spo2", e.target.value)}
              disabled={isLoading}
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[14px] font-mono tabular-nums text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F6E6E] focus:outline-none disabled:bg-[#F8FAFC]"
            />
          </div>

          {/* Pain score */}
          <div className="col-span-2">
            <div className="flex items-baseline justify-between mb-1">
              <label htmlFor="vital-pain" className="text-[12px] font-medium text-[#475569]">
                Điểm đau VAS (0–10, tùy chọn)
              </label>
              {painStatus.label && (
                <span className={`text-[11px] font-medium ${vitalLevelColorClass(painStatus.level)}`}>
                  {painStatus.label}
                </span>
              )}
            </div>
            <input
              id="vital-pain"
              type="number"
              min={0}
              max={10}
              inputMode="numeric"
              placeholder="0 (không đau) đến 10 (đau dữ dội)"
              value={patient.vitals.painScore}
              onChange={(e) => updateVital("painScore", e.target.value)}
              disabled={isLoading}
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[14px] font-mono tabular-nums text-[#0F172A] placeholder:font-sans placeholder:text-[13px] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F6E6E] focus:outline-none disabled:bg-[#F8FAFC]"
            />
          </div>
        </div>
      </div>

      {/* Symptoms & History */}
      <div className="space-y-4 py-5">
        <div>
          <label
            htmlFor="patient-symptoms"
            className="block text-[13px] font-medium text-[#1E293B] mb-1.5"
          >
            Triệu chứng hiện tại <span className="text-[#B91C1C]">*</span>
          </label>
          <textarea
            id="patient-symptoms"
            rows={4}
            placeholder="Mô tả tri giác, dấu hiệu cơ năng & thực thể, màu sắc đờm/dịch, vị trí đau, phù, khó thở, tình trạng ăn uống, ngủ nghỉ..."
            value={patient.symptoms}
            onChange={(e) => onChange({ ...patient, symptoms: e.target.value })}
            disabled={isLoading}
            className="w-full resize-y rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-[14px] leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F6E6E] focus:outline-none disabled:bg-[#F8FAFC]"
          />
        </div>

        <div>
          <label
            htmlFor="patient-history"
            className="block text-[13px] font-medium text-[#1E293B] mb-1.5"
          >
            Tiền sử, dị ứng & cận lâm sàng (tùy chọn)
          </label>
          <textarea
            id="patient-history"
            rows={2}
            placeholder="VD: Tăng huyết áp, đái tháo đường, dị ứng Penicillin, bạch cầu tăng..."
            value={patient.additionalHistory}
            onChange={(e) => onChange({ ...patient, additionalHistory: e.target.value })}
            disabled={isLoading}
            className="w-full resize-y rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[14px] leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#0F6E6E] focus:outline-none disabled:bg-[#F8FAFC]"
          />
        </div>
      </div>

      {validationError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-[#F5C2C2] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#991B1B]"
        >
          {validationError}
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F6E6E] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#0B5555] disabled:cursor-not-allowed disabled:opacity-70 whitespace-nowrap"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Đang phân tích ca bệnh...</span>
          </>
        ) : (
          <>
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            <span>Tạo kế hoạch</span>
          </>
        )}
      </button>
    </form>
  );
}
