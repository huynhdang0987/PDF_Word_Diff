import { Router, type IRouter } from "express";
import { SummarizeComparisonBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/summarize", async (req, res) => {
  try {
    const { openai } = await import("@workspace/integrations-openai-ai-server");
    const body = SummarizeComparisonBody.parse(req.body);

    const addedPreview = body.addedSamples.slice(0, 10).join("\n");
    const removedPreview = body.removedSamples.slice(0, 10).join("\n");

    const prompt = `You are a document comparison expert. Analyze the following differences between two documents and provide a clear, concise summary in Vietnamese.

Documents compared:
- Original: "${body.leftFileName}"
- Modified: "${body.rightFileName}"

Statistics:
- Lines added: ${body.addedLines}
- Lines removed: ${body.removedLines}  
- Lines unchanged: ${body.equalLines}

Sample of added content:
${addedPreview || "(none)"}

Sample of removed content:
${removedPreview || "(none)"}

Please provide:
1. A brief overview of what changed (1-2 sentences)
2. Key additions (bullet points)
3. Key removals (bullet points)
4. Overall assessment of the changes

Write your response in Vietnamese.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [{ role: "user", content: prompt }],
    });

    const summary = completion.choices[0]?.message?.content ?? "Không thể tạo tóm tắt.";
    res.json({ summary });
  } catch (err: unknown) {
    req.log.error({ err }, "Error generating summary");
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: message });
  }
});

export default router;
