import {
  MonthlyReport,
  CategoryUsage,
  Income,
  BudgetStatusLabels,
} from "@monthly-budgeting-app/shared";
import { FormatDate } from "./formatters";

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsvLine(cells: Array<string | number>): string {
  return cells.map(escapeCsvCell).join(",");
}

function parseIncomeTag(desc: string): { type: string; title: string } {
  if (desc.startsWith("[TETAP]")) {
    return { type: "Tetap", title: desc.replace(/^\[TETAP\]\s*/, "") || "Pemasukan Tetap" };
  }
  if (desc.startsWith("[TIDAK TETAP]")) {
    return {
      type: "Tidak Tetap",
      title: desc.replace(/^\[TIDAK TETAP\]\s*/, "") || "Pemasukan Tidak Tetap",
    };
  }
  if (desc.startsWith("[SEMENTARA]")) {
    return {
      type: "Tidak Tetap",
      title: desc.replace(/^\[SEMENTARA\]\s*/, "") || "Pemasukan Tidak Tetap",
    };
  }
  return { type: "Tidak Tetap", title: desc || "Pemasukan Lainnya" };
}

export interface MonthlyReportCsvParams {
  MonthName: string;
  Year: number;
  Report: MonthlyReport;
  CategoriesUsage: CategoryUsage[];
  Incomes: Income[];
}

export function DownloadMonthlyReportCsv({
  MonthName,
  Year,
  Report,
  CategoriesUsage,
  Incomes,
}: MonthlyReportCsvParams): void {
  const lines: string[] = [];

  lines.push(toCsvLine(["LAPORAN KEUANGAN BULANAN BUDCAT", `${MonthName} ${Year}`]));
  lines.push("");

  lines.push(toCsvLine(["RINGKASAN KEUANGAN", "Nominal (Rp)"]));
  lines.push(toCsvLine(["Total Pemasukan", Report.TotalIncome]));
  lines.push(toCsvLine(["Total Pengeluaran", Report.TotalExpense]));
  lines.push(toCsvLine(["Saldo Akhir", Report.Balance]));
  lines.push(toCsvLine(["Total Anggaran", Report.TotalBudget]));
  lines.push(toCsvLine(["Sisa Anggaran", Report.RemainingBudget]));
  lines.push("");

  lines.push(toCsvLine(["RINCIAN PEMASUKAN", "Tipe", "Tanggal", "Nominal (Rp)"]));
  if (Incomes.length === 0) {
    lines.push(toCsvLine(["Belum ada pemasukan pada periode ini", "-", "-", 0]));
  } else {
    Incomes.forEach((inc) => {
      const parsed = parseIncomeTag(inc.Description);
      lines.push(
        toCsvLine([parsed.title, parsed.type, FormatDate(inc.Date), Number(inc.Amount) || 0])
      );
    });
  }
  lines.push("");

  lines.push(
    toCsvLine([
      "EVALUASI ANGGARAN PER KATEGORI",
      "Pagu Anggaran (Rp)",
      "Realisasi Pengeluaran (Rp)",
      "Sisa Anggaran (Rp)",
      "Pemakaian (%)",
      "Status",
    ])
  );
  if (CategoriesUsage.length === 0) {
    lines.push(toCsvLine(["Belum ada anggaran kategori pada periode ini", 0, 0, 0, 0, "-"]));
  } else {
    CategoriesUsage.forEach((cat) => {
      lines.push(
        toCsvLine([
          cat.CategoryName,
          cat.BudgetAmount,
          cat.ExpenseAmount,
          cat.RemainingBudget,
          Math.round(cat.UsagePercentage * 100) / 100,
          BudgetStatusLabels[cat.Status] || cat.Status,
        ])
      );
    });
  }
  lines.push("");

  lines.push(toCsvLine(["PENGELUARAN PER KATEGORI", "Total Pengeluaran (Rp)", "Porsi (%)"]));
  if (Report.ExpenseByCategory.length === 0) {
    lines.push(toCsvLine(["Belum ada pengeluaran pada periode ini", 0, 0]));
  } else {
    Report.ExpenseByCategory.forEach((item) => {
      lines.push(toCsvLine([item.CategoryName, item.TotalAmount, item.Percentage]));
    });
  }

  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `laporan-keuangan-${MonthName.toLowerCase()}-${Year}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
