import { AppearanceSettings } from "../../components/settings/AppearanceSettings";
import { DataBackup } from "../../components/settings/DataBackup";
import { PrivacyNote } from "../../components/settings/PrivacyNote";
import { ReasonManager } from "../../components/settings/ReasonManager";
import { TargetSettings } from "../../components/settings/TargetSettings";
import { useSmokeStore } from "../../state/smoke-store-context";
import { normalizeAppearance } from "../../lib/theme";

export function ProfilePage() {
  const store = useSmokeStore();
  return (
    <div className="space-y-4">
      <header className="motion-card flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-app-muted">设置与备份</p>
          <h1 className="mt-1 text-3xl font-semibold text-app-ink">我的</h1>
        </div>
        <AppearanceSettings
          appearance={normalizeAppearance(store.data.settings.appearance)}
          onChange={(appearance) => store.updateSettings({ appearance })}
        />
      </header>
      <div className="grid items-start gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 lg:self-stretch [&>section]:h-full">
          <TargetSettings settings={store.data.settings} onChange={store.updateSettings} />
        </div>
        <div className="lg:col-span-5 lg:self-stretch [&>section]:h-full">
          <ReasonManager
            reasons={store.allReasons}
            onAdd={store.addReason}
            onHide={store.hideReason}
            onRestore={store.restoreReason}
            onDelete={store.deleteReason}
          />
        </div>
        <div className="lg:col-span-5 [&>section]:h-full">
          <DataBackup data={store.data} onImport={store.replaceData} onClear={store.clearData} />
        </div>
        <div className="lg:col-span-7 [&>section]:h-full">
          <PrivacyNote />
        </div>
      </div>
    </div>
  );
}
