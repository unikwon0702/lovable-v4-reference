import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { MasterInsightDialog } from "./MasterInsightDialog";

type Master = {
  rank: number;
  emoji: string;
  name: string;
  status: string;
  tags: string[];
};

const masters: Master[] = [
  {
    rank: 1,
    emoji: "🔥",
    name: "공격형 주식고수",
    status:
      "대형 IT 기업에 대한 투자 비중을 확대, 국내 증시 강세로 높은 수익을 보이고 있어요",
    tags: ["대형 IT 기업 강세", "변동성 장세 기회 활용"],
  },
];

export function MasterInsight() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("master-drawer-state", { detail: open }));
  }, [open]);
  return (
    <div className="px-5 pb-6">
      <div className="bg-card rounded-2xl border border-border/70 p-5">
        <p className="text-[13px] text-muted-foreground leading-snug whitespace-nowrap">
          현재 시장 상황에서 가장 뛰어난 성과를 내는 투자고수는?
        </p>

        <ul className="mt-4 space-y-2.5">
          {masters.map((m) => (
            <li
              key={m.name}
              className="flex items-start gap-3 rounded-xl bg-background px-3 py-2.5 border border-border/50"
            >
              <span className="shrink-0 w-6 h-6 rounded-full bg-muted text-foreground/80 text-[12px] font-bold flex items-center justify-center">
                {m.rank}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[14px]">{m.emoji}</span>
                  <span className="text-[13.5px] font-semibold text-foreground truncate">
                    {m.name}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-muted-foreground leading-[1.5]">
                  {m.status}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {m.tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center rounded-full bg-[oklch(0.96_0.03_295)] px-2 py-0.5 text-[11px] font-medium text-[color:var(--brand-sub)]"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          ))}

          {/* Locked preview of next rank to imply more rankings */}
          <li className="relative rounded-xl bg-background px-3 py-2.5 border border-border/50 overflow-hidden">
            <div className="flex items-start gap-3 blur-[3px] select-none pointer-events-none">
              <span className="shrink-0 w-6 h-6 rounded-full bg-muted text-foreground/80 text-[12px] font-bold flex items-center justify-center">
                2
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[14px]">📈</span>
                  <span className="text-[13.5px] font-semibold text-foreground truncate">
                    장기형 주식고수
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-muted-foreground leading-[1.5]">
                  우량주 중심 포트폴리오로 안정적인 수익을 이어가고 있어요
                </p>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/60 to-background" />
          </li>
          <li className="flex justify-center -mt-1">
            <span className="text-[14px] text-muted-foreground font-bold tracking-widest">
              ···
            </span>
          </li>
        </ul>

        <div className="mt-4 flex justify-end">
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--info)]"
          >
            다른 고수들의 전략 확인하기
            <ArrowRight className="size-3.5" />
          </button>
        </div>
      </div>
      <MasterInsightDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
