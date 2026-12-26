import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import type {
  AppTab,
  CarePlanResult,
  PatientInput,
  SampleCase,
  SavedCarePlanRecord,
} from "./types/nursing";
import { SAMPLE_CASES } from "./data/sampleCases";
import { PatientIntakeForm } from "./components/PatientIntakeForm";
import { CarePlanView } from "./components/CarePlanView";
import { SampleCasesView } from "./components/SampleCasesView";
import { HistoryView } from "./components/HistoryView";
import { NandaGuideView } from "./components/NandaGuideView";

const STORAGE_KEY = "nursing_care_plan_history_v1";

const EMPTY_PATIENT: PatientInput = {
  age: "",
  gender: "Nam",
  medicalDiagnosis: "",
  vitals: {
    pulse: "",
    temperature: "",
    bloodPressureSys: "",
    bloodPressureDia: "",
    respiratoryRate: "",
    spo2: "",
    painScore: "",
  },
  symptoms: "",
  additionalHistory: "",
};

function formatVietnameseTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())} · ${pad(date.getDate())}/${pad(
    date.getMonth() + 1
  )}/${date.getFullYear()}`;
}

function loadSavedRecords(): SavedCarePlanRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedCarePlanRecord[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("planner");
  const [patient, setPatient] = useState<PatientInput>(EMPTY_PATIENT);
  const [carePlan, setCarePlan] = useState<CarePlanResult | null>(null);
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const [activeTimestamp, setActiveTimestamp] = useState<string | undefined>(undefined);
  const [checkedInterventions, setCheckedInterventions] = useState<Record<string, boolean>>({});
  const [savedRecords, setSavedRecords] = useState<SavedCarePlanRecord[]>(() =>
    loadSavedRecords()
  );

  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedRecords.slice(0, 30)));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [savedRecords]);

  const validatePatient = (input: PatientInput): string | null => {
    const ageNum = Number(input.age.trim());
    if (!input.age.trim() || Number.isNaN(ageNum) || ageNum < 0 || ageNum > 130) {
      return "Vui lòng nhập tuổi người bệnh hợp lệ (0–130 tuổi).";
    }
    if (!input.medicalDiagnosis.trim()) {
      return "Vui lòng nhập chẩn đoán y khoa của người bệnh.";
    }
    if (!input.symptoms.trim()) {
      return "Vui lòng mô tả các triệu chứng hiện tại để AI phân tích chính xác.";
    }
    return null;
  };

  const handleGenerateCarePlan = async () => {
    const vErr = validatePatient(patient);
    if (vErr) {
      setValidationError(vErr);
      return;
    }

    setValidationError(null);
    setApiError(null);
    setIsLoading(true);
    setActiveTab("planner");

    try {
      const response = await fetch("/api/care-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patient),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        carePlan?: CarePlanResult;
        error?: string;
      };

      if (!response.ok || !payload.carePlan) {
        throw new Error(
          payload.error || "Không thể tạo kế hoạch chăm sóc lúc này. Vui lòng thử lại."
        );
      }

      const timestamp = formatVietnameseTimestamp(new Date());
      const newId = `cp-${Date.now()}`;
      const record: SavedCarePlanRecord = {
        id: newId,
        createdAt: timestamp,
        patient: JSON.parse(JSON.stringify(patient)) as PatientInput,
        carePlan: payload.carePlan,
        checkedInterventions: {},
      };

      setCarePlan(payload.carePlan);
      setActiveRecordId(newId);
      setActiveTimestamp(timestamp);
      setCheckedInterventions({});
      setSavedRecords((prev) => [record, ...prev].slice(0, 30));

      if (window.innerWidth < 1024) {
        window.scrollTo({ top: 320, behavior: "smooth" });
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi kết nối. Vui lòng kiểm tra và thử lại.";
      setApiError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleIntervention = (key: string) => {
    setCheckedInterventions((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (activeRecordId) {
        setSavedRecords((records) =>
          records.map((rec) =>
            rec.id === activeRecordId ? { ...rec, checkedInterventions: next } : rec
          )
        );
      }
      return next;
    });
  };

  const handleLoadSample = (sample: SampleCase) => {
    setPatient(JSON.parse(JSON.stringify(sample.patient)) as PatientInput);
    setValidationError(null);
    setApiError(null);
    setActiveTab("planner");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetNew = () => {
    setPatient(EMPTY_PATIENT);
    setCarePlan(null);
    setActiveRecordId(null);
    setActiveTimestamp(undefined);
    setCheckedInterventions({});
    setValidationError(null);
    setApiError(null);
    setActiveTab("planner");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenRecord = (record: SavedCarePlanRecord) => {
    setPatient(JSON.parse(JSON.stringify(record.patient)) as PatientInput);
    setCarePlan(record.carePlan);
    setActiveRecordId(record.id);
    setActiveTimestamp(record.createdAt);
    setCheckedInterventions(record.checkedInterventions || {});
    setValidationError(null);
    setApiError(null);
    setActiveTab("planner");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteRecord = (id: string) => {
    setSavedRecords((prev) => prev.filter((r) => r.id !== id));
    if (activeRecordId === id) {
      setActiveRecordId(null);
    }
  };

  const handleClearAllRecords = () => {
    setSavedRecords([]);
    setActiveRecordId(null);
  };

  const navItems: Array<{ id: AppTab; label: string }> = [
    { id: "planner", label: "Lập kế hoạch" },
    { id: "cases", label: "Ca bệnh mẫu" },
    { id: "history", label: savedRecords.length > 0 ? `Đã lưu (${savedRecords.length})` : "Đã lưu" },
    { id: "guide", label: "Hướng dẫn NANDA" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-[#0F172A]">
      {/* Student attribution bar at the top of the interface */}
      <div className="border-b border-[#CFE4E4] bg-[#ECF6F6] text-[#0B4A4A]">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-center sm:justify-between gap-x-4 gap-y-1 px-4 sm:px-6 py-2 text-[12.5px]">
          <p className="font-medium">
            Sinh viên thực hiện:{" "}
            <span className="font-semibold text-[#0F172A]">Nguyễn Ngọc Thùy Lâm</span>
            <span className="mx-2 text-[#64748B]" aria-hidden="true">
              ·
            </span>
            MSSV:{" "}
            <span className="font-mono font-semibold tabular-nums text-[#0F172A]">26240012</span>
          </p>
          <span className="print-hide hidden sm:inline text-[12px] text-[#0F6E6E]">
            Trợ lý Lập kế hoạch Chăm sóc Điều dưỡng thông minh
          </span>
        </div>
      </div>

      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="print-hide sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab("planner")}
            className="text-[17px] font-bold tracking-tight text-[#0F6E6E] whitespace-nowrap shrink-0"
          >
            Điều Dưỡng Lâm Sàng
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? "border-[#0F6E6E] text-[#0F172A]"
                      : "border-transparent text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleResetNew}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F6E6E] px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#0B5555] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tạo ca mới</span>
            </button>
          </div>
        </div>

        {/* Mobile navigation row inside header only below md */}
        <nav
          aria-label="Điều hướng di động"
          className="flex md:hidden items-center gap-5 overflow-x-auto border-t border-[#F1F5F9] px-4 py-2 text-[13px] font-medium"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`whitespace-nowrap shrink-0 py-0.5 border-b-2 transition-colors ${
                  active
                    ? "border-[#0F6E6E] text-[#0F172A]"
                    : "border-transparent text-[#64748B]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 sm:px-6 py-6 md:py-8">
        {activeTab === "planner" && (
          <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
            <div className="w-full lg:w-[400px] xl:w-[420px] lg:sticky lg:top-24 shrink-0">
              <PatientIntakeForm
                patient={patient}
                onChange={(next) => {
                  setPatient(next);
                  if (validationError) setValidationError(null);
                }}
                onSubmit={handleGenerateCarePlan}
                onReset={handleResetNew}
                onLoadSample={handleLoadSample}
                sampleCases={SAMPLE_CASES}
                isLoading={isLoading}
                validationError={validationError}
              />
            </div>

            <div className="w-full flex-1 min-w-0">
              <CarePlanView
                patient={patient}
                carePlan={carePlan}
                checkedInterventions={checkedInterventions}
                onToggleIntervention={handleToggleIntervention}
                isLoading={isLoading}
                error={apiError}
                onRetry={handleGenerateCarePlan}
                sampleCases={SAMPLE_CASES}
                onLoadSample={handleLoadSample}
                savedTimestamp={activeTimestamp}
              />
            </div>
          </div>
        )}

        {activeTab === "cases" && (
          <SampleCasesView cases={SAMPLE_CASES} onSelectCase={handleLoadSample} />
        )}

        {activeTab === "history" && (
          <HistoryView
            records={savedRecords}
            onOpenRecord={handleOpenRecord}
            onDeleteRecord={handleDeleteRecord}
            onClearAll={handleClearAllRecords}
            onStartNew={handleResetNew}
          />
        )}

        {activeTab === "guide" && <NandaGuideView />}
      </main>

      <footer className="print-hide border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-[1360px] flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6 py-4 text-[12px] text-[#64748B]">
          <span>Trợ lý Lập kế hoạch Chăm sóc Điều dưỡng thông minh · Hỗ trợ học tập lâm sàng</span>
          <span>Không thay thế chỉ định y khoa chuyên môn</span>
        </div>
      </footer>
    </div>
  );
}
