import type { VercelRequest, VercelResponse } from "@vercel/node";
import { GoogleGenAI } from "@google/genai";
import { CARE_PLAN_SCHEMA } from "../care-plan-schema.js";

const DEFAULT_DISCLAIMER =
  "Kế hoạch chỉ phục vụ học tập và tham khảo. Cần được giảng viên hoặc nhân viên y tế có chuyên môn kiểm tra trước khi áp dụng.";

const SYSTEM_INSTRUCTION = [
  "Bạn là trợ lý học tập dành cho sinh viên điều dưỡng.",
  "Hãy lập kế hoạch chăm sóc bằng tiếng Việt.",
  "Chỉ dựa trên dữ liệu ca bệnh được cung cấp.",
  "Không tự bịa thêm triệu chứng hoặc kết quả xét nghiệm.",
  "Ưu tiên các vấn đề chăm sóc theo mức độ cần thiết.",
  "Đề xuất 3 chẩn đoán điều dưỡng phù hợp nếu đủ dữ liệu.",
  "Nêu mục tiêu ngắn hạn, dài hạn và các can thiệp.",
  "Không tự kê đơn thuốc hoặc thay thế chỉ định của bác sĩ.",
  "Nếu thiếu dữ liệu, hãy nêu rõ thông tin cần bổ sung.",
  "Trả về JSON theo đúng schema được cung cấp."
].join("\n");

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      error: "API chỉ chấp nhận phương thức POST."
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(503).json({
      error: "Chưa cấu hình GEMINI_API_KEY trên Vercel."
    });
  }

  try {
    const body = req.body;

    if (!body || typeof body !== "object") {
      return res.status(400).json({
        error: "Dữ liệu ca bệnh không hợp lệ."
      });
    }

    const patientPrompt = [
      "Hãy lập kế hoạch chăm sóc điều dưỡng.",
      "Nêu chẩn đoán, mục tiêu và các nhóm can thiệp.",
      "Dữ liệu ca bệnh giả định:",
      JSON.stringify(body)
    ].join("\n");

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: patientPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseJsonSchema: CARE_PLAN_SCHEMA
      }
    });

    const rawText = response.text?.trim();

    if (!rawText) {
      return res.status(502).json({
        error: "Không nhận được kế hoạch từ Gemini."
      });
    }

    const parsed = JSON.parse(rawText);

    parsed.disclaimer = DEFAULT_DISCLAIMER;

    return res.status(200).json({
      carePlan: parsed
    });
  } catch (error) {
    console.error("Care plan generation failed:", error);

    return res.status(500).json({
      error: "Không thể tạo kế hoạch chăm sóc lúc này. Vui lòng thử lại."
    });
  }
}
