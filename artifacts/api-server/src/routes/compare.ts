import { Router, type IRouter } from "express";
import multer from "multer";
import { diffLines } from "diff";
import mammoth from "mammoth";
import PDFParser from "pdf2json";
import type { CompareResult, DiffSegment } from "@workspace/api-zod";

const router: IRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

function extractPdfText(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const parser = new PDFParser(null, 1);
    parser.on("pdfParser_dataError", (err: { parserError: Error }) => reject(err.parserError));
    parser.on("pdfParser_dataReady", () => {
      const text = (parser as any).getRawTextContent() as string;
      resolve(text);
    });
    parser.parseBuffer(buffer);
  });
}

async function extractText(buffer: Buffer, originalname: string): Promise<string> {
  const ext = originalname.toLowerCase().split(".").pop();
  if (ext === "pdf") {
    return extractPdfText(buffer);
  } else if (ext === "docx" || ext === "doc") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
  throw new Error(`Unsupported file type: ${ext}. Please upload PDF or DOCX files.`);
}

function buildSegments(diffResult: ReturnType<typeof diffLines>, isLeft: boolean): DiffSegment[] {
  const segments: DiffSegment[] = [];
  let lineNumber = 1;

  for (const part of diffResult) {
    const partLines = part.value.split("\n");
    if (partLines[partLines.length - 1] === "") partLines.pop();

    if (part.removed) {
      if (isLeft) {
        for (const line of partLines) {
          segments.push({ type: "removed", text: line, lineNumber: lineNumber++ });
        }
      }
    } else if (part.added) {
      if (!isLeft) {
        for (const line of partLines) {
          segments.push({ type: "added", text: line, lineNumber: lineNumber++ });
        }
      }
    } else {
      for (const line of partLines) {
        segments.push({ type: "equal", text: line, lineNumber: lineNumber++ });
      }
    }
  }

  return segments;
}

router.post(
  "/compare",
  upload.fields([
    { name: "file1", maxCount: 1 },
    { name: "file2", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const files = req.files as Record<string, Express.Multer.File[]>;
      const file1 = files?.["file1"]?.[0];
      const file2 = files?.["file2"]?.[0];

      if (!file1 || !file2) {
        res.status(400).json({ error: "Both file1 and file2 are required" });
        return;
      }

      const [text1, text2] = await Promise.all([
        extractText(file1.buffer, file1.originalname),
        extractText(file2.buffer, file2.originalname),
      ]);

      const diffResult = diffLines(text1, text2);

      const leftSegments = buildSegments(diffResult, true);
      const rightSegments = buildSegments(diffResult, false);

      const stats = {
        totalLines: Math.max(leftSegments.length, rightSegments.length),
        addedLines: rightSegments.filter((s) => s.type === "added").length,
        removedLines: leftSegments.filter((s) => s.type === "removed").length,
        changedLines: 0,
        equalLines: leftSegments.filter((s) => s.type === "equal").length,
      };

      const result: CompareResult = {
        left: { fileName: file1.originalname, segments: leftSegments },
        right: { fileName: file2.originalname, segments: rightSegments },
        stats,
      };

      res.json(result);
    } catch (err: unknown) {
      req.log.error({ err }, "Error comparing documents");
      const message = err instanceof Error ? err.message : "Unknown error";
      res.status(500).json({ error: message });
    }
  }
);

export default router;
