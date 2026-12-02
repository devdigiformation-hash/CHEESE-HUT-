import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { canAccessAdmin, getSessionUser } from "@/lib/auth";
import { buildSalesReport } from "@/lib/db/admin-repository";

function csvCell(value: string | number | boolean | null | undefined): string {
  const raw = String(value ?? "");
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canAccessAdmin(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const format = (searchParams.get("format") || "csv").toLowerCase();
  const from = searchParams.get("from") || undefined;
  const to = searchParams.get("to") || undefined;

  const report = await buildSalesReport(from, to);

  if (format === "xlsx") {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Cheese Hut Portal";
    const summarySheet = wb.addWorksheet("Summary");
    summarySheet.addRow(["Cheese Hut Sales Report", `${report.fromDate} to ${report.toDate}`]);
    summarySheet.addRow(["Total Orders", report.totalOrders]);
    summarySheet.addRow(["Completed Orders", report.completedOrders]);
    summarySheet.addRow(["Canceled Orders", report.canceledOrders]);
    summarySheet.addRow(["Gross Subtotal (PKR)", report.grossSubtotalPkr]);
    summarySheet.addRow(["Discounts (PKR)", report.discountsPkr]);
    summarySheet.addRow(["Delivery Fees (PKR)", report.deliveryFeesPkr]);
    summarySheet.addRow(["Tax (PKR)", report.taxPkr]);
    summarySheet.addRow(["Net Sales (PKR)", report.netSalesPkr]);

    const ordersSheet = wb.addWorksheet("Orders");
    ordersSheet.addRow([
      "Order Number",
      "Date",
      "Customer",
      "Type",
      "Status",
      "Subtotal PKR",
      "Delivery PKR",
      "Discount PKR",
      "Total PKR",
      "Demo",
    ]);
    for (const o of report.orders) {
      ordersSheet.addRow([
        o.orderNumber,
        o.createdAt.slice(0, 19).replace("T", " "),
        o.customerName,
        o.orderType,
        o.status,
        o.subtotalPkr,
        o.deliveryFeePkr,
        o.discountPkr,
        o.totalPkr,
        o.isDemo ? "YES" : "NO",
      ]);
    }

    const buf = await wb.xlsx.writeBuffer();
    return new NextResponse(Buffer.from(buf), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="cheese-hut-sales-${report.fromDate}-to-${report.toDate}.xlsx"`,
      },
    });
  }

  if (format === "pdf") {
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
    doc.setFontSize(16);
    doc.text("Cheese Hut — Sales & Orders Report", 40, 44);
    doc.setFontSize(10);
    doc.text(`Range: ${report.fromDate} to ${report.toDate}`, 40, 62);
    doc.text(
      `Total Orders: ${report.totalOrders} | Net Sales: PKR ${report.netSalesPkr.toLocaleString("en-PK")}`,
      40,
      78
    );

    autoTable(doc, {
      startY: 96,
      head: [["Order #", "Date", "Customer", "Type", "Status", "Total PKR"]],
      body: report.orders.map((o) => [
        o.orderNumber,
        o.createdAt.slice(0, 10),
        o.customerName,
        o.orderType,
        o.status,
        o.totalPkr.toLocaleString("en-PK"),
      ]),
      styles: { fontSize: 9 },
    });

    const pdfBytes = doc.output("arraybuffer");
    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="cheese-hut-sales-${report.fromDate}-to-${report.toDate}.pdf"`,
      },
    });
  }

  // Default: CSV
  const lines: string[] = [
    ["Order Number", "Date", "Customer", "Type", "Status", "Subtotal PKR", "Delivery PKR", "Discount PKR", "Tax PKR", "Total PKR", "Demo"]
      .map(csvCell)
      .join(","),
  ];
  for (const o of report.orders) {
    lines.push(
      [
        o.orderNumber,
        o.createdAt,
        o.customerName,
        o.orderType,
        o.status,
        o.subtotalPkr,
        o.deliveryFeePkr,
        o.discountPkr,
        o.taxPkr,
        o.totalPkr,
        o.isDemo ? "YES" : "NO",
      ]
        .map(csvCell)
        .join(",")
    );
  }
  lines.push("");
  lines.push(["SUMMARY", "Total Orders", report.totalOrders, "Net Sales PKR", report.netSalesPkr].map(csvCell).join(","));

  return new NextResponse(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="cheese-hut-sales-${report.fromDate}-to-${report.toDate}.csv"`,
    },
  });
}
