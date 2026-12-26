import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

const DEFAULT_DISCLAIMER =
  "Cảnh báo miễn trừ trách nhiệm y khoa: Nội dung kế hoạch chăm sóc do AI tạo ra chỉ mang tính chất tham khảo và hỗ trợ học tập cho sinh viên Điều dưỡng, không thay thế phán đoán lâm sàng, chỉ định của bác sĩ điều trị hoặc quy trình chuyên môn của cơ sở y tế. Luôn kiểm chứng lại với giảng viên lâm sàng, người hướng dẫn và phác đồ cập nhật trước khi áp dụng trên người bệnh thực tế.";

const SYSTEM_INSTRUCTION = `Bạn là giảng viên lâm sàng Điều dưỡng giàu kinh nghiệm tại bệnh viện đại học ở Việt Nam, am hiểu sâu sắc quy trình điều dưỡng (ADPIE), hệ thống chẩn đoán điều dưỡng chuẩn NANDA-I, mục tiêu chăm sóc theo tiêu chí SMART và phân loại can thiệp điều dưỡng chuẩn mực.

Nhiệm vụ của bạn:
Dựa trên dữ liệu người bệnh do sinh viên Điều dưỡng cung cấp (tuổi, giới tính, chẩn đoán y khoa, dấu hiệu sinh tồn, triệu chứng hiện tại), hãy lập Kế hoạch Chăm sóc Điều dưỡng chuẩn mực, thực tế, dễ học và mang tính sư phạm cao bằng tiếng Việt.

Nguyên tắc chuyên môn bắt buộc:
1. Sắp xếp đúng 3 chẩn đoán điều dưỡng ưu tiên theo nguyên tắc ABC (Đường thở - Hô hấp - Tuần hoàn) và tháp nhu cầu Maslow, ưu tiên các vấn đề cấp tính, đe dọa tính mạng trước.
2. Mỗi chẩn đoán phải tuân thủ chặt chẽ cấu trúc NANDA-I (mã NANDA chính xác nếu thuộc danh mục chuẩn, miền/domain, phát biểu PES gồm: vấn đề [P], liên quan đến [R/T / E], biểu hiện qua [AEB / S] bám sát dữ liệu bệnh nhân). Nếu là chẩn đoán nguy cơ, ghi rõ "Nguy cơ ..." và nêu yếu tố nguy cơ thay vì biểu hiện thực tế.
3. Mục tiêu chăm sóc gồm mục tiêu ngắn hạn (với mốc thời gian cụ thể: giờ/ca trực) và mục tiêu dài hạn (với mốc thời gian ngày/xuất viện), đều viết theo tiêu chí SMART, đo lường được bằng thông số lâm sàng cụ thể.
4. Liệt kê các can thiệp điều dưỡng cụ thể, khả thi tại buồng bệnh Việt Nam, chia rõ 3 nhóm:
   - Theo dõi & đánh giá (monitoring): nêu rõ nội dung theo dõi và tần suất (ví dụ: mỗi 15–30 phút, mỗi 2–4 giờ, mỗi ca trực).
   - Thực hiện y lệnh & chăm sóc điều dưỡng (orders): nêu rõ thao tác chăm sóc độc lập/phối hợp và lưu ý an toàn (thuốc, dịch truyền, oxy, tư thế, dinh dưỡng, vô khuẩn) kèm lý do/mục đích lâm sàng. KHÔNG tự ý kê liều thuốc cụ thể thay bác sĩ; hãy ghi theo hướng "thực hiện y lệnh thuốc ... theo chỉ định bác sĩ và theo dõi tác dụng/tác dụng phụ".
   - Giáo dục sức khỏe & tư vấn (education): lời dặn ngắn gọn, dễ hiểu cho người bệnh và người nhà (chế độ ăn, vận động, tuân thủ điều trị, phòng biến chứng, dấu hiệu cần báo nhân viên y tế).
5. Cung cấp thêm phần nhận định ưu tiên lâm sàng (clinicalReasoning), 3–4 dấu hiệu cảnh báo đỏ cần báo bác sĩ ngay (redFlags), và lời khuyên sư phạm cho sinh viên (instructorNotes).
6. Luôn điền đầy đủ trường disclaimer theo đúng cảnh báo miễn trừ trách nhiệm y khoa.`;

