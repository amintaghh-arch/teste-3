import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Document, Packer, Paragraph, TextRun } from "docx";

export async function GET(req: NextRequest) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifie." }, { status: 401 });

  const cvId = req.nextUrl.searchParams.get("cvId");
  const format = req.nextUrl.searchParams.get("format") || "pdf";

  const db = readDB();
  const cv = db.cvs.find((c) => c.id === cvId && c.userId === user.id);
  if (!cv) return NextResponse.json({ error: "CV introuvable." }, { status: 404 });

  const lines = cv.rawText.split("\n");

  if (format === "docx") {
    const doc = new Document({
      sections: [
        {
          children: lines.map(
            (line) => new Paragraph({ children: [new TextRun(line || " ")] })
          ),
        },
      ],
    });
    const buffer = await Packer.toBuffer(doc);
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${cv.title.replace(/\.[^.]+$/, "")}.docx"`,
      },
    });
  }

  // PDF export
  const pdfDoc = await PDFDocument.create();
  let page = pdfDoc.addPage([595.28, 841.89]); // A4
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSize = 11;
  const margin = 50;
  let y = page.getHeight() - margin;

  for (const rawLine of lines) {
    const wrapped = wrapText(rawLine, font, fontSize, page.getWidth() - margin * 2);
    for (const line of wrapped) {
      if (y < margin) {
        page = pdfDoc.addPage([595.28, 841.89]);
        y = page.getHeight() - margin;
      }
      page.drawText(line, { x: margin, y, size: fontSize, font, color: rgb(0.05, 0.05, 0.05) });
      y -= fontSize + 4;
    }
  }

  const pdfBytes = await pdfDoc.save();
  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${cv.title.replace(/\.[^.]+$/, "")}.pdf"`,
    },
  });
}

function wrapText(text: string, font: any, fontSize: number, maxWidth: number): string[] {
  if (!text) return [""];
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(test, fontSize) > maxWidth) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}
