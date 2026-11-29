import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { requireLabelAdmin } from "@/lib/label-auth";
import { storeGeneratedLabelFile } from "@/lib/label-file-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    await requireLabelAdmin();

    const body = (await req.json().catch(() => ({}))) as { topic?: unknown };
    const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 500) : "";

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API is not configured." }, { status: 503 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const systemInstruction = `You are the content strategist for KAM DRIDI, a cinematic melodic hard rock artist.
Create one strong vertical social-post concept.
Return a JSON object with exactly two string fields:
1. "script": a concise 15-20 second spoken script with a strong hook. No stage directions and no claims that content is viral or guaranteed to perform.
2. "imagePrompt": a detailed prompt for a 9:16 cinematic rock visual. Do not request a real-person likeness unless the user explicitly supplied one in the topic.
Output raw JSON only.`;

    const userPrompt = topic
      ? `Create a social-post concept about: ${topic}`
      : "Create a social-post concept about KAM DRIDI's music or the Echoes Unearthed universe.";

    async function generate(modelName: string) {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        systemInstruction: { role: "system", parts: [{ text: systemInstruction }] },
        generationConfig: { responseMimeType: "application/json" }
      });
      return result.response.text();
    }

    let responseText = "";
    try {
      responseText = await generate("gemini-flash-latest");
    } catch (primaryError) {
      console.warn("[Content Factory] Primary Gemini model failed; using fallback.", primaryError);
      responseText = await generate("gemini-2.5-flash");
    }

    const data = JSON.parse(responseText) as { script?: unknown; imagePrompt?: unknown };
    const script = typeof data.script === "string" ? data.script.trim() : "";
    const imagePrompt = typeof data.imagePrompt === "string" ? data.imagePrompt.trim() : "";
    if (!script || !imagePrompt) {
      throw new Error("The content model returned an incomplete result.");
    }

    const prompt = encodeURIComponent(`${imagePrompt}, highly detailed, cinematic lighting, vertical 9:16`);
    const seed = Math.floor(Math.random() * 1_000_000);
    const sourceUrl = `https://image.pollinations.ai/prompt/${prompt}?width=1080&height=1920&nologo=true&seed=${seed}`;
    const imageResponse = await fetch(sourceUrl, {
      headers: { Accept: "image/*" },
      cache: "no-store",
      signal: AbortSignal.timeout(30_000)
    });

    if (!imageResponse.ok) {
      throw new Error(`Image generation failed with HTTP ${imageResponse.status}.`);
    }

    const contentType = imageResponse.headers.get("content-type")?.split(";")[0] || "image/jpeg";
    if (!contentType.startsWith("image/")) {
      throw new Error("Image generator returned a non-image response.");
    }

    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
    if (!imageBuffer.length) {
      throw new Error("Image generator returned an empty asset.");
    }

    const extension = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
    const stored = await storeGeneratedLabelFile({
      fileName: `content-factory-${Date.now()}.${extension}`,
      contentType,
      body: imageBuffer,
      folder: "attachments"
    });

    if (!stored.url) {
      throw new Error("Generated image could not be persisted.");
    }

    return NextResponse.json({
      script,
      imageUrl: stored.url,
      generation: {
        script: "Gemini",
        image: "Pollinations + Vercel Blob",
        voicePreview: "Browser speech synthesis"
      }
    });
  } catch (error) {
    console.error("[Content Factory] Error:", error);
    const message = error instanceof Error ? error.message : "Content generation failed.";
    const status = /login|required|access|unauthor/i.test(message) ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
