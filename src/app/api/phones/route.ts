
import ExcelJS from "exceljs";
import path from "path";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const workbook = new ExcelJS.Workbook();

    const filePath = path.join(
      process.cwd(),
      "data",
      "phones.xlsx"
    );

    await workbook.xlsx.readFile(filePath);

    const worksheet = workbook.getWorksheet("Phones");

    if (!worksheet) {
      return NextResponse.json(
        { error: "Phones worksheet not found." },
        { status: 404 }
      );
    }

    const headers = worksheet.getRow(1).values as unknown[];
    const phones: Record<string, unknown>[] = [];

    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
      const values = worksheet.getRow(rowNumber).values as unknown[];
      const phone: Record<string, unknown> = {};

      for (let column = 1; column < headers.length; column++) {
        const header = headers[column];

        if (typeof header === "string") {
          phone[header] = values[column] ?? null;
        }
      }

      if (phone.phone_name) {
        phones.push(phone);
      }
    }

    return NextResponse.json(phones);
  } catch (error) {
    console.error("Excel reading error:", error);

    return NextResponse.json(
      { error: "Could not read the smartphone Excel file." },
      { status: 500 }
    );
  }
}
