import { DisclaimerBanner } from "./DisclaimerBanner";

const ADPIE_STEPS = [
  {
    step: "A",
    title: "Nhận định (Assessment)",
    desc: "Thu thập dữ liệu chủ quan (triệu chứng bệnh nhân khai) và khách quan (dấu hiệu sinh tồn, khám thực thể, cận lâm sàng).",
  },
  {
    step: "D",
    title: "Chẩn đoán điều dưỡng (Diagnosis)",
    desc: "Xác định đáp ứng của người bệnh đối với bệnh lý theo chuẩn NANDA-I, phân biệt rõ với chẩn đoán y khoa.",
  },
  {
    step: "P",
    title: "Lập kế hoạch (Planning)",
    desc: "Xếp thứ tự ưu tiên theo ABC/Maslow và xây dựng mục tiêu ngắn hạn, dài hạn theo tiêu chí SMART.",
  },
  {
    step: "I",
    title: "Thực hiện can thiệp (Implementation)",
    desc: "Triển khai 3 nhóm hành động: theo dõi đánh giá, thực hiện y lệnh/chăm sóc và giáo dục sức khỏe.",
  },
  {
    step: "E",
    title: "Lượng giá (Evaluation)",
    desc: "So sánh kết quả thực tế với tiêu chí đã đề ra để tiếp tục, điều chỉnh hoặc kết thúc kế hoạch chăm sóc.",
  },
];

const SMART_ITEMS = [
  { letter: "S", name: "Cụ thể (Specific)", example: "Tập trung vào một đáp ứng cụ thể: SpO₂, nhiệt độ, mức độ đau." },
  { letter: "M", name: "Đo lường được (Measurable)", example: "Có con số rõ ràng: VAS giảm từ 6 xuống ≤ 3/10, thân nhiệt < 37,5°C." },
  { letter: "A", name: "Khả thi (Achievable)", example: "Phù hợp với tình trạng thực tế và nguồn lực tại buồng bệnh." },
  { letter: "R", name: "Liên quan (Relevant)", example: "Giải quyết trực tiếp vấn đề/nguyên nhân nêu trong chẩn đoán NANDA." },
  { letter: "T", name: "Có thời hạn (Time-bound)", example: "Nêu rõ mốc: trong 2 giờ, sau 24 giờ hoặc trước khi xuất viện." },
];

export function NandaGuideView() {
  return (
    <section className="space-y-8">
      <header className="border-b border-[#E2E8F0] pb-5">
        <h1 className="text-[24px] font-semibold tracking-tight text-[#0F172A]">
          Hướng dẫn nhanh chuẩn NANDA-I và ADPIE
        </h1>
        <p className="mt-1 text-[14px] text-[#64748B] max-w-2xl">
          Tóm lược cấu trúc lập kế hoạch chăm sóc điều dưỡng dùng trong thực hành lâm sàng và chấm điểm bệnh án chăm sóc.
        </p>
      </header>

      {/* PES structure */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-[18px] font-semibold text-[#0F172A]">
            1. Cấu trúc chẩn đoán điều dưỡng PES
          </h2>
          <p className="mt-1.5 text-[14px] text-[#475569] leading-relaxed">
            Một phát biểu chẩn đoán thực tế đầy đủ gồm 3 thành phần rõ ràng, luôn dựa trên dữ liệu bệnh nhân thu thập được:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#E2E8F0] pt-5">
          <div>
            <p className="font-mono text-[13px] font-semibold text-[#0F6E6E]">P — Problem</p>
            <h3 className="mt-1 text-[15px] font-semibold text-[#0F172A]">Vấn đề điều dưỡng</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-[#475569]">
              Tên chẩn đoán chuẩn NANDA-I mô tả phản ứng của người bệnh. Ví dụ: <em>Kiểu thở không hiệu quả</em>.
            </p>
          </div>
          <div>
            <p className="font-mono text-[13px] font-semibold text-[#0F6E6E]">E — Etiology (R/T)</p>
            <h3 className="mt-1 text-[15px] font-semibold text-[#0F172A]">Liên quan đến</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-[#475569]">
              Nguyên nhân hoặc yếu tố góp phần gây ra vấn đề. Ví dụ: <em>tăng tiết đờm và mỏi cơ hô hấp</em>.
            </p>
          </div>
          <div>
            <p className="font-mono text-[13px] font-semibold text-[#0F6E6E]">S — Signs/Symptoms (AEB)</p>
            <h3 className="mt-1 text-[15px] font-semibold text-[#0F172A]">Biểu hiện qua</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-[#475569]">
              Bằng chứng lâm sàng cụ thể. Ví dụ: <em>nhịp thở 26 l/ph, SpO₂ 92%, ho đờm vàng đặc</em>.
            </p>
          </div>
        </div>
      </div>

      {/* ADPIE + Priority */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <h2 className="text-[18px] font-semibold text-[#0F172A]">
            2. Quy trình điều dưỡng ADPIE
          </h2>
          <ol className="mt-4 divide-y divide-[#F1F5F9]">
            {ADPIE_STEPS.map((item) => (
              <li key={item.step} className="flex items-start gap-4 py-3 first:pt-0 last:pb-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#ECF6F6] font-mono text-[13px] font-semibold text-[#0F6E6E]">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-[14px] font-semibold text-[#0F172A]">{item.title}</h3>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-[#475569]">{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <h2 className="text-[18px] font-semibold text-[#0F172A]">
            3. Tiêu chí viết mục tiêu SMART
          </h2>
          <ul className="mt-4 divide-y divide-[#F1F5F9]">
            {SMART_ITEMS.map((item) => (
              <li key={item.letter} className="flex items-start gap-4 py-3 first:pt-0 last:pb-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F1F5F9] font-mono text-[13px] font-semibold text-[#0F172A]">
                  {item.letter}
                </span>
                <div>
                  <h3 className="text-[14px] font-semibold text-[#0F172A]">{item.name}</h3>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-[#475569]">{item.example}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Prioritization rule table */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 md:p-8">
        <h2 className="text-[18px] font-semibold text-[#0F172A]">
          4. Nguyên tắc xếp thứ tự ưu tiên ABC và Maslow
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-[13.5px] leading-relaxed">
          <div>
            <p className="font-semibold text-[#B91C1C]">Mức độ 1 — Đe dọa tính mạng (ABC)</p>
            <p className="mt-1 text-[#475569]">
              Tắc nghẽn đường thở (A), suy hô hấp / giảm oxy máu (B), rối loạn tuần hoàn / sốc / xuất huyết (C).
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#B45309]">Mức độ 2 — Ảnh hưởng sinh lý cấp tính</p>
            <p className="mt-1 text-[#475569]">
              Sốt cao, đau cấp tính dữ dội, mất cân bằng dịch điện giải, nhiễm trùng, nguy cơ té ngã hoặc loét tì đè.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#0F6E6E]">Mức độ 3 — Nhu cầu lâu dài & thích nghi</p>
            <p className="mt-1 text-[#475569]">
              Thiếu kiến thức tự chăm sóc, lo âu kéo dài, hạn chế vận động hồi phục, hỗ trợ tái hòa nhập cộng đồng.
            </p>
          </div>
        </div>
      </div>

      <DisclaimerBanner />
    </section>
  );
}
