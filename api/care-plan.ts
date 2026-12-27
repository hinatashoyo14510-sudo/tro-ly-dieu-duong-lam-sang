mục tiêu ngắn hạn, dài hạn và các nhóm can thiệp.
`;

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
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
    return res.status(200).json({ carePlan: parsed });
  } catch (error) {
    console.error("Care plan generation failed", error);
    return res.status(500).json({
      error: "Không thể tạo kế hoạch chăm sóc lúc này. Vui lòng thử lại."
    });
  }
}
