
import { GoogleGenAI } from "@google/genai";
import ExcelJS from "exceljs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";


const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const filePath = path.join(process.cwd(), "data", "phones.xlsx");

// Prevent simultaneous requests from writing to the workbook together.
let writeQueue: Promise<void> = Promise.resolve();

const phoneFields = [
  "phone_name",
  "brand",
  "launch_year",
  "ip_rating",
  "cpu_name",
  "cpu_launch_year",
  "display_type",
  "display_ppi",
  "manufacturer_type",
  "battery_capacity_mah",
  "selfie_camera_af",
  "main_sensor_size",
  "ultrawide_sensor_size",
  "telephoto_sensor_size",
  "telephoto2_sensor_size",
];

async function researchPhone(phoneName: string) {
  const prompt = `
Research the smartphone "${phoneName}" using Google Search.

Find accurate specifications using reliable sources, preferably
the manufacturer's official website and reputable smartphone
specification databases.

Return ONLY a valid JSON object with these exact fields:

${phoneFields.map((field) => `"${field}"`).join(", ")}

Rules:
- phone_name: exact official smartphone model name.
- brand: manufacturer brand.
- launch_year: year the phone was launched.
- ip_rating: official IP rating, such as IP68, or null.
- cpu_name: complete processor name, or null.
- cpu_launch_year: processor launch year, or null.
- display_type: display technology, such as AMOLED or OLED.
- display_ppi: display pixel density as a number, or null.
- manufacturer_type: "Apple" for Apple phones, otherwise "Other".
- battery_capacity_mah: battery capacity in mAh, or null.
- selfie_camera_af: "Yes", "No", or null.
- Camera sensor fields: sensor optical format as a fraction,
  such as "1/1.3", or null.
- telephoto2_sensor_size: second telephoto/periscope sensor,
  or null if there is only one.
- Do not guess or invent specifications.
- Use null for information you cannot verify.
- Do not include Markdown or explanations.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const text = response.text;

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  const cleaned = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleaned);
}

async function findPhone(phoneName: string) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const worksheet = workbook.getWorksheet("Phones");

  if (!worksheet) {
    throw new Error("Phones worksheet not found.");
  }

  const headers = worksheet.getRow(1).values as unknown[];

  for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
    const row = worksheet.getRow(rowNumber);
    const nameColumn = headers.findIndex(
      (header) => header === "phone_name"
    );

    const existingName = row.getCell(nameColumn).value;

    if (
      typeof existingName === "string" &&
      existingName.trim().toLowerCase() === phoneName.trim().toLowerCase()
    ) {
      const phone: Record<string, unknown> = {};

      for (let column = 1; column < headers.length; column++) {
        const header = headers[column];

        if (typeof header === "string") {
          phone[header] = row.getCell(column).value ?? null;
        }
      }

      return phone;
    }
  }

  return null;
}

async function addPhoneToExcel(phone: Record<string, unknown>) {
  const operation = writeQueue.then(async () => {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);

    const worksheet = workbook.getWorksheet("Phones");

    if (!worksheet) {
      throw new Error("Phones worksheet not found.");
    }

    const headers = worksheet.getRow(1).values as unknown[];
    const nameColumn = headers.findIndex(
      (header) => header === "phone_name"
    );

    if (nameColumn < 1) {
      throw new Error("phone_name column is missing.");
    }

    // Check again in case another request added this phone.
    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
      const existingName = worksheet.getRow(rowNumber).getCell(nameColumn).value;

      if (
        typeof existingName === "string" &&
        existingName.trim().toLowerCase() ===
          String(phone.phone_name).trim().toLowerCase()
      ) {
        return;
      }
    }

    const newRow = worksheet.addRow([]);

    for (let column = 1; column < headers.length; column++) {
      const header = headers[column];

      if (typeof header === "string") {
        const value = phone[header];

        newRow.getCell(column).value =
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean"
            ? value
            : null;
      }
    }

    await workbook.xlsx.writeFile(filePath);
  });

  writeQueue = operation.then(() => undefined, () => undefined);

  await operation;
}

export async function POST(request: NextRequest) {
  try {
    const { phoneName } = await request.json();

    if (typeof phoneName !== "string" || !phoneName.trim()) {
      return NextResponse.json(
        { error: "Please provide a smartphone name." },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key is missing.");
    }

    // First check the existing Excel database.
    const existingPhone = await findPhone(phoneName);

    if (existingPhone) {
      return NextResponse.json({
        success: true,
        source: "excel",
        phone: existingPhone,
      });
    }

    // Research the phone if it is not in Excel.
    const researchedPhone = await researchPhone(phoneName);

    if (
      !researchedPhone.phone_name ||
      !researchedPhone.brand ||
      String(researchedPhone.phone_name).toLowerCase().includes("unknown")
    ) {
      return NextResponse.json(
        { error: "Could not reliably identify this smartphone." },
        { status: 422 }
      );
    }

    // Keep only fields that exist in our Excel schema.
    const phone: Record<string, unknown> = {};

    for (const field of phoneFields) {
      phone[field] = researchedPhone[field] ?? null;
    }

    await addPhoneToExcel(phone);

    // Return the saved record.
    const savedPhone = await findPhone(String(phone.phone_name));

    return NextResponse.json({
      success: true,
      source: "internet",
      phone: savedPhone,
    });
  } catch (error) {
    console.error("Phone search error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong while researching the phone.",
      },
      { status: 500 }
    );
  }
}
