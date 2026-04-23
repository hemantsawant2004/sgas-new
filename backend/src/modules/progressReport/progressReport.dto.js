"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPdfBufferFromDataUrl = exports.reviewProgressReportSchema = exports.createProgressReportSchema = void 0;
const zod_1 = require("zod");
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const pdfBase64Schema = zod_1.z
    .string()
    .refine((value) => /^data:application\/pdf;base64,/i.test(value), "Only PDF files are allowed.");
exports.createProgressReportSchema = zod_1.z.object({
    projectId: zod_1.z.coerce.number().int().positive(),
    phase: zod_1.z.coerce.number().int().min(1).max(5),
    title: zod_1.z.string().min(3, "Title is required."),
    summary: zod_1.z.string().min(10, "Summary must be at least 10 characters."),
    documentName: zod_1.z
        .string()
        .min(1, "Document name is required.")
        .regex(/\.pdf$/i, "Document must be a PDF."),
    documentData: pdfBase64Schema,
});
exports.reviewProgressReportSchema = zod_1.z.object({
    remark: zod_1.z.string().min(3, "Remark is required."),
    status: zod_1.z.enum(["needs_changes", "completed"]),
});
const getPdfBufferFromDataUrl = (documentData) => {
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
exports.getPdfBufferFromDataUrl = getPdfBufferFromDataUrl;
