import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

export function InvestmentSummary() {
  return (
    <div className="px-5 pb-6">
      <div className="relative w-full bg-white rounded-2xl border border-border/70 px-5 py-5 pb-14">
        <p className="text-[13px] text-muted-foreground">내 포트폴리오 상태 요약</p>
        <p className="mt-2 text-[17px] font-semibold leading-snug text-foreground">
          자산배분이 안정적이고
        </p>
        <p className="text-[17px] font-semibold leading-snug text-foreground">
          시장보다 <span className="text-[color:var(--up)]">+3.6%</span> 더 벌고 있어요
        </p>
        <Link
          to="/chat"
          search={{ view: "asset-analysis" }}
          className="absolute bottom-3 right-3 inline-flex items-center gap-0.5 text-[12.5px] font-medium text-[#606CF2] hover:underline"
        >
          자세히 알아보기
          <ChevronRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
