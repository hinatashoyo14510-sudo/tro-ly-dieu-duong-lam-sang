import { AlertTriangle } from "lucide-react";
import { DEFAULT_MEDICAL_DISCLAIMER } from "../data/sampleCases";

interface DisclaimerBannerProps {
  text?: string;
  compact?: boolean;
}

export function DisclaimerBanner({ text, compact = false }: DisclaimerBannerProps) {
  const content = text?.trim() || DEFAULT_MEDICAL_DISCLAIMER;

  return (
    <aside
      role="note"
      aria-label="Cảnh báo miễn trừ trách nhiệm y khoa"
      className={`print-break-avoid rounded-lg border border-[#E6D3B3] bg-[#FDF8EF] text-[#5C3D11] ${
        compact ? "px-4 py-3 text-xs leading-relaxed" : "px-5 py-4 text-[13px] leading-relaxed"
      }`}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className={`${compact ? "h-4 w-4 mt-0.5" : "h-4 w-4 mt-0.5"} shrink-0 text-[#B45309]`}
          aria-hidden="true"
        />
        <p className="font-normal">
          <span className="font-semibold text-[#472D08]">Miễn trừ trách nhiệm y khoa: </span>
          {content.replace(/^Cảnh báo miễn trừ trách nhiệm y khoa:\s*/i, "")}
        </p>
      </div>
    </aside>
  );
}
