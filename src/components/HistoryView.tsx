import { useState } from "react";
import { Trash2, ArrowRight, Search, ClipboardList } from "lucide-react";
import type { SavedCarePlanRecord } from "../types/nursing";

interface HistoryViewProps {
  records: SavedCarePlanRecord[];
  onOpenRecord: (record: SavedCarePlanRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onStartNew: () => void;
}

export function HistoryView({
  records,
  onOpenRecord,
  onDeleteRecord,
  onClearAll,
  onStartNew,
}: HistoryViewProps) {
  const [query, setQuery] = useState("");

  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? records.filter(
        (r) =>
          r.carePlan.caseTitle.toLowerCase().includes(normalized) ||
          r.patient.medicalDiagnosis.toLowerCase().includes(normalized) ||
          r.carePlan.diagnoses.some((d) => d.title.toLowerCase().includes(normalized))
      )
    : records;

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#0F172A]">
            Kế hoạch đã lưu
          </h1>
          <p className="mt-1 text-[14px] text-[#64748B]">
            Các kế hoạch chăm sóc được lưu cục bộ trên trình duyệt này để bạn ôn tập và in lại khi đi thực tập.
          </p>
        </div>

        {records.length > 0 && (
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm theo chẩn đoán..."
                aria-label="Tìm kế hoạch đã lưu"
                className="h-9 w-56 rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F6E6E] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={onClearAll}
              className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium text-[#475569] transition-colors hover:border-[#F5C2C2] hover:bg-[#FEF2F2] hover:text-[#991B1B] whitespace-nowrap shrink-0"
            >
              Xóa tất cả
            </button>
          </div>
        )}
      </header>

      {records.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#ECF6F6] text-[#0F6E6E]">
            <ClipboardList className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-[17px] font-semibold text-[#0F172A]">
            Chưa có kế hoạch nào được lưu
          </h2>
          <p className="mt-1.5 text-[14px] text-[#64748B] max-w-md mx-auto">
            Khi bạn nhấn “Tạo kế hoạch”, kết quả sẽ tự động được lưu tại đây để tiện đối chiếu và in báo cáo lâm sàng.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-[#0F6E6E] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#0B5555] whitespace-nowrap"
          >
            Lập kế hoạch đầu tiên
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-[14px] text-[#64748B]">
          Không tìm thấy kế hoạch nào khớp với từ khóa “{query}”.
        </div>
      ) : (
        <div className="rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0]">
          {filtered.map((record) => {
            const totalChecks = record.carePlan.diagnoses.reduce(
              (acc, dx) =>
                acc +
                dx.interventions.monitoring.length +
                dx.interventions.orders.length +
                dx.interventions.education.length,
              0
            );
            const doneChecks = Object.values(record.checkedInterventions).filter(Boolean).length;

            return (
              <article
                key={record.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 hover:bg-[#F8FAFC] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#64748B]">
                    <span className="font-mono tabular-nums">{record.createdAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {record.patient.age} tuổi, {record.patient.gender}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Thực hành {doneChecks}/{totalChecks}
                    </span>
                  </div>
                  <h2 className="mt-1 text-[16px] font-semibold text-[#0F172A]">
                    {record.carePlan.caseTitle}
                  </h2>
                  <p className="mt-0.5 text-[13px] text-[#475569] truncate">
                    {record.patient.medicalDiagnosis}
                  </p>
                  <p className="mt-1.5 text-[12px] text-[#64748B]">
                    NANDA ưu tiên:{" "}
                    {record.carePlan.diagnoses
                      .map((d) => `${d.priority}. ${d.title}`)
                      .join(" · ")}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenRecord(record)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F6E6E] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0B5555] whitespace-nowrap shrink-0"
                  >
                    <span>Mở lại</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(record.id)}
                    aria-label={`Xóa kế hoạch ${record.carePlan.caseTitle}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] transition-colors hover:border-[#F5C2C2] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
