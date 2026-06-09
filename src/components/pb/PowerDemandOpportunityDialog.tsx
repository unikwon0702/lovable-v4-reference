import { Drawer, DrawerPortal, DrawerOverlay } from "@/components/ui/drawer";
import { Drawer as DrawerPrimitive } from "vaul";
import { useNavigate } from "@tanstack/react-router";
import { AiChatCta } from "./AiChatCta";

import {
  X,
  TrendingUp,
  Cpu,
  MemoryStick,
  Factory,
} from "lucide-react";

import { useState } from "react";
import { tagClassName } from "@/components/pb/tag-style";

function SectionTitle({ icon, children }: { icon?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 text-[12px] font-semibold text-muted-foreground tracking-wide">
      {icon && <span>{icon}</span>}
      <span>{children}</span>
    </div>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type Asset = {
  name: string;
  type: string;
  reason: string;
};

type Sector = {
  key: string;
  label: string;
  icon: React.ReactNode;
  why: string;
  assets: Asset[];
};

const insights = [
  {
    tag: "DRAM +58~63%",
    body: "TrendForce(DRAMeXchange)에 따르면 2Q26 일반 DRAM 계약가격이 전분기 대비 58~63% 인상될 전망이에요.",
  },
  {
    tag: "NAND +70~75%",
    body: "AI 서버향 수요 폭증으로 2Q26 NAND Flash 계약가격도 QoQ 70~75% 급등 가이던스가 나왔어요.",
  },
  {
    tag: "DDR5 > HBM",
    body: "서버용 DDR5 수익성이 HBM을 역전했어요. CSP 장기계약으로 가격 하단이 고정되며 2027년까지 상승 사이클이 이어질 전망이에요.",
  },
  {
    tag: "HBM4 양산",
    body: "3대 공급사 모두 HBM4 양산·HBM4e 개발을 공식화했어요. 차세대 스펙·가격 경쟁력이 점유율을 가를 변수예요.",
  },
];

const sectors: Sector[] = [
  {
    key: "memory",
    label: "메모리·HBM",
    icon: <MemoryStick className="size-4" />,
    why: "DRAMeXchange 기준 DRAM·NAND 계약가가 QoQ 두 자릿수 인상 구간에 진입했어요. 서버향 DDR5·HBM 비중이 높은 종합 메모리사가 직접 수혜를 받아요.",
    assets: [
      { name: "SK하이닉스", type: "주식", reason: "HBM3E 점유율 1위, HBM4 양산 선제 진입" },
      { name: "삼성전자", type: "주식", reason: "서버 DDR5 수익성 역전 수혜, HBM4 공급 본격화" },
      { name: "KODEX 반도체", type: "ETF", reason: "국내 메모리·후공정 대표주 종합 익스포저" },
    ],
  },
  {
    key: "equipment",
    label: "장비·소재",
    icon: <Factory className="size-4" />,
    why: "구조적 공급 부족을 해소하려는 증설·HBM 캐파 확대로 후공정·식각·소재 발주가 동반 확대되고 있어요.",
    assets: [
      { name: "한미반도체", type: "주식", reason: "HBM TC본더 독점 공급, 수주잔고 사상 최대" },
      { name: "주성엔지니어링", type: "주식", reason: "DDR5·HBM용 ALD 장비 수요 확대" },
      { name: "TIGER Fn반도체TOP10", type: "ETF", reason: "장비·소재 대표주 집중 편입" },
    ],
  },
  {
    key: "fabless",
    label: "팹리스·디자인",
    icon: <Cpu className="size-4" />,
    why: "AI 가속기·온디바이스 칩 수요 확대로 국내 팹리스·테스트 업체 매출 가시화 구간에 들어섰어요.",
    assets: [
      { name: "리노공업", type: "주식", reason: "AI 칩 테스트 소켓 글로벌 점유율 확대" },
      { name: "이수페타시스", type: "주식", reason: "AI 가속기용 고다층 MLB 공급 본격화" },
      { name: "KODEX 미국반도체MV", type: "ETF", reason: "엔비디아·브로드컴 등 글로벌 AI칩 비중" },
    ],
  },
];

const relatedFunds = [
  { name: "글로벌 반도체 성장 펀드", type: "펀드", reason: "AI·메모리 비중 60% 이상" },
  { name: "K-반도체 ELS 7회차", type: "ELS", reason: "삼성전자·SK하이닉스 기초자산" },
];

export function PowerDemandOpportunityDialog({ open, onOpenChange }: Props) {
  const navigate = useNavigate();
  const [activeSector, setActiveSector] = useState(0);
  const sector = sectors[activeSector];
  const goChat = () => {
    onOpenChange(false);
    navigate({ to: "/chat" });
  };

  const renderAsset = (a: Asset) => {
    return (
      <li
        key={a.name}
        className="flex items-center gap-3 rounded-xl border border-border/60 px-3.5 py-3"
      >
        <span className="size-8 rounded-full flex items-center justify-center shrink-0 bg-[color:var(--pos-soft)] text-[color:var(--pos)]">
          <TrendingUp className="size-4" />
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[13.5px] font-semibold text-foreground truncate">{a.name}</span>
            <span className="text-[10.5px] text-muted-foreground px-1.5 py-0.5 rounded bg-muted/60 shrink-0">
              {a.type}
            </span>
          </div>
          <p className="text-[12px] text-muted-foreground mt-0.5 truncate">{a.reason}</p>
        </div>
      </li>
    );
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerPortal>
        <DrawerOverlay />
        <DrawerPrimitive.Content className="fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto flex-col rounded-t-[24px] border bg-background max-w-[480px] mx-auto focus:outline-none">
          <div className="mx-auto mt-3 mb-1 h-1.5 w-10 rounded-full bg-muted" />

          <DrawerPrimitive.Title className="sr-only">의외의 투자 기회</DrawerPrimitive.Title>

          <div className="px-6 pt-4 pb-3 space-y-7 max-h-[78vh] overflow-y-auto">
            {/* 헤더 */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${tagClassName("호재")}`}>
                    의외의 기회
                  </span>
                </div>
                <h2 className="text-[19px] font-bold tracking-tight text-foreground leading-snug">
                  DRAM·NAND 계약가 두 자릿수 인상,<br />메모리 슈퍼사이클 재점화
                </h2>
              </div>
              <button
                onClick={() => onOpenChange(false)}
                aria-label="닫기"
                className="size-8 -mr-1 shrink-0 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted/60 transition-colors"
              >
                <X className="size-4.5" />
              </button>
            </div>

            {/* WHY NOW */}
            <section className="space-y-3">
              <SectionTitle icon="⚡">지금 왜 주목해야 할까요?</SectionTitle>
              <div className="rounded-2xl bg-[color:var(--neg-soft)]/40 border border-[color:var(--neg)]/20">
              <div className="rounded-[14px] p-5 space-y-3">
                <p className="text-[15px] font-bold text-foreground leading-snug">
                  AI 서버가 메모리 재고를 빨아들이고 있어요.
                </p>
                <p className="text-[13px] text-muted-foreground leading-relaxed">
                  TrendForce DRAMeXchange 기준 2Q26 DRAM 계약가 <span className="font-semibold text-foreground">+58~63%</span>,
                  NAND <span className="font-semibold text-foreground">+70~75%</span> QoQ 인상이 예고됐어요.
                  공급사 재고는 바닥, CSP 장기계약이 가격 하단을 고정하며 <span className="font-semibold text-foreground">2027년까지</span> 상승 사이클이 이어질 전망이에요.
                </p>

                {/* 흐름도 */}
                <div className="flex items-center justify-between gap-1.5 pt-2">
                  {[
                    { k: "AI 서버 ↑", v: "🤖" },
                    { k: "DRAM/NAND ↑", v: "🧠" },
                    { k: "장비·소재 ↑", v: "🏭" },
                  ].map((s, i) => (
                    <div key={s.k} className="flex items-center gap-1.5 flex-1">
                      <div className="flex-1 flex flex-col items-center gap-1 rounded-xl bg-card border border-border/60 py-2.5">
                        <span className="text-[18px]">{s.v}</span>
                        <span className="text-[11px] font-semibold text-foreground">{s.k}</span>
                      </div>
                      {i < 2 && <span className="text-muted-foreground text-[14px]">→</span>}
                    </div>
                  ))}
                </div>

                {/* 미니 그래프 */}
                <div className="rounded-xl bg-card border border-border/60 p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[12.5px] font-semibold text-foreground">DRAM 계약가 변동률 (QoQ)</span>
                    <span className="text-[16px] font-bold text-[color:var(--pos)]">+60%</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mb-2">출처: TrendForce DRAMeXchange · 일반 DRAM 계약가 기준</p>
                  <div className="flex gap-1.5">
                    <div className="flex flex-col justify-between text-[9px] text-muted-foreground py-0.5 shrink-0">
                      <span>+60%</span>
                      <span>+20%</span>
                      <span>-20%</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="w-full h-32">
                        <g className="text-[color:var(--pos)]">
                          <path
                            d="M0,70 L40,82 L80,74 L120,52 L160,28 L200,8"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                          />
                          {[
                            [0, 70], [40, 82], [80, 74], [120, 52], [160, 28], [200, 8],
                          ].map(([x, y]) => (
                            <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="currentColor" />
                          ))}
                        </g>
                      </svg>
                      <div className="flex justify-between text-[9px] text-muted-foreground mt-1">
                        {["1Q25", "2Q25", "3Q25", "4Q25", "1Q26", "2Q26E"].map((d) => (
                          <span key={d}>{d}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              </div>
            </section>

            {/* 인사이트 */}
            <section className="space-y-3">
              <SectionTitle icon="💡">이런 흐름이 보여요</SectionTitle>
              <ul className="space-y-2">
                {insights.map((it) => (
                  <li
                    key={it.tag}
                    className="flex items-start gap-3 rounded-xl border border-border/60 bg-card px-3.5 py-3"
                  >
                    <span className="shrink-0 text-[11px] font-semibold px-2 py-1 rounded-md bg-[color:var(--brand-sub)] text-white">
                      {it.tag}
                    </span>
                    <p className="text-[13px] text-foreground/90 leading-relaxed">{it.body}</p>
                  </li>
                ))}
              </ul>
            </section>

            {/* 수혜 섹터 */}
            <section className="space-y-3">
              <SectionTitle icon="🎯">어떤 종목이 움직일까요?</SectionTitle>
              <p className="text-[12.5px] text-muted-foreground leading-relaxed px-1 -mt-1">
                AI 반도체 수요와 직간접적으로 연결된 섹터의 대표 자산을 모았어요.
              </p>

              <div className="flex gap-2">
                {sectors.map((s, i) => {
                  const isActive = i === activeSector;
                  return (
                    <button
                      key={s.key}
                      onClick={() => setActiveSector(i)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold px-2 py-2 rounded-full border transition-colors ${
                        isActive
                          ? "bg-[color:var(--brand)] text-white border-[color:var(--brand)]"
                          : "bg-card text-foreground/80 border-border/60"
                      }`}
                    >
                      {s.icon}
                      #{s.label}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5 px-1">
                <p className="text-[13px] font-semibold text-foreground">왜 연관 있나요?</p>
                <p className="text-[12.5px] text-muted-foreground leading-relaxed">
                  {sector.why}
                </p>
              </div>

              <ul className="space-y-2">{sector.assets.map(renderAsset)}</ul>
            </section>

            {/* 금융상품 */}
            <section className="space-y-3">
              <SectionTitle icon="🔗">함께 보면 좋은 금융상품</SectionTitle>
              <ul className="space-y-2">{relatedFunds.map(renderAsset)}</ul>
            </section>

            {/* 리스크 */}
            <section className="space-y-2">
              <SectionTitle icon="⚠️">투자 전 꼭 확인하세요</SectionTitle>
              <div className="rounded-xl bg-[color:var(--neg-soft)]/40 border border-[color:var(--neg)]/20 px-4 py-3 space-y-1.5">
                <p className="text-[12.5px] text-foreground/90 leading-relaxed">
                  • CSP 자본지출이 둔화되면 계약가 인상폭이 시장 기대보다 축소될 수 있어요.
                </p>
                <p className="text-[12.5px] text-foreground/90 leading-relaxed">
                  • HBM4 양산 경쟁 격화로 일부 공급사의 수익성·점유율이 흔들릴 수 있어요.
                </p>
                <p className="text-[12.5px] text-foreground/90 leading-relaxed">
                  • 소비자용 DRAM·NAND 수요 회복이 늦춰지면 가격 인상이 서버향에만 국한될 수 있어요.
                </p>
                <p className="text-[11px] text-muted-foreground leading-relaxed pt-1">
                  출처: TrendForce DRAMeXchange (2026년 5월)
                </p>
              </div>
            </section>
          </div>

          <AiChatCta onClick={goChat} />
        </DrawerPrimitive.Content>
      </DrawerPortal>
    </Drawer>
  );
}