const CARE_PLAN_SCHEMA = {
  type: "object",
  properties: {
    caseTitle: {
      type: "string",
      description: "Tiêu đề ngắn gọn tóm tắt ca bệnh, ví dụ: 'Viêm phổi cộng đồng ở người cao tuổi'",
    },
    clinicalReasoning: {
      type: "string",
      description: "Nhận định tổng quan của giảng viên về lý do sắp xếp thứ tự ưu tiên theo ABC/Maslow dựa trên DHST và triệu chứng.",
    },
    vitalSummaryAlerts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          parameter: { type: "string", description: "Tên chỉ số DHST (Mạch, Huyết áp, Nhiệt độ, Nhịp thở, SpO2, Đau...)" },
          value: { type: "string", description: "Giá trị kèm đơn vị" },
          assessment: { type: "string", description: "Nhận xét ngắn gọn (VD: Sốt cao, Nhịp thở nhanh, Bình thường)" },
        },
        required: ["parameter", "value", "assessment"],
      },
      description: "Tóm tắt nhận định các chỉ số sinh tồn chính của người bệnh.",
    },
    diagnoses: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        properties: {
          priority: { type: "integer", description: "Thứ tự ưu tiên: 1, 2 hoặc 3" },
          nandaCode: { type: "string", description: "Mã NANDA-I 5 chữ số, ví dụ '00032' hoặc '00007'" },
          nandaDomain: { type: "string", description: "Tên miền NANDA tiếng Việt, ví dụ 'Hoạt động / Nghỉ ngơi'" },
          diagnosisType: { type: "string", description: "'Thực tế', 'Nguy cơ', hoặc 'Nâng cao sức khỏe'" },
          title: { type: "string", description: "Tên chẩn đoán điều dưỡng chuẩn NANDA ngắn gọn" },
          relatedTo: { type: "string", description: "Nguyên nhân hoặc yếu tố liên quan (R/T / Yếu tố nguy cơ)" },
          evidencedBy: { type: "string", description: "Biểu hiện qua (AEB) từ dấu hiệu sinh tồn và triệu chứng bệnh nhân; nếu là chẩn đoán nguy cơ ghi 'Chẩn đoán nguy cơ — theo dõi phòng ngừa'" },
          fullStatement: { type: "string", description: "Câu phát biểu NANDA đầy đủ theo cấu trúc PES" },
          rationale: { type: "string", description: "Cơ sở lý luận lâm sàng giải thích vì sao chẩn đoán này ở mức ưu tiên này" },
          shortTermGoal: {
            type: "object",
            properties: {
              timeframe: { type: "string", description: "Mốc thời gian ngắn hạn, ví dụ 'Trong 2–4 giờ tới' hoặc 'Sau 24 giờ'" },
              statement: { type: "string", description: "Mục tiêu chăm sóc ngắn hạn theo chuẩn SMART" },
              criteria: {
                type: "array",
                items: { type: "string" },
                description: "2-3 tiêu chí lượng giá đo lường được cụ thể",
              },
            },
            required: ["timeframe", "statement", "criteria"],
          },
          longTermGoal: {
            type: "object",
            properties: {
              timeframe: { type: "string", description: "Mốc thời gian dài hạn, ví dụ 'Sau 3–5 ngày' hoặc 'Khi xuất viện'" },
              statement: { type: "string", description: "Mục tiêu chăm sóc dài hạn theo chuẩn SMART" },
              criteria: {
                type: "array",
                items: { type: "string" },
                description: "2-3 tiêu chí lượng giá khi đạt mục tiêu dài hạn",
              },
            },
            required: ["timeframe", "statement", "criteria"],
          },
          interventions: {
            type: "object",
            properties: {
              monitoring: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    action: { type: "string", description: "Nội dung theo dõi, đánh giá cụ thể" },
                    frequency: { type: "string", description: "Tần suất thực hiện, ví dụ 'Mỗi 2 giờ'" },
                    rationale: { type: "string", description: "Mục đích/lý do khoa học ngắn gọn" },
                  },
                  required: ["action", "frequency", "rationale"],
                },
              },
              orders: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    action: { type: "string", description: "Thực hiện y lệnh hoặc chăm sóc điều dưỡng độc lập/phối hợp" },
                    note: { type: "string", description: "Lưu ý an toàn hoặc cách thực hiện chuẩn" },
                    rationale: { type: "string", description: "Mục đích/lý do khoa học ngắn gọn" },
                  },
                  required: ["action", "note", "rationale"],
                },
              },
              education: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    action: { type: "string", description: "Nội dung giáo dục sức khỏe, tư vấn cho người bệnh/người nhà" },
                    target: { type: "string", description: "Đối tượng (Người bệnh / Người nhà / Cả hai)" },
                    rationale: { type: "string", description: "Lợi ích lâm sàng ngắn gọn" },
                  },
                  required: ["action", "target", "rationale"],
                },
              },
            },
            required: ["monitoring", "orders", "education"],
          },
        },
        required: [
          "priority",
          "nandaCode",
          "nandaDomain",
          "diagnosisType",
          "title",
          "relatedTo",
          "evidencedBy",
          "fullStatement",
          "rationale",
          "shortTermGoal",
          "longTermGoal",
          "interventions",
        ],
      },
      description: "Đúng 3 chẩn đoán điều dưỡng ưu tiên hàng đầu theo chuẩn NANDA-I.",
    },
    redFlags: {
      type: "array",
      items: { type: "string" },
      description: "3-4 dấu hiệu cảnh báo đỏ cần báo bác sĩ/kíp trực ngay lập tức.",
    },
    instructorNotes: {
      type: "array",
      items: { type: "string" },
      description: "2-3 lời khuyên lâm sàng ngắn gọn từ giảng viên giúp sinh viên tránh sai sót khi chăm sóc ca này.",
    },
    disclaimer: {
      type: "string",
      description: "Cảnh báo miễn trừ trách nhiệm y khoa bắt buộc ở cuối kế hoạch.",
    },
  },
  required: [
    "caseTitle",
    "clinicalReasoning",
    "vitalSummaryAlerts",
    "diagnoses",
    "redFlags",
    "instructorNotes",
    "disclaimer",
  ],
};

