import { GoogleGenAI, Type } from "@google/genai";
import { ControlType, MotorBrand, QuoteRecord, SlatType } from "../types";

// Helper to convert file to base64
export const fileToGenerativePart = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeQuoteImage = async (base64Image: string, apiKey: string): Promise<QuoteRecord[]> => {
  try {
    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
      You are an expert at analyzing Turkish construction price quotes (Fatih Panjur etc.).
      Analyze the provided image of a price quote.
      
      CRITICAL ANALYSIS RULES:
      1. **Motor Brand**: Look for "Mosel" or "Somfy". 
      2. **Control Type**: 
         - If text contains "RTS", "Kendinden Alıcılı", "Uzaktan Kumanda", "Alıcılı Motor" -> set controlType to "Remote".
         - If text contains "Buton", "Anahtar" -> set controlType to "Switch".
      3. **Box (Kutu)**: 
         - Look for "Toplama Kutusu", "205 lik", "165 lik", "300 lük". If found, hasBox is TRUE and extract size.
         - If text says "Kutusuz", "Detay", or box items are missing, hasBox is FALSE.
      4. **Slat Type**: "55 mm" or "77 mm".
      
      Return a JSON array where each object contains:
      - date: string (YYYY-MM-DD format)
      - totalM2: number (Total square meters)
      - totalPriceEuro: number (Cash/Peşin price preferred)
      - motorBrand: string (Enum: "Mosel", "Somfy", "Manuel/Yok")
      - slatType: string (Enum: "55mm", "77mm")
      - hasBox: boolean (true/false)
      - boxSize: string (e.g. "205", "300", null if no box)
      - controlType: string (Enum: "Remote", "Switch")
      - description: string (Short description)

      If the document compares two options (e.g. "Somfy Olursa", "Mosel Olursa"), treat them as two separate records.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", // Fast model for OCR/Analysis
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: base64Image } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              date: { type: Type.STRING },
              totalM2: { type: Type.NUMBER },
              totalPriceEuro: { type: Type.NUMBER },
              motorBrand: { type: Type.STRING },
              slatType: { type: Type.STRING },
              hasBox: { type: Type.BOOLEAN },
              boxSize: { type: Type.STRING },
              controlType: { type: Type.STRING },
              description: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    const rawData = JSON.parse(text);

    // Map raw data to our internal types with validation
    return rawData.map((item: any) => {
      let mBrand = MotorBrand.Mosel; // Default
      if (item.motorBrand?.toLowerCase().includes('somfy')) mBrand = MotorBrand.Somfy;
      if (item.motorBrand?.toLowerCase().includes('manuel')) mBrand = MotorBrand.Manual;

      let sType = SlatType.Lamel55; // Default
      if (item.slatType?.includes('77')) sType = SlatType.Lamel77;

      let cType = ControlType.Unknown;
      if (item.controlType === 'Remote') cType = ControlType.Remote;
      if (item.controlType === 'Switch') cType = ControlType.Switch;

      // Fallback inference if AI missed strict enum but description has clues
      if (cType === ControlType.Unknown) {
        const desc = (item.description || "").toLowerCase();
        if (desc.includes("rts") || desc.includes("alıcı") || desc.includes("kumanda")) cType = ControlType.Remote;
      }

      // Box logic
      const hasBox = item.hasBox !== undefined ? item.hasBox : true;

      return {
        id: crypto.randomUUID(),
        date: item.date || new Date().toISOString().split('T')[0],
        totalM2: item.totalM2 || 0,
        totalPriceEuro: item.totalPriceEuro || 0,
        unitPriceEuro: (item.totalPriceEuro || 0) / (item.totalM2 || 1),
        motorBrand: mBrand,
        slatType: sType,
        hasBox: hasBox,
        boxSize: item.boxSize || (hasBox ? (sType === SlatType.Lamel77 ? "300" : "205") : undefined),
        controlType: cType,
        description: item.description || "Uploaded Quote"
      };
    });

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    throw error;
  }
};