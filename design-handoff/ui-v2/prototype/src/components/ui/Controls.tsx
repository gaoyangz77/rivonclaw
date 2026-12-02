import { useEffect, useState } from "react";
import * as Select from "@radix-ui/react-select";
import * as Switch from "@radix-ui/react-switch";
import * as Slider from "@radix-ui/react-slider";
import * as Checkbox from "@radix-ui/react-checkbox";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, ChevronDown, Search, Sparkles, Store, X } from "lucide-react";
import { motion } from "framer-motion";
import type { QueueItem } from "../../data/mockWorkspace";

export function ShopSelect({
  value,
  onValueChange,
}: {
  value: string;
  onValueChange: (val: string) => void;
}) {
  const options = [
    { value: "all", label: "全部授权店铺 (6)" },
    { value: "Brightloom US", label: "Brightloom US · 美国站" },
    { value: "Lumen Home DE", label: "Lumen Home DE · 德国站" },
    { value: "Nordic Nest UK", label: "Nordic Nest UK · 英国站" },
    { value: "Aurora Beauty US", label: "Aurora Beauty US · 美国站" },
  ];

  return (
    <Select.Root value={value} onValueChange={onValueChange}>
      <Select.Trigger
        aria-label="选择店铺范围"
        className="inline-flex h-8.5 items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-800 shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#0754AD]/25"
      >
        <span className="inline-flex items-center gap-1.5">
          <Store className="h-3.5 w-3.5 text-[#0754AD]" />
          <Select.Value />
        </span>
        <Select.Icon>
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          className="z-50 min-w-[210px] overflow-hidden rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-xl"
        >
          <Select.Viewport>
            {options.map((opt) => (
              <Select.Item
                key={opt.value}
                value={opt.value}
                className="relative flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-slate-700 outline-none select-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
              >
                <Select.ItemText>{opt.label}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check className="h-3.5 w-3.5 text-[#0754AD]" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

export function NiceSwitch({
  checked,
  onCheckedChange,
  label,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <Switch.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label={label}
        className="relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74] focus:outline-none focus:ring-2 focus:ring-[#086B74]/30"
      >
        <Switch.Thumb className="block h-4.5 w-4.5 rounded-full bg-white shadow-sm transition-transform data-[state=checked]:translate-x-4.5" />
      </Switch.Root>
      <span className={`text-[13px] font-medium ${checked ? "text-[#086B74]" : "text-slate-500"}`}>
        {label}
      </span>
    </div>
  );
}

export function NiceSlider({
  value,
  onValueChange,
  min = 20,
  max = 150,
  step = 5,
}: {
  value: number;
  onValueChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <Slider.Root
      value={[value]}
      onValueChange={(arr) => onValueChange(arr[0] ?? value)}
      min={min}
      max={max}
      step={step}
      aria-label="自动退款审批上限"
      className="relative flex h-5 w-28 touch-none items-center select-none"
    >
      <Slider.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-slate-200">
        <Slider.Range className="absolute h-full bg-gradient-to-r from-[#086B74] to-[#20C4D4]" />
      </Slider.Track>
      <Slider.Thumb className="block h-4 w-4 cursor-pointer rounded-full border-2 border-[#086B74] bg-white shadow-md transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#086B74]/30" />
    </Slider.Root>
  );
}

export function NiceCheckbox({
  checked,
  onCheckedChange,
  ariaLabel,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  ariaLabel: string;
}) {
  return (
    <Checkbox.Root
      checked={checked}
      onCheckedChange={(v) => onCheckedChange(v === true)}
      aria-label={ariaLabel}
      className="flex h-4.5 w-4.5 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border border-slate-300 bg-white transition-colors data-[state=checked]:border-[#0754AD] data-[state=checked]:bg-[#0754AD] focus:outline-none focus:ring-2 focus:ring-[#0754AD]/25"
    >
      <Checkbox.Indicator className="text-white">
        <Check className="h-3 w-3 stroke-[2.5]" />
      </Checkbox.Indicator>
    </Checkbox.Root>
  );
}

export function SegmentedTabs({
  id,
  options,
  value,
  onChange,
}: {
  id: string;
  options: { value: string; label: string; count?: number }[];
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-lg bg-slate-100/90 p-1 ring-1 ring-slate-200/70">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`relative inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium transition-colors ${
              active ? "text-slate-900" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {active && (
              <motion.span
                layoutId={`seg-pill-${id}`}
                transition={{ type: "spring", stiffness: 460, damping: 36 }}
                className="absolute inset-0 rounded-md bg-white shadow-xs ring-1 ring-slate-900/5"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
            {typeof opt.count === "number" && (
              <span
                className={`relative z-10 tabular-nums text-[13px] ${
                  active ? "font-semibold text-[#0754AD]" : "text-slate-500"
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function CommandPaletteModal({
  open,
  onOpenChange,
  items,
  onSwitchMode,
  onSelectShop,
  onSelectItem,
  onAskAi,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: QueueItem[];
  onSwitchMode: (mode: "byte-pro" | "ai-native") => void;
  onSelectShop: (shop: string) => void;
  onSelectItem: (item: QueueItem) => void;
  onAskAi: (q: string) => void;
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const trimmed = query.trim().toLowerCase();
  const matchedItems = items.filter(
    (it) => !trimmed || (it.title + it.shop + it.aiReason).toLowerCase().includes(trimmed)
  );

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[3px]" />
        <Dialog.Content className="fixed top-[14vh] left-1/2 z-50 w-[560px] max-w-[calc(100vw-32px)] -translate-x-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none">
          <Dialog.Title className="sr-only">全局命令与快速检索</Dialog.Title>
          <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3">
            <Search className="h-4.5 w-4.5 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && query.trim()) {
                  e.preventDefault();
                  onAskAi(query.trim());
                  onOpenChange(false);
                }
              }}
              placeholder="搜索待办、切换版本或店铺，或输入问题回车问 TK匠..."
              className="w-full bg-transparent text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <Dialog.Close asChild>
              <button
                type="button"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="关闭"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="max-h-[360px] overflow-y-auto p-2">
            {query.trim() && (
              <button
                type="button"
                onClick={() => {
                  onAskAi(query.trim());
                  onOpenChange(false);
                }}
                className="mb-2 flex w-full cursor-pointer items-center justify-between rounded-lg bg-[#E6F4F5] px-3 py-2 text-left text-[13px] font-medium text-[#086B74] hover:bg-[#D5ECEE]"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  向 TK匠 提问：「{query.trim()}」
                </span>
                <span>回车发送</span>
              </button>
            )}

            <div className="px-2.5 py-1 text-[13px] font-semibold text-slate-400">切换工作台方案</div>
            <button
              type="button"
              onClick={() => {
                onSwitchMode("byte-pro");
                onOpenChange(false);
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-[14px] text-slate-700 hover:bg-slate-100"
            >
              <span>方案 A · 字节系大厂工作台（Arco / Semi 风格）</span>
              <span className="text-[13px] text-slate-400">真图表 + 店铺榜</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSwitchMode("ai-native");
                onOpenChange(false);
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-[14px] text-slate-700 hover:bg-slate-100"
            >
              <span>方案 B · 现代 AI-Native 旗舰（shadcn / Linear 风格）</span>
              <span className="text-[13px] text-slate-400">红线滑块 + 零停顿连审</span>
            </button>

            <div className="mt-2 px-2.5 py-1 text-[13px] font-semibold text-slate-400">按店铺筛选</div>
            {["all", "Brightloom US", "Lumen Home DE", "Nordic Nest UK"].map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => {
                  onSelectShop(sp);
                  onOpenChange(false);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[14px] text-slate-700 hover:bg-slate-100"
              >
                <span>{sp === "all" ? "全部授权店铺 (6)" : sp}</span>
                <span className="text-[13px] text-slate-400">切换范围</span>
              </button>
            ))}

            <div className="mt-2 px-2.5 py-1 text-[13px] font-semibold text-slate-400">直达待决事项</div>
            {matchedItems.map((it) => (
              <button
                key={it.id}
                type="button"
                onClick={() => {
                  onSelectItem(it);
                  onOpenChange(false);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-[14px] text-slate-700 hover:bg-slate-100"
              >
                <span className="truncate pr-3">{it.title}</span>
                <span className="shrink-0 text-[13px] text-slate-400 tabular-nums">{it.deadline}</span>
              </button>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
