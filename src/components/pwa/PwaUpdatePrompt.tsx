import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { registerSW } from "virtual:pwa-register";
import { Button } from "../ui/Button";

export function PwaUpdatePrompt() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const updateServiceWorkerRef = useRef<((reloadPage?: boolean) => Promise<void>) | undefined>(undefined);

  useEffect(() => {
    const update = registerSW({
      immediate: true,
      onNeedRefresh() {
        setNeedRefresh(true);
      },
    });
    updateServiceWorkerRef.current = update;
  }, []);

  if (!needRefresh) return null;

  return (
    <div className="fixed bottom-24 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-lg border border-teal-200 bg-white px-4 py-3 shadow-soft md:bottom-6 md:left-auto md:right-6">
      <div>
        <p className="text-sm font-semibold text-app-ink">发现新版本</p>
        <p className="mt-0.5 text-xs text-app-muted">刷新后即可使用，当前本地记录不会丢失。</p>
      </div>
      <Button
        variant="primary"
        onClick={() => updateServiceWorkerRef.current?.(true)}
        className="shrink-0"
      >
        <RefreshCw size={16} />
        刷新
      </Button>
    </div>
  );
}
