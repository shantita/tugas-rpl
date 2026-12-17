import React, { ReactNode } from "react";
import { FormatRupiah } from "../utils/formatters";

interface SummaryCardProps {
  Title: string;
  Amount: number;
  Icon: ReactNode;
  ColorClass: string;
  Description?: string;
  IsNegative?: boolean;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  Title,
  Amount,
  Icon,
  ColorClass,
  Description,
  IsNegative = false,
}) => {
  return (
    <div
      className={`bg-white rounded-2xl p-5 border shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between ${
        IsNegative ? "border-rose-300 bg-rose-50/30" : "border-slate-200/90"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{Title}</span>
        <div className={`p-2.5 rounded-xl shrink-0 ${ColorClass}`}>{Icon}</div>
      </div>
      <div className="mt-4 min-w-0">
        <h3
          className={`text-xl sm:text-2xl font-black tracking-tight break-words ${
            IsNegative ? "text-rose-600" : "text-slate-900"
          }`}
        >
          {FormatRupiah(Amount)}
        </h3>
        {IsNegative && (
          <p className="mt-1 text-[11px] text-rose-500 font-bold uppercase tracking-wider">
            ⚠ Saldo Minus!
          </p>
        )}
        {!IsNegative && Description && (
          <p className="mt-1 text-[11px] text-slate-400 font-medium">{Description}</p>
        )}
      </div>
    </div>
  );
};
