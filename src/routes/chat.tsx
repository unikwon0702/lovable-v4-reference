import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, X, Info, Send, Menu, Mic, Trophy, Medal, Award, TrendingDown, AlertTriangle, AlertCircle } from "lucide-react";
import { useState, useRef, useEffect } from "react";

type ChatSearch = { view?: "asset-analysis" };

export const Route = createFileRoute("/chat")({
  component: ChatPage,
  validateSearch: (search: Record<string, unknown>): ChatSearch => ({
    view: search.view === "asset-analysis" ? "asset-analysis" : undefined,
  }),
});

type Msg =
  | { role: "user"; text: string }
  | { role: "bot"; kind: "text"; text: string }
  | { role: "bot"; kind: "diagnosis" }
  | { role: "bot"; kind: "asset-analysis" }
  | { role: "bot"; kind: "stability-detail" }
  | { role: "bot"; kind: "fund-analysis" }
  | { role: "bot"; kind: "followup"; suggestions: string[] };

const HISTORY_KEY = "aipb_chat_questions";

function loadHistory(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function ChatPage() {
  const { view } = Route.useSearch();
  const [messages, setMessages] = useState<Msg[]>(() =>
    view === "asset-analysis"
      ? [
          {
            role: "bot",
            kind: "text",
            text: "김키움님이 보유한 전체 종목 및 상품을 포트폴리오 관점에서 종합 진단을 해드릴게요.",
          },
          { role: "bot", kind: "asset-analysis" },
        ]
      : [],
  );
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>(() => loadHistory());
  const [menuOpen, setMenuOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const FOLLOWUP_ANSWERS: Record<string, string> = {
    "펀더멘털 진단이 뭐야?":
      "펀더멘털 진단은 기업의 실적·재무 상태를 보고 본질 가치를 평가하는 분석이에요. 매출·영업이익률·순이익률 같은 지표로 회사가 돈을 얼마나 잘 벌고 있는지를 확인해요.",
    "기술적 진단 자세하게 알려줘":
      "기술적 진단은 주가의 흐름과 거래 패턴을 분석하는 방법이에요. 추세선·이동평균선·RSI·거래량 같은 지표로 상승/하락 모멘텀과 매수·매도 타이밍을 가늠해요. 현재 삼성전자는 우상향 추세에 RSI도 중립~강세 구간이라 추가 상승 여지가 있어요.",
    "수급 진단 더 알려줘":
      "수급 진단은 외국인·기관·개인의 매매 동향을 보는 분석이에요. 삼성전자는 외국인 순매수가 4일 연속 이어지고 있어 단기 매수세 유입이 강한 상태예요.",
    "지금 더 사도 될까?":
      "단기 모멘텀은 우호적이지만, 이미 보유 비중이 있다면 분할 매수를 권해드려요. 추가 매수는 본인 포트폴리오의 반도체 비중과 현금 여력을 함께 고려해보세요.",
    "안정성 관점 결과 자세히 설명해줘":
      "전체 포트폴리오 변동성은 14.2%로 코스피(13.8%)와 거의 유사한 수준이에요. 최근 1년 최대 낙폭(MDD)은 -11.6%로 시장 평균과 비슷해, 과도한 가격 흔들림이나 큰 손실 위험은 제한적인 상태예요. 다만 국내 주식 비중이 높아 변동성이 시장과 동조되는 경향이 강하니, 해외 자산을 일부 늘리면 추가적인 안정성 확보에 도움이 될 수 있어요.",
    "변동성 관점 결과 자세히 설명해줘":
      "변동성 지표는 자산 가격이 평균에서 얼마나 벗어나는지를 보여줘요. 김키움님 포트폴리오의 연환산 변동성은 14.2%로, 같은 기간 코스피 13.8%와 비슷한 수준이에요. 즉, 시장과 비슷한 강도로 출렁이고 있다는 뜻이에요. 변동성을 더 낮추고 싶다면 채권·현금 비중을 늘리거나, 변동성이 낮은 배당주·인컴형 자산을 일부 편입하는 방법이 있어요.",
    "수익성 관점 결과 자세히 설명해줘":
      "최근 1년 기준 포트폴리오 수익률은 코스피 대비 +3.6%p 높은 초과 성과를 내고 있어요. 샤프비율은 1.24로 위험 한 단위당 수익이 양호한 편이에요. 수익을 가장 많이 끌어올린 종목은 삼성전자(+218만원), SK하이닉스(+146만원), 현대차(+72만원)이고, 카카오·LG화학·네이버는 수익을 일부 깎아내렸어요. 부정 기여 종목들의 비중·전망을 점검해보시면 좋아요.",
  };
  const FOLLOWUP_SUGGESTIONS = [
    "펀더멘털 진단이 뭐야?",
    "기술적 진단 자세하게 알려줘",
    "수급 진단 더 알려줘",
    "지금 더 사도 될까?",
  ];

  const sendQuestion = (text: string) => {
    const followupAnswer = FOLLOWUP_ANSWERS[text];
    const isStabilityDetail = text === "안정성 관점 결과 자세히 설명해줘";
    const isFundDiagnosis = text.includes("하나원코리아");
    setMessages((prev) => [
      ...prev,
      { role: "user", text },
      ...(isFundDiagnosis
        ? ([
            {
              role: "bot",
              kind: "text",
              text: "하나원코리아증권자투자신탁[주식]Class A 펀드를 종합 진단해드릴게요.",
            },
            { role: "bot", kind: "fund-analysis" },
          ] as Msg[])
        : isStabilityDetail
        ? ([
            {
              role: "bot",
              kind: "text",
              text: "안정성 관점 진단 결과를 상세히 설명해드릴게요.",
            },
            { role: "bot", kind: "stability-detail" },
            { role: "bot", kind: "followup", suggestions: FOLLOWUP_SUGGESTIONS },
          ] as Msg[])
        : followupAnswer
        ? ([
            { role: "bot", kind: "text", text: followupAnswer },
            { role: "bot", kind: "followup", suggestions: FOLLOWUP_SUGGESTIONS },
          ] as Msg[])
        : ([
            { role: "bot", kind: "text", text: "네, 보유하신 삼성전자 주식에 대해서 진단해드릴게요 📊" },
            { role: "bot", kind: "diagnosis" },
            { role: "bot", kind: "text", text: "여기까지 진단해드렸어요 😊 더 궁금하신 점이 있다면 언제든 편하게 물어봐 주세요!" },
            { role: "bot", kind: "followup", suggestions: FOLLOWUP_SUGGESTIONS },
          ] as Msg[])),
    ]);
    setHistory((prev) => {
      const next = [text, ...prev.filter((q) => q !== text)].slice(0, 30);
      try {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSend = () => {
    const userText = input.trim() || "삼성전자 종목 진단해줘";
    setInput("");
    sendQuestion(userText);
  };

  const hasMessages = messages.length > 0;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#E9EFFE" }}>
      <div
        className="max-w-[480px] mx-auto min-h-screen flex flex-col"
        style={{ backgroundColor: "#E9EFFE" }}
      >
        <header
          className="sticky top-0 z-10 backdrop-blur-md"
          style={{ backgroundColor: "#606CF2" }}
        >
          <div className="flex items-center justify-between px-3 h-14">
            <Link to="/" className="size-9 flex items-center justify-center rounded-full hover:bg-white/10 text-white">
              <ChevronLeft className="size-5" />
            </Link>
            <span className="text-[16px] font-semibold tracking-tight text-white">AI PB 챗봇</span>
            <div className="flex items-center">
              <button
                onClick={() => setMenuOpen(true)}
                aria-label="질문 히스토리"
                className="size-9 flex items-center justify-center rounded-full hover:bg-white/10 text-white"
              >
                <Menu className="size-5" />
              </button>
              <Link to="/" className="size-9 flex items-center justify-center rounded-full hover:bg-white/10 text-white">
                <X className="size-5" />
              </Link>
            </div>
          </div>
        </header>

        <HistoryPanel
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          history={history}
          onSelect={(q) => {
            setMenuOpen(false);
            sendQuestion(q);
          }}
          onClear={() => {
            setHistory([]);
            try {
              window.localStorage.removeItem(HISTORY_KEY);
            } catch {
              // ignore
            }
          }}
        />


        <main className="flex-1 px-5 pt-6 pb-4">
          <p className="text-[16px] leading-[1.55] text-foreground">
            AI 자산관리챗봇 <span className="font-bold text-[#606CF2]">AI PB</span>입니다.
            <br />
            무엇을 알려드릴까요?
          </p>
          <button className="mt-3 inline-flex items-center gap-1 text-[12.5px] text-muted-foreground/80">
            AI PB 서비스 이용 유의사항
            <Info className="size-3.5" />
          </button>

          {!hasMessages && (
            <div className="mt-6">
              <p className="text-[12.5px] text-muted-foreground/80 mb-2">이런 걸 물어볼 수 있어요</p>
              <div className="flex flex-wrap gap-2">
                {["종목 진단 해줘", "내 포트폴리오 분석해줘", "오늘 시장 이슈 알려줘", "지금 사도 될까?"].map((q) => (
                  <button
                    key={q}
                    onClick={() => setInput(q)}
                    className="text-[13px] px-3.5 py-2 rounded-full bg-white border text-foreground hover:bg-white/80 transition-colors"
                    style={{ borderColor: "#C9D3F5" }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {hasMessages && (
            <div className="mt-6 space-y-3">
              {messages.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className="flex justify-end">
                    <div
                      className="max-w-[80%] rounded-2xl rounded-br-md px-4 py-2.5 text-[14px] leading-[1.5] text-white"
                      style={{ backgroundColor: "#606CF2" }}
                    >
                      {m.text}
                    </div>
                  </div>
                ) : m.kind === "text" ? (
                  <div key={i} className="flex justify-start">
                    <div
                      className="max-w-[90%] rounded-2xl rounded-bl-md px-4 py-2.5 text-[14px] leading-[1.55] text-foreground bg-white border"
                      style={{ borderColor: "#C9D3F5" }}
                    >
                      {m.text}
                    </div>
                  </div>
                ) : m.kind === "asset-analysis" ? (
                  <AssetAnalysisCard key={i} onAsk={sendQuestion} />
                ) : m.kind === "stability-detail" ? (
                  <StabilityDetailCard key={i} />
                ) : m.kind === "fund-analysis" ? (
                  <FundAnalysisCard key={i} />
                ) : m.kind === "followup" ? (
                  <div key={i} className="-mx-5 pt-1">
                    <div className="flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {m.suggestions.map((q) => (
                        <button
                          key={q}
                          type="button"
                          className="shrink-0 whitespace-nowrap text-[12.5px] px-3.5 py-2 rounded-full text-white font-medium shadow-sm cursor-default"
                          style={{ backgroundColor: "#606CF2" }}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>

                ) : (
                  <DiagnosisCard key={i} />
                ),
              )}
              <div ref={endRef} />
            </div>
          )}
        </main>

        <div className="sticky bottom-0 px-4 pb-5 pt-3" style={{ backgroundColor: "#E9EFFE" }}>
          <div className="rounded-full p-px bg-gradient-to-r from-[#C9B5FF] via-[#A8C5FF] to-[#FFB8D8]">
            <div className="flex items-center gap-2 rounded-full bg-white pl-2 pr-1.5 py-1.5">
              <button
                type="button"
                aria-label="음성 입력"
                className="size-9 rounded-full flex items-center justify-center text-foreground/70 hover:bg-muted"
              >
                <Mic className="size-[18px]" />
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSend();
                }}
                placeholder="AI PB에게 물어보세요"
                className="flex-1 bg-transparent text-[14px] text-foreground placeholder:text-muted-foreground/70 outline-none py-2"
              />

              <button
                onClick={handleSend}
                aria-label="전송"
                className="size-9 rounded-full flex items-center justify-center text-white bg-gradient-to-r from-[#C9B5FF] via-[#A8C5FF] to-[#FFB8D8]"
              >
                <Send className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DiagnosisCard() {
  return (
    <div className="rounded-2xl bg-white border shadow-sm p-4 space-y-4" style={{ borderColor: "#C9D3F5" }}>
      <div className="flex items-center gap-2 pb-2 border-b" style={{ borderColor: "#E4EAFB" }}>
        <span className="text-[18px]">📈</span>
        <h3 className="text-[15px] font-bold text-foreground">삼성전자 주식 진단</h3>
      </div>

      <Section icon="🎯" title="종합 결론">
        <p className="text-[13px] leading-[1.6] text-foreground/85">
          미국 AI 서버 투자 확대 기대와 외국인 매수세가 맞물리며 주가 상승 흐름이 강화되고 있어요.
        </p>
      </Section>

      <Section icon="💪" title="펀더멘털 진단">
        <Oneline text="AI 수요 증가로 실적 개선 기대가 높아지고 있어요" />
        <Bullets
          items={[
            { k: "영업이익률", v: "개선 추세", note: "메모리 가격 상승 영향" },
            { k: "순이익률", v: "상승 기조", note: "고부가 제품 확대 영향" },
            { k: "매출성장률", v: "회복 국면", note: "AI 서버 수요 증가 영향" },
          ]}
        />
      </Section>

      <Section icon="📊" title="기술적 진단">
        <Oneline text="상승 추세가 형성되며 모멘텀이 강화되고 있어요" />
        <Bullets
          items={[
            { k: "추세선 기울기", v: "우상향", note: "상승 추세 지속" },
            { k: "신고가/신저가", v: "고점 갱신 시도", note: "상승 압력 확대" },
            { k: "RSI", v: "중립~강세", note: "추가 상승 여지" },
          ]}
        />
      </Section>

      <Section icon="💰" title="수급 진단">
        <Oneline text="외국인 순매수가 4일 연속 증가했어요" />
        <Bullets items={[{ k: "외국인", v: "순매수 4일 연속 증가", note: "매수세 유입 확대" }]} />
      </Section>

      <Section icon="🗞️" title="이벤트 시황 진단">
        <Oneline text="미국 정부의 AI 서버 투자 확대 기대로 삼성전자 실적 개선 기대가 커지고 있어요" />
      </Section>
    </div>
  );
}

function Section({
  icon,
  title,
  info,
  children,
}: {
  icon: string;
  title: string;
  info?: string;
  children: React.ReactNode;
}) {
  const [showInfo, setShowInfo] = useState(false);
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1.5 relative">
        <span className="text-[14px]">{icon}</span>
        <h4 className="text-[13.5px] font-semibold text-foreground">{title}</h4>
        {info && (
          <>
            <button
              type="button"
              onClick={() => setShowInfo((v) => !v)}
              aria-label="설명 보기"
              className="size-4 inline-flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
            >
              <Info className="size-3.5" />
            </button>
            {showInfo && (
              <div
                className="absolute left-0 top-6 z-10 max-w-[280px] rounded-lg border bg-white px-3 py-2 text-[12px] leading-[1.5] text-foreground/85 shadow-md"
                style={{ borderColor: "#C9D3F5" }}
              >
                {info}
              </div>
            )}
          </>
        )}
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Oneline({ text }: { text: string }) {
  return (
    <div
      className="rounded-lg px-3 py-2 text-[12.5px] leading-[1.5] font-medium"
      style={{ backgroundColor: "#EEF0FF", color: "#606CF2" }}
    >
      💬 {text}
    </div>
  );
}

function HelperNote({ text }: { text: string }) {
  return (
    <p className="text-[12.5px] leading-[1.55] text-foreground/75 px-1">
      {text}
    </p>
  );
}

function Bullets({ items }: { items: { k: string; v: string; note: string; desc?: string }[] }) {
  return (
    <ul className="space-y-2">
      {items.map((it) => (
        <li key={it.k} className="text-[12.5px] leading-[1.5] text-foreground/85">
          <div>
            <span className="font-semibold text-foreground">{it.k}: </span>
            <span>{it.v}</span>
            <span className="text-muted-foreground"> ({it.note})</span>
          </div>
          {it.desc && (
            <p className="mt-0.5 text-[12px] leading-[1.5] text-foreground/65 pl-2">
              {it.desc}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function AllocationBars({
  items,
}: {
  items: { label: string; value: number; color: string }[];
}) {
  const total = items.reduce((a, b) => a + b.value, 0) || 100;
  return (
    <div className="pt-1 space-y-2">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#F0F2FA]">
        {items.map((it) => (
          <div
            key={it.label}
            className="h-full"
            style={{ width: `${(it.value / total) * 100}%`, backgroundColor: it.color }}
            title={`${it.label} ${it.value}%`}
          />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
        {items.map((it) => (
          <li key={it.label} className="flex items-center gap-1.5 text-[12px]">
            <span
              className="inline-block size-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: it.color }}
            />
            <span className="text-foreground/80">{it.label}</span>
            <span className="ml-auto font-semibold text-foreground">{it.value}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ContribList({
  items,
  tone,
}: {
  items: { rank: 1 | 2 | 3; k: string; v: string; note: string }[];
  tone: "positive" | "negative";
}) {
  const positiveIcons: Record<1 | 2 | 3, { Icon: typeof Trophy; color: string }> = {
    1: { Icon: Trophy, color: "#E5A100" },
    2: { Icon: Medal, color: "#9AA3B2" },
    3: { Icon: Award, color: "#C58A4A" },
  };
  const negativeIcons: Record<1 | 2 | 3, { Icon: typeof AlertTriangle; color: string }> = {
    1: { Icon: AlertTriangle, color: "#E14B4B" },
    2: { Icon: TrendingDown, color: "#E47373" },
    3: { Icon: AlertCircle, color: "#E89A9A" },
  };
  const map = tone === "positive" ? positiveIcons : negativeIcons;
  return (
    <ul className="space-y-1.5">
      {items.map((it) => {
        const { Icon, color } = map[it.rank];
        return (
          <li
            key={it.k}
            className="flex items-center gap-2 text-[12.5px] leading-[1.5] text-foreground/85"
          >
            <Icon className="size-4 shrink-0" style={{ color }} />
            <span className="font-semibold text-foreground">{it.k}</span>
            <span>{it.v}</span>
            <span className="text-muted-foreground">({it.note})</span>
          </li>
        );
      })}
    </ul>
  );
}

function AssetAnalysisCard({ onAsk }: { onAsk: (q: string) => void }) {
  const followUps = [
    "안정성 관점 결과 자세히 설명해줘",
    "변동성 관점 결과 자세히 설명해줘",
    "수익성 관점 결과 자세히 설명해줘",
  ];
  return (
    <>
      <div className="rounded-2xl bg-white border shadow-sm p-4 space-y-4" style={{ borderColor: "#C9D3F5" }}>
        <div className="flex items-center gap-2 pb-2 border-b" style={{ borderColor: "#E4EAFB" }}>
          <span className="text-[18px]">💼</span>
          <h3 className="text-[15px] font-bold text-foreground">내 포트폴리오 진단 리포트</h3>
        </div>

        <Section icon="📋" title="종합 진단 의견">
          <Oneline text="비중·안정성·수익성 전반에서 양호하나, 국내 주식 비중 조정과 변동성 관리가 필요해요" />
        </Section>

        <Section
          icon="⚖️"
          title="비중 관점 진단 결과"
          info="내 자산이 한쪽에 쏠렸는지, 균형 있게 나뉘어 있는지 진단해드려요"
        >
          <Oneline text="자산군별 비중이 권장 범위를 다소 벗어나 있어요" />
          <HelperNote text="국내 주식 비중이 상대적으로 높은 편이에요. 자산이 한쪽에 쏠리지 않도록 다른 자산과 균형도 함께 살펴보세요." />
          <AllocationBars
            items={[
              { label: "국내주식", value: 68, color: "#606CF2" },
              { label: "해외주식", value: 18, color: "#7E8AF5" },
              { label: "채권", value: 9, color: "#A8C5FF" },
              { label: "현금", value: 5, color: "#C9D3F5" },
            ]}
          />
        </Section>

        <Section
          icon="🛡️"
          title="안정성 관점 진단 결과"
          info="내 자산이 얼마나 크게 흔들리는지, 크게 떨어질 수 있는지 진단해드려요"
        >
          <Oneline text="시장과 비슷한 수준의 변동성을 보이고 있어요." />
          <HelperNote text="과도한 변동이나 큰 낙폭 위험은 크지 않은 상태예요." />
          <Bullets
            items={[
              {
                k: "전체포트 변동성",
                v: "14.2%",
                note: "코스피 13.8%와 유사",
                desc: "내 자산이 얼마나 자주, 크게 변하는지 알려드려요.",
              },
              {
                k: "전체포트 MDD",
                v: "-11.6%",
                note: "최근 1년 최대 낙폭",
                desc: "투자 중 자산 가치가 가장 크게 떨어졌던 수준을 알려드려요.",
              },
            ]}
          />
        </Section>

        <Section
          icon="💰"
          title="수익성 관점 진단 결과"
          info="내 자산이 시장 대비 얼마나 성과를 냈는지, 어떤 자산이 수익을 이끌고 있는지 진단해드려요"
        >
          <Oneline text="시장보다 좋은 성과를 내고 있어요." />
          <Bullets
            items={[
              { k: "시장 대비 수익률", v: "+3.6%p", note: "코스피 대비 초과수익" },
              {
                k: "샤프비율",
                v: "1.24",
                note: "위험 대비 수익성 양호",
                desc: "위험 대비 수익률이 얼마나 좋은지 알려드려요.",
              },
            ]}
          />
          <div className="mt-3 space-y-2">
            <p className="text-[12.5px] font-semibold text-foreground">성과기여도 — Top 3</p>
            <ContribList
              tone="positive"
              items={[
                { rank: 1, k: "삼성전자", v: "+1.8%p", note: "+218만원" },
                { rank: 2, k: "SK하이닉스", v: "+1.2%p", note: "+146만원" },
                { rank: 3, k: "현대차", v: "+0.6%p", note: "+72만원" },
              ]}
            />
            <p className="text-[12.5px] font-semibold text-foreground pt-1">성과기여도 — Worst 3</p>
            <ContribList
              tone="negative"
              items={[
                { rank: 1, k: "카카오", v: "-0.7%p", note: "-84만원" },
                { rank: 2, k: "LG화학", v: "-0.4%p", note: "-48만원" },
                { rank: 3, k: "네이버", v: "-0.2%p", note: "-26만원" },
              ]}
            />
          </div>
        </Section>
      </div>

      <div className="-mx-5 pt-1">
        <div className="flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {followUps.map((q) => {
            const isActive = q === "안정성 관점 결과 자세히 설명해줘";
            return (
              <button
                key={q}
                onClick={isActive ? () => onAsk(q) : undefined}
                className="shrink-0 whitespace-nowrap text-[12.5px] px-3.5 py-2 rounded-full text-white font-medium shadow-sm hover:opacity-90 transition-opacity"
                style={{ backgroundColor: "#606CF2" }}
              >
                {q}
              </button>
            );
          })}
        </div>
      </div>

    </>
  );
}

function MetricBar({
  label,
  value,
  pct,
  color,
}: {
  label: string;
  value: string;
  pct: number;
  color: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-[12px] mb-1">
        <span className="text-foreground/80">{label}</span>
        <span className="font-semibold text-foreground">{value}</span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-[#F0F2FA] overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.min(100, Math.max(4, pct))}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function StabilityDetailCard() {
  return (
    <div
      className="rounded-2xl bg-white border shadow-sm p-4 space-y-4"
      style={{ borderColor: "#C9D3F5" }}
    >
      <div
        className="flex items-center gap-2 pb-2 border-b"
        style={{ borderColor: "#E4EAFB" }}
      >
        <span className="text-[18px]">🛡️</span>
        <h3 className="text-[15px] font-bold text-foreground">안정성 관점 상세 진단</h3>
      </div>

      <HelperNote text="안정성 관점 진단은 내 자산이 얼마나 크게 흔들리는지, 크게 떨어질 수 있는지를 살펴보는 분석이에요." />

      <Oneline text="시장과 비슷한 수준의 변동성·낙폭을 보이고 있어요" />

      <div>
        <div className="flex items-center gap-1.5 mb-2">
          <span className="text-[14px]">📈</span>
          <h4 className="text-[13.5px] font-semibold text-foreground">전체포트 변동성</h4>
        </div>
        <p className="text-[12px] leading-[1.5] text-foreground/65 mb-2 pl-1">
          내 자산이 얼마나 자주, 크게 변하는지 알려드려요.
        </p>
        <VolatilityLineChart />
        <div
          className="mt-2 rounded-lg p-3 text-[12px] leading-[1.55] text-foreground/80"
          style={{ backgroundColor: "#F4F6FE" }}
        >
          <p>
            <span className="font-semibold" style={{ color: "#606CF2" }}>14.2%</span>
            <span className="text-foreground/60"> (코스피 13.8%와 유사)</span>
          </p>
          <p className="mt-1 text-foreground/70">
            김키움님 포트폴리오는 1년간 평균 ±14.2% 수준으로 가격이 움직였어요. 같은 기간 코스피(13.8%)와
            거의 비슷해서, 시장 평균 정도의 변동을 보이고 있다는 의미예요. 즉, 시장보다 특별히 더 출렁이거나
            덜 흔들리지 않는 안정적인 흐름이에요.
          </p>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-1.5 mb-2">
          <span className="text-[14px]">📉</span>
          <h4 className="text-[13.5px] font-semibold text-foreground">전체포트 MDD</h4>
        </div>
        <p className="text-[12px] leading-[1.5] text-foreground/65 mb-2 pl-1">
          투자 중 자산 가치가 가장 크게 떨어졌던 수준을 알려드려요.
        </p>
        <MddTable />
        <div
          className="mt-2 rounded-lg p-3 text-[12px] leading-[1.55] text-foreground/80"
          style={{ backgroundColor: "#F4F6FE" }}
        >
          <p>
            <span className="font-semibold" style={{ color: "#E14B4B" }}>-11.6%</span>
            <span className="text-foreground/60"> (최근 1년 최대 낙폭)</span>
          </p>
          <p className="mt-1 text-foreground/70">
            지난 1년간 가장 크게 하락했던 시점에 포트폴리오 가치가 고점 대비 11.6% 줄었다는 뜻이에요.
            같은 기간 코스피의 최대 낙폭(-12.0%)과 비슷한 수준으로, 시장 전체가 흔들렸을 때 함께
            조정받은 정도예요. 큰 손실 위험은 제한적인 상태로 볼 수 있어요.
          </p>
        </div>
      </div>

    </div>
  );
}

function VolatilityLineChart() {
  // Monthly annualized volatility (%) over last 12 months
  const months = ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"];
  const mine = [12.8, 13.4, 14.1, 13.9, 14.6, 15.2, 14.8, 14.0, 13.6, 14.2, 14.5, 14.2];
  const kospi = [12.4, 12.9, 13.6, 13.5, 14.0, 14.7, 14.3, 13.8, 13.2, 13.6, 13.9, 13.8];
  const w = 320;
  const h = 140;
  const pad = { l: 28, r: 8, t: 10, b: 22 };
  const allVals = [...mine, ...kospi];
  const minV = Math.floor(Math.min(...allVals) - 1);
  const maxV = Math.ceil(Math.max(...allVals) + 1);
  const xStep = (w - pad.l - pad.r) / (months.length - 1);
  const yScale = (v: number) =>
    pad.t + ((maxV - v) / (maxV - minV)) * (h - pad.t - pad.b);
  const toPath = (arr: number[]) =>
    arr.map((v, i) => `${i === 0 ? "M" : "L"} ${pad.l + i * xStep} ${yScale(v)}`).join(" ");

  const yTicks = [minV, Math.round((minV + maxV) / 2), maxV];

  return (
    <div className="rounded-lg border p-3" style={{ borderColor: "#E4EAFB" }}>
      <div className="flex items-center gap-3 mb-2 text-[11.5px]">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-0.5" style={{ backgroundColor: "#606CF2" }} />
          <span className="text-foreground/80">내 포트폴리오</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-0.5" style={{ backgroundColor: "#A8C5FF" }} />
          <span className="text-foreground/80">코스피</span>
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
        {yTicks.map((t) => (
          <g key={t}>
            <line
              x1={pad.l}
              x2={w - pad.r}
              y1={yScale(t)}
              y2={yScale(t)}
              stroke="#EEF1FA"
              strokeWidth={1}
            />
            <text x={4} y={yScale(t) + 3} fontSize={9} fill="#94a3b8">
              {t}%
            </text>
          </g>
        ))}
        {months.map((m, i) =>
          i % 2 === 0 ? (
            <text
              key={m}
              x={pad.l + i * xStep}
              y={h - 6}
              fontSize={9}
              fill="#94a3b8"
              textAnchor="middle"
            >
              {m}
            </text>
          ) : null,
        )}
        <path d={toPath(kospi)} fill="none" stroke="#A8C5FF" strokeWidth={2} />
        <path d={toPath(mine)} fill="none" stroke="#606CF2" strokeWidth={2} />
        {kospi.map((v, i) => (
          <circle
            key={`k-${i}`}
            cx={pad.l + i * xStep}
            cy={yScale(v)}
            r={2}
            fill="#A8C5FF"
          />
        ))}
        {mine.map((v, i) => (
          <circle
            key={`m-${i}`}
            cx={pad.l + i * xStep}
            cy={yScale(v)}
            r={2.5}
            fill="#606CF2"
          />
        ))}
        {mine.map((v, i) =>
          i % 2 === 0 ? (
            <text
              key={`ml-${i}`}
              x={pad.l + i * xStep}
              y={yScale(v) - 6}
              fontSize={8.5}
              fill="#606CF2"
              textAnchor="middle"
              fontWeight={600}
            >
              {v}
            </text>
          ) : null,
        )}
        {kospi.map((v, i) =>
          i % 2 === 1 ? (
            <text
              key={`kl-${i}`}
              x={pad.l + i * xStep}
              y={yScale(v) + 11}
              fontSize={8.5}
              fill="#7B97CC"
              textAnchor="middle"
            >
              {v}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}

function MddTable() {
  const rows = [
    { period: "1개월", mine: "-3.2%", kospi: "-3.5%" },
    { period: "3개월", mine: "-6.8%", kospi: "-7.1%" },
    { period: "총기간", mine: "-11.6%", kospi: "-12.0%" },
  ];
  return (
    <div className="rounded-lg border overflow-hidden" style={{ borderColor: "#E4EAFB" }}>
      <table className="w-full text-[12px]">
        <thead>
          <tr style={{ backgroundColor: "#F2F5FE" }}>
            <th className="px-3 py-2 text-left font-medium text-foreground/70">기간</th>
            <th className="px-3 py-2 text-right font-medium text-foreground/70">내 포트폴리오</th>
            <th className="px-3 py-2 text-right font-medium text-foreground/70">코스피</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr
              key={r.period}
              className={idx !== rows.length - 1 ? "border-b" : ""}
              style={{ borderColor: "#E4EAFB" }}
            >
              <td className="px-3 py-2 text-foreground/85">{r.period}</td>
              <td className="px-3 py-2 text-right font-semibold" style={{ color: "#E14B4B" }}>
                {r.mine}
              </td>
              <td className="px-3 py-2 text-right text-foreground/80">{r.kospi}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


function FundAnalysisCard() {
  const followUps = [
    "수익성 관점 자세히 설명해줘",
    "구조·리스크 관점 자세히 설명해줘",
  ];
  return (
    <>
      <div
        className="rounded-2xl bg-white border shadow-sm p-4 space-y-4"
        style={{ borderColor: "#C9D3F5" }}
      >
        <div
          className="flex items-center gap-2 pb-2 border-b"
          style={{ borderColor: "#E4EAFB" }}
        >
          <span className="text-[18px]">📑</span>
          <h3 className="text-[15px] font-bold text-foreground leading-tight">
            하나원코리아증권자투자신탁[주식]Class A 진단 리포트
          </h3>
        </div>

        <Section icon="📋" title="종합 진단 의견">
          <Oneline text="시장 대비 우수한 수익률과 안정적 흐름을 보이며, 위험 대비 성과 지표도 양호한 편이에요. 최근 금리 인하 기대감으로 국내 주식 펀드에 우호적인 환경이 이어지고 있어요." />
        </Section>

        <Section
          icon="💰"
          title="수익성 관점 진단 결과"
          info="해당 상품의 성과 및 비용 관점에서 진단해드려요"
        >
          <Oneline text="수익률이 시장 수익률보다 좋은 성과를 내고 있고, 흐름도 안정적인 편이에요" />
          <HelperNote text="최근 1년간 펀드 수익률이 벤치마크(KOSPI200)를 꾸준히 상회하고 있어요. 단기 변동성도 크지 않아 장기 보유에 유리한 흐름이에요." />
          <FundReturnChart />
        </Section>

        <Section
          icon="🛡️"
          title="구조·리스크 관점 진단 결과"
          info="해당 상품의 위험, 기초정보, 기초자산 관점에서 진단해드려요"
        >
          <Oneline text="위험 대비 수익이 우수한 편이에요" />
          <HelperNote text="동일 유형 펀드 대비 위험조정 성과 지표가 상위권에 위치해요. 기초자산은 국내 대형주 중심으로 구성되어 분산도 양호한 편이에요." />
          <Bullets
            items={[
              {
                k: "정보비율 (IR)",
                v: "21%",
                note: "BM 대비 초과수익 효율",
                desc: "BM 대비 초과수익을 얼마나 안정적으로 만들어내는지 보여주는 지표예요.",
              },
              {
                k: "젠센알파",
                v: "23%",
                note: "위험조정 초과수익",
                desc: "시장 위험을 감안했을 때 추가로 만들어낸 초과수익 수준을 의미해요.",
              },
            ]}
          />
        </Section>

        <Section
          icon="🗞️"
          title="이벤트·시황 진단 결과"
          info="최근 이벤트 및 시황과 해당 펀드에 어떤 영향이 갔는지 진단해드려요"
        >
          <Oneline text="금리 인하 소식으로 인해 국내 주식 시장에 대한 기대감이 커지고 있어요" />
          <HelperNote text="최근 발생한 주요 이벤트가 해당 펀드 성과에 어떤 영향을 줬는지 정리해드려요." />
          <Bullets
            items={[
              {
                k: "한국은행 기준금리 인하",
                v: "긍정적",
                note: "유동성 확대 기대",
                desc: "금리 인하로 자금이 위험자산으로 이동하며 국내 주식 펀드에 우호적인 환경이 형성되고 있어요.",
              },
            ]}
          />
        </Section>
      </div>

      <div className="-mx-5 pt-1">
        <div className="flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {followUps.map((q) => (
            <button
              key={q}
              type="button"
              className="shrink-0 whitespace-nowrap text-[12.5px] px-3.5 py-2 rounded-full text-white font-medium shadow-sm cursor-default"
              style={{ backgroundColor: "#606CF2" }}
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function FundReturnChart() {
  const months = ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"];
  // Cumulative return (%) based on 기준가 over last 12 months
  const fund = [3, 4.8, 6.2, 7.5, 9.1, 8.8, 10.4, 11.9, 13.2, 14.5, 15.6, 16.8];
  const bm = [1, 2.2, 3.4, 4.3, 5.4, 5.2, 6.3, 7.5, 8.4, 9.3, 10.0, 10.6];
  const w = 320;
  const h = 150;
  const pad = { l: 30, r: 8, t: 12, b: 22 };
  const allVals = [...fund, ...bm];
  const minV = Math.floor(Math.min(...allVals));
  const maxV = Math.ceil(Math.max(...allVals) + 1);
  const xStep = (w - pad.l - pad.r) / (months.length - 1);
  const yScale = (v: number) =>
    pad.t + ((maxV - v) / (maxV - minV)) * (h - pad.t - pad.b);
  const toPath = (arr: number[]) =>
    arr.map((v, i) => `${i === 0 ? "M" : "L"} ${pad.l + i * xStep} ${yScale(v)}`).join(" ");
  const yTicks = [minV, Math.round((minV + maxV) / 2), maxV];

  return (
    <div className="rounded-lg border p-3" style={{ borderColor: "#E4EAFB" }}>
      <div className="flex items-center gap-3 mb-2 text-[11.5px]">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-0.5" style={{ backgroundColor: "#606CF2" }} />
          <span className="text-foreground/80">펀드 수익률</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-0.5" style={{ backgroundColor: "#A8C5FF" }} />
          <span className="text-foreground/80">BM 수익률</span>
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={yScale(t)} y2={yScale(t)} stroke="#EEF1FA" strokeWidth={1} />
            <text x={4} y={yScale(t) + 3} fontSize={9} fill="#94a3b8">
              {t}%
            </text>
          </g>
        ))}
        {months.map((m, i) => (
          <text key={m} x={pad.l + i * xStep} y={h - 6} fontSize={8} fill="#94a3b8" textAnchor="middle">
            {m}
          </text>
        ))}
        <path d={toPath(bm)} fill="none" stroke="#A8C5FF" strokeWidth={2} />
        <path d={toPath(fund)} fill="none" stroke="#606CF2" strokeWidth={2} />
        {bm.map((v, i) => (
          <circle key={`b-${i}`} cx={pad.l + i * xStep} cy={yScale(v)} r={2} fill="#A8C5FF" />
        ))}
        {fund.map((v, i) => (
          <circle key={`f-${i}`} cx={pad.l + i * xStep} cy={yScale(v)} r={2.5} fill="#606CF2" />
        ))}
        {fund.map((v, i) =>
          i % 2 === 0 ? (
            <text
              key={`fl-${i}`}
              x={pad.l + i * xStep}
              y={yScale(v) - 6}
              fontSize={8.5}
              fill="#606CF2"
              textAnchor="middle"
              fontWeight={600}
            >
              {v}
            </text>
          ) : null,
        )}
        {bm.map((v, i) =>
          i % 2 === 1 ? (
            <text
              key={`bl-${i}`}
              x={pad.l + i * xStep}
              y={yScale(v) + 11}
              fontSize={8.5}
              fill="#7B97CC"
              textAnchor="middle"
            >
              {v}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}

function HistoryPanel({
  open,
  onClose,
  history,
  onSelect,
  onClear,
}: {
  open: boolean;
  onClose: () => void;
  history: string[];
  onSelect: (q: string) => void;
  onClear: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <button
        aria-label="닫기"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />
      <aside
        className="absolute right-0 top-0 h-full w-[82%] max-w-[360px] bg-white shadow-xl flex flex-col"
        role="dialog"
        aria-label="질문 히스토리"
      >
        <div
          className="flex items-center justify-between px-4 h-14 border-b"
          style={{ borderColor: "#E4EAFB" }}
        >
          <h2 className="text-[15px] font-semibold text-foreground">최근 질문</h2>
          <button
            onClick={onClose}
            aria-label="닫기"
            className="size-9 flex items-center justify-center rounded-full hover:bg-black/5 text-foreground/80"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-3">
          {history.length === 0 ? (
            <p className="px-3 py-6 text-[13px] text-muted-foreground text-center">
              아직 질문 내역이 없어요.
            </p>
          ) : (
            <ul className="space-y-1">
              {history.map((q, i) => (
                <li key={`${q}-${i}`}>
                  <button
                    onClick={() => onSelect(q)}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-[13.5px] leading-[1.5] text-foreground hover:bg-[#F2F5FE] transition-colors"
                  >
                    {q}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {history.length > 0 && (
          <div className="px-4 py-3 border-t" style={{ borderColor: "#E4EAFB" }}>
            <button
              onClick={onClear}
              className="w-full text-[13px] text-muted-foreground hover:text-foreground py-2"
            >
              전체 기록 삭제
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
