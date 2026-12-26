import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { SampleCase } from "../types/nursing";

interface SampleCasesViewProps {
  cases: SampleCase[];
  onSelectCase: (sample: SampleCase) => void;
}

export function SampleCasesView({ cases, onSelectCase }: SampleCasesViewProps) {
  const specialties = ["Tất cả", ...Array.from(new Set(cases.map((c) => c.specialty)))];
  const [activeSpecialty, setActiveSpecialty] = useState("Tất cả");

  const filtered =
    activeSpecialty === "Tất cả"
      ? cases
      : cases.filter((c) => c.specialty === activeSpecialty);

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#0F172A]">
            Thư viện ca bệnh mẫu
          </h1>
          <p className="mt-1 text-[14px] text-[#64748B] max-w-2xl">
            Chọn một tình huống lâm sàng sát thực tế bệnh viện Việt Nam để tự động điền thông số người bệnh và luyện tập lập kế hoạch chăm sóc NANDA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#E2E8F0]/70 p-1">
          {specialties.map((spec) => {
            const active = activeSpecialty === spec;
            return (
              <button
                key={spec}
                type="button"
                onClick={() => setActiveSpecialty(spec)}
                className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-white text-[#0F6E6E] shadow-xs"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                {spec}
              </button>
            );
          })}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((sample) => (
          <article
            key={sample.id}
            className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6 transition-colors hover:border-[#BFE0E0]"
          >
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#64748B]">
              <span className="font-medium text-[#0F6E6E]">{sample.specialty}</span>
              <span aria-hidden="true">·</span>
              <span>{sample.difficulty}</span>
            </div>

            <h2 className="mt-2 text-[17px] font-semibold text-[#0F172A] leading-snug">
              {sample.title}
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#475569] flex-1">
              {sample.summary}
            </p>

            <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-[#E2E8F0] pt-4 text-[12px]">
              <div>
                <dt className="text-[#64748B]">Mạch</dt>
                <dd className="font-mono tabular-nums font-medium text-[#0F172A]">
                  {sample.patient.vitals.pulse} l/ph
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Nhiệt độ</dt>
                <dd className="font-mono tabular-nums font-medium text-[#0F172A]">
                  {sample.patient.vitals.temperature} °C
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">SpO₂</dt>
                <dd className="font-mono tabular-nums font-medium text-[#0F172A]">
                  {sample.patient.vitals.spo2}%
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => onSelectCase(sample)}
              className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#0F6E6E] px-4 text-[13px] font-semibold text-[#0F6E6E] transition-colors hover:bg-[#0F6E6E] hover:text-white whitespace-nowrap"
            >
              <span>Nạp vào biểu mẫu</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
