
import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function translateText(text: string): Promise<string> {
  try {
    const prompt = `
    請將以下文字翻譯成台灣人習慣使用的繁體中文口語。
    請不要添加任何原始文字中不存在的額外解釋、評論或標題。
    你的回答應該只有翻譯後的純文字，不要包含 "翻譯結果：" 或類似的前綴。

    原始文字：
    """
    ${text}
    """
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const translatedText = response.text;
    return translatedText.trim();
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to translate text.");
  }
}