interface PatientVitalsInput {
  pulse?: string;
  temperature?: string;
  bloodPressureSys?: string;
  bloodPressureDia?: string;
  respiratoryRate?: string;
  spo2?: string;
  painScore?: string;
}

interface CarePlanRequestBody {
  age?: string | number;
  gender?: string;
  medicalDiagnosis?: string;
  vitals?: PatientVitalsInput;
  symptoms?: string;
  additionalHistory?: string;
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string" && typeof value !== "number") {
    return "";
  }
  return String(value).trim().slice(0, maxLength);
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/care-plan", async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as CarePlanRequestBody;
      const age = sanitizeText(body.age, 20);
      const gender = sanitizeText(body.gender, 30);
      const medicalDiagnosis = sanitizeText(body.medicalDiagnosis, 300);
      const symptoms = sanitizeText(body.symptoms, 1800);
      const additionalHistory = sanitizeText(body.additionalHistory, 800);

      const vitals = body.vitals ?? {};
      const pulse = sanitizeText(vitals.pulse, 20);
      const temperature = sanitizeText(vitals.temperature, 20);
      const bpSys = sanitizeText(vitals.bloodPressureSys, 20);
      const bpDia = sanitizeText(vitals.bloodPressureDia, 20);
      const respiratoryRate = sanitizeText(vitals.respiratoryRate, 20);
      const spo2 = sanitizeText(vitals.spo2, 20);
      const painScore = sanitizeText(vitals.painScore, 20);

      const ageNumber = Number(age);
      if (!age || Number.isNaN(ageNumber) || ageNumber < 0 || ageNumber > 130) {
        res.status(400).json({ error: "Vui lòng nhập tuổi người bệnh hợp lệ (từ 0 đến 130)." });
        return;
      }
      if (!gender) {
        res.status(400).json({ error: "Vui lòng chọn giới tính người bệnh." });
        return;
      }
      if (!medicalDiagnosis) {
        res.status(400).json({ error: "Vui lòng nhập chẩn đoán y khoa." });
        return;
      }
      if (!symptoms) {
        res.status(400).json({ error: "Vui lòng mô tả triệu chứng hiện tại của người bệnh." });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "Chưa cấu hình GEMINI_API_KEY cho máy chủ. Vui lòng kiểm tra khóa API trong mục Settings > Secrets.",
        });
        return;
      }

      const vitalLines = [
        pulse ? `- Mạch: ${pulse} lần/phút` : "- Mạch: Chưa ghi nhận",
        temperature ? `- Nhiệt độ: ${temperature} °C` : "- Nhiệt độ: Chưa ghi nhận",
        bpSys || bpDia
          ? `- Huyết áp: ${bpSys || "?"}/${bpDia || "?"} mmHg`
          : "- Huyết áp: Chưa ghi nhận",
        respiratoryRate ? `- Nhịp thở: ${respiratoryRate} lần/phút` : "- Nhịp thở: Chưa ghi nhận",
        spo2 ? `- SpO2: ${spo2}%` : "- SpO2: Chưa ghi nhận",
        painScore ? `- Điểm đau (VAS): ${painScore}/10` : "- Điểm đau (VAS): Chưa ghi nhận",
      ].join("\n");

      const patientPrompt = `Hãy xây dựng Kế hoạch Chăm sóc Điều dưỡng ưu tiên theo chuẩn NANDA-I cho ca bệnh lâm sàng sau đây:

THÔNG TIN NGƯỜI BỆNH:
- Tuổi: ${age} tuổi
- Giới tính: ${gender}
- Chẩn đoán y khoa: ${medicalDiagnosis}

DẤU HIỆU SINH TỒN (DHST):
${vitalLines}

TRIỆU CHỨNG HIỆN TẠI & NHẬN ĐỊNH LÂM SÀNG:
${symptoms}
${additionalHistory ? `\nTIỀN SỬ / DỊ ỨNG / BỐI CẢNH BỔ SUNG:\n${additionalHistory}` : ""}

Yêu cầu trả về đúng JSON theo schema đã định nghĩa, với đúng 3 chẩn đoán điều dưỡng ưu tiên (priority 1, 2, 3), mỗi chẩn đoán có ít nhất 2–3 can thiệp rõ ràng ở mỗi nhóm (theo dõi, thực hiện y lệnh, giáo dục sức khỏe), và luôn kèm cảnh báo miễn trừ trách nhiệm y khoa.`;

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction: SYSTEM_INSTRUCTION,
        input: patientPrompt,
        store: false,
        generation_config: {
          thinking_level: "medium",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: CARE_PLAN_SCHEMA,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: "Không nhận được phản hồi hợp lệ từ mô hình AI. Vui lòng thử tạo lại kế hoạch.",
        });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      parsed.disclaimer = DEFAULT_DISCLAIMER;

      res.json({ carePlan: parsed });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === "number" ? errObj.status : 500;
      const rawMessage = errObj?.message || "Đã xảy ra lỗi khi tạo kế hoạch chăm sóc.";
      console.error("Care plan generation error:", status, rawMessage);

      if (status === 400 || status === 403) {
        const isKeyError =
          rawMessage.includes("API_KEY_INVALID") || rawMessage.includes("PERMISSION_DENIED");
        if (isKeyError) {
          res.status(status).json({
            error:
              "Khóa API Gemini chưa hợp lệ hoặc thiếu quyền truy cập. Vui lòng kiểm tra trong mục Settings > Secrets.",
          });
          return;
        }
      }

      if (status === 429) {
        res.status(429).json({
          error:
            "Hệ thống đang vượt giới hạn lượt gọi AI. Vui lòng đợi ít phút rồi thử lại hoặc kiểm tra gói API trong Settings > Secrets.",
        });
        return;
      }

      res.status(500).json({
        error: "Không thể hoàn tất phân tích kế hoạch chăm sóc lúc này. Vui lòng thử lại.",
      });
    }
  });

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
