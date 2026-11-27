import "dotenv/config";
import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";

const PORT = Number(process.env.PORT) || 3000;

interface GenerateQuestionsBody {
  grade?: number;
  topic?: string;
  subtopic?: string;
  difficulty?: string;
  count?: number;
}

const VALID_TOPICS = ["Cəbr", "Həndəsə", "Statistika", "Ədədlər"] as const;
const VALID_DIFFICULTIES = ["Asan", "Orta", "Çətin"] as const;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/generate-questions", async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error: "GEMINI_API_KEY konfiqurasiya edilməyib. AI Studio Settings > Secrets bölməsindən açarı yoxlayın.",
      });
      return;
    }

    const body = (req.body ?? {}) as GenerateQuestionsBody;
    const grade = Number(body.grade);
    const count = Number(body.count);
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    const subtopic = typeof body.subtopic === "string" ? body.subtopic.trim() : "";
    const difficulty = typeof body.difficulty === "string" ? body.difficulty.trim() : "Orta";

    if (!Number.isInteger(grade) || grade < 5 || grade > 11) {
      res.status(400).json({ error: "Sinif 5 ilə 11 arasında tam ədəd olmalıdır." });
      return;
    }

    if (!Number.isInteger(count) || count < 1 || count > 10) {
      res.status(400).json({ error: "Sual sayı 1 ilə 10 arasında olmalıdır." });
      return;
    }

    const resolvedTopic = VALID_TOPICS.includes(topic as (typeof VALID_TOPICS)[number])
      ? topic
      : "Cəbr";
    const resolvedDifficulty = VALID_DIFFICULTIES.includes(
      difficulty as (typeof VALID_DIFFICULTIES)[number]
    )
      ? difficulty
      : "Orta";

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const subtopicClause = subtopic
      ? `Xüsusi alt-mövzu fokusunu saxla: "${subtopic}".`
      : `Sinif proqramına uyğun aktual ${resolvedTopic} alt-mövzularını seç.`;

    const prompt = [
      `Azərbaycan dili riyaziyyat kurikulumuna (5-11-ci sinif) tam uyğun ${count} ədəd test sualı hazırla.`,
      `Sinif: ${grade}-ci sinif.`,
      `Əsas bölmə: ${resolvedTopic}.`,
      `Çətinlik səviyyəsi: ${resolvedDifficulty}.`,
      subtopicClause,
      "Hər sualın riyazi hesablaması 100% dəqiq olmalıdır.",
      "Riyazi ifadələr üçün aydın Unicode simvolları istifadə et (məsələn: x², √16, π, °, ≤, ≥, ≠, ½).",
      "Hər sual üçün tam 4 fərqli cavab variantı və 0-dan 3-ə qədər düzgün cavab indeksi (correctIndex) ver.",
      "İzah (explanation) hissəsində şagird üçün addım-addım qısa və aydın həll yolunu Azərbaycan dilində yaz.",
    ].join("\n");

    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "Sən Azərbaycan məktəbləri üçün peşəkar riyaziyyat müəllimi və test tərtibatçısısan. Yalnız tələb olunan JSON sxeminə uyğun, riyazi cəhətdən qüsursuz və təbii Azərbaycan dilində suallar yarat.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    text: {
                      type: Type.STRING,
                      description: "Azərbaycan dilində riyaziyyat sualının mətni.",
                    },
                    subtopic: {
                      type: Type.STRING,
                      description: "Məsələn: Kvadrat tənliklər, Pifaqor teoremi, Faizlər.",
                    },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Tam 4 ədəd fərqli cavab variantı.",
                    },
                    correctIndex: {
                      type: Type.INTEGER,
                      description: "Düzgün cavabın 0, 1, 2 və ya 3 indeksi.",
                    },
                    explanation: {
                      type: Type.STRING,
                      description: "Addım-addım həll yolu Azərbaycan dilində.",
                    },
                  },
                  required: ["text", "subtopic", "options", "correctIndex", "explanation"],
                },
              },
            },
            required: ["questions"],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        res.status(502).json({ error: "Gemini API boş cavab qaytardı. Yenidən cəhd edin." });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        questions?: Array<{
          text?: string;
          subtopic?: string;
          options?: string[];
          correctIndex?: number;
          explanation?: string;
        }>;
      };

      const sanitized = (parsed.questions ?? [])
        .filter(
          (q) =>
            typeof q.text === "string" &&
            q.text.trim().length > 0 &&
            Array.isArray(q.options) &&
            q.options.length === 4 &&
            typeof q.correctIndex === "number" &&
            q.correctIndex >= 0 &&
            q.correctIndex <= 3
        )
        .slice(0, count)
        .map((q, index) => ({
          id: `ai-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
          grade,
          topic: resolvedTopic,
          subtopic: (q.subtopic ?? subtopic) || resolvedTopic,
          difficulty: resolvedDifficulty,
          text: q.text!.trim(),
          options: q.options!.map((opt) => String(opt).trim()),
          correctIndex: q.correctIndex!,
          explanation:
            typeof q.explanation === "string" && q.explanation.trim().length > 0
              ? q.explanation.trim()
              : "Düzgün cavab verilmiş şərtlərə əsasən hesablanır.",
          source: "ai" as const,
        }));

      if (sanitized.length === 0) {
        res.status(502).json({
          error: "Yaradılmış suallar tələb olunan formata uyğun gəlmədi. Yenidən cəhd edin.",
        });
        return;
      }

      res.json({ questions: sanitized });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Naməlum server xətası";
      console.error("Gemini generate-questions error:", err);
      res.status(502).json({
        error: `AI sual generasiyası zamanı xəta baş verdi: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Agilli Test server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
