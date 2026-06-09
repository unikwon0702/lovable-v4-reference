import { Drawer, DrawerPortal, DrawerOverlay } from "@/components/ui/drawer";
import { Drawer as DrawerPrimitive } from "vaul";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Star, Plus, X } from "lucide-react";
import { useState } from "react";

type Item = { category: string; name: string };

const INITIAL: Item[] = [
  { category: "주식", name: "삼성전자" },
  { category: "주식", name: "엔비디아 (NVDA)" },
  { category: "ETF", name: "TIGER 미국S&P500" },
  { category: "펀드", name: "KCGI코리아투자증권투자신탁" },
  { category: "채권", name: "국고채 10년" },
];

function categoryBadgeClass(category: string) {
  switch (category) {
    case "주식":
      return "bg-[oklch(0.95_0.03_255)] text-[oklch(0.45_0.15_255)]";
    case "ETF":
      return "bg-[oklch(0.95_0.04_180)] text-[oklch(0.42_0.13_200)]";
    case "펀드":
      return "bg-[oklch(0.96_0.04_140)] text-[oklch(0.42_0.12_150)]";
    case "채권":
      return "bg-[oklch(0.95_0.02_290)] text-[oklch(0.42_0.13_290)]";
    default:
      return "bg-muted text-muted-foreground";
  }
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function SettingsDialog({ open, onOpenChange }: Props) {
  const [watchlist, setWatchlist] = useState<Item[]>(INITIAL);
  const [added, setAdded] = useState<Set<string>>(new Set(INITIAL.map((i) => i.name)));
  const [pendingRemove, setPendingRemove] = useState<Item | null>(null);

  const confirmRemove = () => {
    if (!pendingRemove) return;
    setWatchlist((prev) => prev.filter((i) => i.name !== pendingRemove.name));
    setAdded((prev) => {
      const next = new Set(prev);
      next.delete(pendingRemove.name);
      return next;
    });
    setPendingRemove(null);
  };

  const toggleAdded = (item: Item) => {
    if (added.has(item.name)) {
      setPendingRemove(item);
    } else {
      setAdded((prev) => new Set(prev).add(item.name));
    }
  };

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerPortal>
          <DrawerOverlay />
          <DrawerPrimitive.Content className="fixed inset-0 z-50 flex h-full flex-col bg-background max-w-[480px] mx-auto focus:outline-none">
            <DrawerPrimitive.Title className="sr-only">설정</DrawerPrimitive.Title>

            <div className="flex-1 overflow-y-auto px-6 pt-[max(16px,env(safe-area-inset-top))] pb-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-[18px] font-bold tracking-tight text-foreground">설정</h2>
                <button
                  onClick={() => onOpenChange(false)}
                  aria-label="닫기"
                  className="size-8 -mr-1 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted/60"
                >
                  <X className="size-4.5" />
                </button>
              </div>

              <Tabs defaultValue="watchlist" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="watchlist">관심종목설정</TabsTrigger>
                  <TabsTrigger value="notifications">알림설정</TabsTrigger>
                </TabsList>

                <TabsContent value="watchlist" className="space-y-2">
                  {watchlist.length === 0 && (
                    <p className="text-center text-[13px] text-muted-foreground py-8">
                      관심종목이 없어요
                    </p>
                  )}
                  {watchlist.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-xl border border-border/60 px-3.5 py-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${categoryBadgeClass(item.category)}`}>
                          {item.category}
                        </span>
                        <span className="text-[14px] font-semibold text-foreground truncate">
                          {item.name}
                        </span>
                      </div>
                      <button
                        onClick={() => toggleAdded(item)}
                        aria-label={added.has(item.name) ? "관심종목 제거" : "관심종목 추가"}
                        className={`shrink-0 flex items-center gap-1 text-[11.5px] font-semibold px-2.5 py-1.5 rounded-full border transition-colors ${
                          added.has(item.name)
                            ? "bg-[color:var(--brand-sub)] text-white border-[color:var(--brand-sub)]"
                            : "bg-card text-foreground/80 border-border/60 hover:bg-muted/40"
                        }`}
                      >
                        {added.has(item.name) ? <Star className="size-3 fill-current" /> : <Plus className="size-3" />}
                        관심
                      </button>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="notifications" className="space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-border/60 px-3.5 py-3.5">
                    <span className="text-[14px] font-medium text-foreground">관심 종목 알림</span>
                    <NotificationSwitch />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-border/60 px-3.5 py-3.5">
                    <span className="text-[14px] font-medium text-foreground">보유 종목 알림</span>
                    <NotificationSwitch />
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </DrawerPrimitive.Content>
        </DrawerPortal>
      </Drawer>

      <AlertDialog open={!!pendingRemove} onOpenChange={(o) => !o && setPendingRemove(null)}>
        <AlertDialogContent className="max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[18px] font-bold">
              관심그룹에서 삭제하시겠습니까?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13.5px]">
              등록그룹 : 관심종목 1
              {pendingRemove && (
                <span className="block mt-1 text-foreground/80 font-medium">
                  {pendingRemove.category} · {pendingRemove.name}
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-2 sm:gap-2">
            <AlertDialogCancel className="flex-1 m-0">취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRemove}
              className="flex-1 bg-[oklch(0.25_0.08_265)] text-white hover:bg-[oklch(0.22_0.08_265)]"
            >
              종목 삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function NotificationSwitch() {
  const [on, setOn] = useState(false);
  return <Switch checked={on} onCheckedChange={setOn} />;
}
