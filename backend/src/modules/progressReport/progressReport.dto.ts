import { z } from "zod";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

const pdfBase64Schema = z
  .string()
  .refine(
    (value) => /^data:application\/pdf;base64,/i.test(value),
    "Only PDF files are allowed."
  );

export const createProgressReportSchema = z.object({
  projectId: z.coerce.number().int().positive(),
  phase: z.coerce.number().int().min(1).max(5),
  title: z.string().min(3, "Title is required."),
  summary: z.string().min(10, "Summary must be at least 10 characters."),
  documentName: z
    .string()
    .min(1, "Document name is required.")
    .regex(/\.pdf$/i, "Document must be a PDF."),
  documentData: pdfBase64Schema,
});

export const reviewProgressReportSchema = z.object({
  remark: z.string().min(3, "Remark is required."),
  status: z.enum(["needs_changes", "completed"]),
});

export type CreateProgressReportDto = z.infer<
  typeof createProgressReportSchema
>;
export type ReviewProgressReportDto = z.infer<
  typeof reviewProgressReportSchema
>;

export const getPdfBufferFromDataUrl = (documentData: string) => {
  const base64Payload = documentData.replace(/^data:application\/pdf;base64,/i, "");
  const buffer = Buffer.from(base64Payload, "base64");

  if (!buffer.length) {
    throw new Error("Uploaded PDF is empty.");
  }

  if (buffer.byteLength > MAX_FILE_SIZE_BYTES) {
    throw new Error("Uploaded PDF must be 10MB or smaller.");
  }

  return buffer;
};
