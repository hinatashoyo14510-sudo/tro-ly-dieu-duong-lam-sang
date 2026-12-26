import type { SampleCase } from "../types/nursing";

export const DEFAULT_MEDICAL_DISCLAIMER =
  "Cảnh báo miễn trừ trách nhiệm y khoa: Nội dung kế hoạch chăm sóc do AI tạo ra chỉ mang tính chất tham khảo và hỗ trợ học tập cho sinh viên Điều dưỡng, không thay thế phán đoán lâm sàng, chỉ định của bác sĩ điều trị hoặc quy trình chuyên môn của cơ sở y tế. Luôn kiểm chứng lại với giảng viên lâm sàng, người hướng dẫn và phác đồ cập nhật trước khi áp dụng trên người bệnh thực tế.";

export const SAMPLE_CASES: SampleCase[] = [
  {
    id: "pneumonia-elderly",
    specialty: "Nội hô hấp",
    title: "Viêm phổi cộng đồng mức độ trung bình",
    summary: "Bệnh nhân nam 68 tuổi sốt cao, khó thở nhẹ khi gắng sức, ho đờm vàng đặc và SpO₂ giảm nhẹ.",
    difficulty: "Cơ bản",
    patient: {
      age: "68",
      gender: "Nam",
      medicalDiagnosis: "Viêm phổi cộng đồng mức độ trung bình (CRB-65: 2 điểm)",
      vitals: {
        pulse: "108",
        temperature: "38.8",
        bloodPressureSys: "135",
        bloodPressureDia: "82",
        respiratoryRate: "26",
        spo2: "92",
        painScore: "4",
      },
      symptoms:
        "Bệnh nhân tỉnh, tiếp xúc được nhưng mệt mỏi. Ho nhiều, khạc đờm vàng đặc khó tống xuất. Khó thở nhẹ tăng lên khi ngồi dậy hoặc đi lại, co kéo nhẹ cơ hô hấp phụ. Đau tức vùng ngực phải khi ho sâu. Nghe phổi có ran ẩm, ran nổ đáy phổi phải. Môi khô, ăn uống kém 2 ngày nay.",
      additionalHistory:
        "Tiền sử tăng huyết áp 8 năm đang dùng thuốc đều, hút thuốc lá 30 gói-năm (đã bỏ 2 năm). Chưa ghi nhận dị ứng thuốc.",
    },
  },
  {
    id: "heart-failure",
    specialty: "Tim mạch",
    title: "Suy tim sung huyết mất bù cấp",
    summary: "Bệnh nhân nữ 72 tuổi khó thở phải ngồi, phù hai chi dưới, tĩnh mạch cổ nổi và mệt nhiều.",
    difficulty: "Trung bình",
    patient: {
      age: "72",
      gender: "Nữ",
      medicalDiagnosis: "Suy tim mạn EF giảm (32%) đợt mất bù cấp, NYHA III–IV",
      vitals: {
        pulse: "112",
        temperature: "36.7",
        bloodPressureSys: "152",
        bloodPressureDia: "94",
        respiratoryRate: "28",
        spo2: "90",
        painScore: "2",
      },
      symptoms:
        "Bệnh nhân khó thở liên tục, tăng nặng khi nằm đầu bằng nên phải kê cao 3 gối để ngủ (khó thở tư thế). Phù mềm ấn lõm hai chi dưới đến giữa cẳng chân, nặng mi mắt buổi sáng. Cân nặng tăng 3 kg trong 5 ngày qua. Tĩnh mạch cổ nổi tư thế 45 độ, nghe phổi ran ẩm hai đáy, tiểu ít hơn bình thường (~500 ml/12 giờ). Lo lắng, mất ngủ về đêm.",
      additionalHistory:
        "Tiền sử bệnh mạch vành đặt stent cách đây 3 năm, đái tháo đường týp 2. Tự ý ăn mặn hơn và quên thuốc lợi tiểu 4 ngày nay. Không dị ứng thuốc.",
    },
  },
  {
    id: "diabetic-foot",
    specialty: "Nội tiết",
    title: "Đái tháo đường týp 2 biến chứng loét bàn chân",
    summary: "Bệnh nhân nam 59 tuổi có vết loét gan bàn chân phải rỉ dịch đục, tê bì đầu chi và đường huyết cao.",
    difficulty: "Trung bình",
    patient: {
      age: "59",
      gender: "Nam",
      medicalDiagnosis: "Đái tháo đường týp 2 kiểm soát kém, loét bàn chân phải nhiễm trùng (Wagner độ 2)",
      vitals: {
        pulse: "96",
        temperature: "37.9",
        bloodPressureSys: "144",
        bloodPressureDia: "88",
        respiratoryRate: "20",
        spo2: "97",
        painScore: "5",
      },
      symptoms:
        "Vết loét mặt dưới ngón I bàn chân phải kích thước 2,5 × 3 cm, bờ đỏ sưng nhẹ, đáy còn giả mạc vàng, tiết dịch đục mùi hôi nhẹ. Bệnh nhân giảm cảm giác đau-chạm nhẹ ở hai bàn chân, hay tê bì về đêm. Khát nước nhiều, tiểu nhiều, mệt mỏi. Đường huyết mao mạch trước ăn sáng ghi nhận 16,4 mmol/L. Lo lắng về nguy cơ cắt cụt chi.",
      additionalHistory:
        "Mắc đái tháo đường týp 2 khoảng 11 năm, tuân thủ ăn kiêng chưa tốt, thường xuyên đi chân trần trong nhà. Dị ứng nhẹ với Penicillin (nổi mẩn da).",
    },
  },
  {
    id: "postop-appendectomy",
    specialty: "Ngoại tiêu hóa",
    title: "Hậu phẫu cắt ruột thừa nội soi ngày thứ 1",
    summary: "Bệnh nhân nữ 24 tuổi đau vết mổ mức độ trung bình, buồn nôn nhẹ, chưa trung tiện sau phẫu thuật.",
    difficulty: "Cơ bản",
    patient: {
      age: "24",
      gender: "Nữ",
      medicalDiagnosis: "Hậu phẫu ngày 1 cắt ruột thừa nội soi do viêm ruột thừa cấp",
      vitals: {
        pulse: "92",
        temperature: "37.3",
        bloodPressureSys: "112",
        bloodPressureDia: "70",
        respiratoryRate: "20",
        spo2: "98",
        painScore: "6",
      },
      symptoms:
        "Bệnh nhân tỉnh táo, còn đau vùng lỗ trocar quanh rốn và hố chậu phải (VAS 6/10 khi cử động hoặc ho), băng vết mổ khô sạch không thấm dịch. Cảm giác buồn nôn nhẹ, bụng chướng nhẹ, chưa trung tiện, chưa đi tiểu lại lần 2 trong ca (nước tiểu vàng trong). Ngại xoay trở và sợ đứng dậy đi lại vì đau.",
      additionalHistory:
        "Không có bệnh nền nội khoa. Đã mổ cách đây 16 giờ, đang truyền dịch duy trì và dùng giảm đau theo y lệnh. Không tiền sử dị ứng.",
    },
  },
  {
    id: "pediatric-diarrhea",
    specialty: "Nhi khoa",
    title: "Tiêu chảy cấp mất nước mức độ vừa ở trẻ nhỏ",
    summary: "Trẻ nam 3 tuổi đi ngoài phân lỏng nhiều lần, nôn ói, khát nước và dấu hiệu mất nước rõ.",
    difficulty: "Nâng cao",
    patient: {
      age: "3",
      gender: "Nam",
      medicalDiagnosis: "Tiêu chảy cấp có mất nước mức độ trung bình (theo dõi Rotavirus)",
      vitals: {
        pulse: "136",
        temperature: "38.2",
        bloodPressureSys: "88",
        bloodPressureDia: "56",
        respiratoryRate: "32",
        spo2: "97",
        painScore: "3",
      },
      symptoms:
        "Trẻ quấy khóc, bứt rứt, khát nước đòi uống liên tục. Đi ngoài phân lỏng toàn nước 8 lần/24 giờ, không nhầy máu; nôn 3 lần sau ăn. Mắt trũng nhẹ, môi khô, nếp véo da bụng mất chậm khoảng 2 giây. Tiểu ít (tã khô 6 giờ nay). Cân nặng 13 kg.",
      additionalHistory:
        "Chưa tiêm vắc xin Rotavirus đầy đủ. Mẹ trẻ rất lo lắng và chưa rõ cách pha gói Oresol đúng tỉ lệ.",
    },
  },
  {
    id: "copd-exacerbation",
    specialty: "Nội hô hấp",
    title: "Đợt cấp COPD mức độ nặng",
    summary: "Bệnh nhân nam 70 tuổi khó thở tăng nhiều, thở rít, khạc đờm xanh đặc và SpO₂ thấp.",
    difficulty: "Nâng cao",
    patient: {
      age: "70",
      gender: "Nam",
      medicalDiagnosis: "Đợt cấp bệnh phổi tắc nghẽn mạn tính (COPD) bội nhiễm",
      vitals: {
        pulse: "118",
        temperature: "37.8",
        bloodPressureSys: "148",
        bloodPressureDia: "86",
        respiratoryRate: "30",
        spo2: "87",
        painScore: "2",
      },
      symptoms:
        "Bệnh nhân ngồi cúi người ra trước để thở, khó thở thì thở ra kéo dài, nói câu ngắn ngắt quãng. Ho khạc đờm xanh đặc số lượng tăng. Nghe phổi rì rào phế nang giảm, nhiều ran rít, ran ngáy lan tỏa hai phế trường. Đổ mồ hôi nhẹ, bồn chồn lo lắng. Lồng ngực hình thùng.",
      additionalHistory:
        "Chẩn đoán COPD GOLD C cách đây 6 năm, mục tiêu SpO₂ thường quy 88–92%. Còn sử dụng thuốc lá thỉnh thoảng. Chưa ghi nhận dị ứng thuốc.",
    },
  },
];
