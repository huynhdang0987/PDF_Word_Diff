import { Router, type IRouter } from "express";
import multer from "multer";
import { diffLines } from "diff";
import mammoth from "mammoth";
import PDFParser from "pdf2json";
import type { CompareResult, DiffCell, DiffRow } from "@workspace/api-zod";

const router: IRouter = Router();

const defaultMaxFileMb = 100;
const maxFileMb = (() => {
  const raw = process.env["COMPARE_MAX_FILE_MB"];
  if (raw == null || raw === "") return defaultMaxFileMb;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : defaultMaxFileMb;
})();
const maxFileBytes = Math.floor(maxFileMb * 1024 * 1024);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxFileBytes },
});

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

function splitLines(value: string): string[] {
  const lines = value.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

function buildAlignedRows(diffResult: ReturnType<typeof diffLines>): DiffRow[] {
  const rows: DiffRow[] = [];
  let leftLineNum = 1;
  let rightLineNum = 1;
  let i = 0;

  while (i < diffResult.length) {
    const part = diffResult[i];

    if (!part.added && !part.removed) {
      // Equal block — both sides show the same lines, perfectly aligned
      const lines = splitLines(part.value);
      for (const line of lines) {
        const cell: DiffCell = { text: line, type: "equal", lineNumber: 0 };
        rows.push({
          left: { ...cell, lineNumber: leftLineNum++ },
          right: { ...cell, lineNumber: rightLineNum++ },
        });
      }
      i++;
    } else if (part.removed) {
      // Collect consecutive removed then added (change block)
      const removedLines = splitLines(part.value);
      let addedLines: string[] = [];
      i++;
      if (i < diffResult.length && diffResult[i].added) {
        addedLines = splitLines(diffResult[i].value);
        i++;
      }

      // Pair up removed + added line by line
      const maxLen = Math.max(removedLines.length, addedLines.length);
      for (let j = 0; j < maxLen; j++) {
        const left: DiffCell | undefined =
          j < removedLines.length
            ? { text: removedLines[j], type: "removed", lineNumber: leftLineNum++ }
            : undefined;
        const right: DiffCell | undefined =
          j < addedLines.length
            ? { text: addedLines[j], type: "added", lineNumber: rightLineNum++ }
            : undefined;
        rows.push({ left, right });
      }
    } else if (part.added) {
      // Added block with no preceding removed
      const lines = splitLines(part.value);
      for (const line of lines) {
        rows.push({
          right: { text: line, type: "added", lineNumber: rightLineNum++ },
        });
      }
      i++;
    }
  }

  return rows;
}

const parseCompareFiles = upload.fields([
  { name: "file1", maxCount: 1 },
  { name: "file2", maxCount: 1 },
]);

router.post(
  "/compare",
  (req, res, next) => {
    parseCompareFiles(req, res, (err) => {
      if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        res.status(413).json({
          error: `File exceeds the ${maxFileMb} MB limit. Set COMPARE_MAX_FILE_MB to a higher value on the server.`,
        });
        return;
      }
      if (err) {
        next(err);
        return;
      }
      next();
    });
  },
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
      const rows = buildAlignedRows(diffResult);

      const addedLines = rows.filter((r) => r.right?.type === "added").length;
      const removedLines = rows.filter((r) => r.left?.type === "removed").length;
      const equalLines = rows.filter((r) => r.left?.type === "equal").length;

      const result: CompareResult = {
        leftFileName: file1.originalname,
        rightFileName: file2.originalname,
        rows,
        stats: {
          totalLines: rows.length,
          addedLines,
          removedLines,
          changedLines: 0,
          equalLines,
        },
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
