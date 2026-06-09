import { ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import { HormuzOpportunityDialog } from "./HormuzOpportunityDialog";
import { ChinaTourismOpportunityDialog } from "./ChinaTourismOpportunityDialog";
import { PowerDemandOpportunityDialog } from "./PowerDemandOpportunityDialog";

const items = [
  {
    tag: "해상 운송 데이터",
    title: "호르무즈 해협이 막히면, 의외로 웃는 한국 기업은?",
    key: "hormuz",
  },
  {
    tag: "AI 반도체 수요",
    title: "AI가 메모리를 빨아들인다. 의외로 웃는 반도체 종목은?",
    key: "power",
  },
  {
    tag: "소비 트렌드",
    title: "유커가 돌아온대요. 백화점 대신 여기가 대세래요",
    key: "china",
  },
];

export function UnexpectedSignal() {
  const [hormuzOpen, setHormuzOpen] = useState(false);
  const [chinaOpen, setChinaOpen] = useState(false);
  const [powerOpen, setPowerOpen] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{
    down: boolean;
    startX: number;
    startScroll: number;
    moved: boolean;
    pointerId: number | null;
    ignoreClickUntil: number;
  }>({
    down: false,
    startX: 0,
    startScroll: 0,
    moved: false,
    pointerId: null,
    ignoreClickUntil: 0,
  });

  const beginDrag = (clientX: number, scrollLeft: number, pointerId?: number) => {
    dragState.current = {
      down: true,
      startX: clientX,
      startScroll: scrollLeft,
      moved: false,
      pointerId: pointerId ?? null,
      ignoreClickUntil: dragState.current.ignoreClickUntil,
    };
  };

  const moveDrag = (clientX: number, el: HTMLDivElement) => {
    if (!dragState.current.down) return;
    const dx = clientX - dragState.current.startX;
    if (Math.abs(dx) > 4) {
      dragState.current.moved = true;
    }
    el.scrollLeft = dragState.current.startScroll - dx;
  };

  const endDrag = () => {
    if (dragState.current.moved) {
      dragState.current.ignoreClickUntil = Date.now() + 250;
    }
    dragState.current.down = false;
    dragState.current.moved = false;
    dragState.current.pointerId = null;
  };

  const openSignal = (key: string | null) => {
    if (key === "hormuz") setHormuzOpen(true);
    if (key === "china") setChinaOpen(true);
    if (key === "power") setPowerOpen(true);
  };

  return (
    <div className="pb-6">
      <div
        ref={scrollerRef}
        onWheel={(e) => {
          const el = scrollerRef.current;
          if (!el) return;
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            e.preventDefault();
            el.scrollLeft += e.deltaY;
          }
        }}
        onPointerDownCapture={(e) => {
          const el = e.currentTarget;
          beginDrag(e.clientX, el.scrollLeft, e.pointerId);
        }}
        onPointerMoveCapture={(e) => {
          moveDrag(e.clientX, e.currentTarget);
          if (dragState.current.moved) e.preventDefault();
        }}
        onPointerUp={(e) => {
          endDrag();
        }}
        onPointerCancel={(e) => {
          endDrag();
        }}
        onPointerLeave={(e) => {
          if (dragState.current.pointerId === e.pointerId) {
            endDrag();
          }
        }}
        className="flex w-full min-w-0 gap-3 overflow-x-auto px-5 pb-1 cursor-grab active:cursor-grabbing select-none touch-pan-x overscroll-x-contain scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((it) => (
          <button
            key={it.key}
            data-signal-key={it.key}
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
            onClick={(e) => {
              if (Date.now() < dragState.current.ignoreClickUntil) {
                e.preventDefault();
                e.stopPropagation();
                return;
              }
              openSignal(it.key);
            }}
            className="flex-none w-[72%] min-w-[260px] max-w-[320px] text-left rounded-2xl overflow-hidden border border-border/70 bg-gradient-to-br from-[color:var(--info-soft)] via-muted to-surface-muted hover:opacity-95 transition-opacity"
          >
            <div className="p-4 pointer-events-none">
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md bg-foreground/85 text-background">
                  {it.tag}
                </span>
                <ArrowUpRight className="size-4 text-foreground/60 shrink-0" />
              </div>
              <p className="text-[14px] font-bold leading-snug text-foreground">
                {it.title}
              </p>
            </div>
          </button>
        ))}
      </div>
      <HormuzOpportunityDialog open={hormuzOpen} onOpenChange={setHormuzOpen} />
      <PowerDemandOpportunityDialog open={powerOpen} onOpenChange={setPowerOpen} />
      <ChinaTourismOpportunityDialog open={chinaOpen} onOpenChange={setChinaOpen} />
    </div>
  );
}
