import { Card } from "../ui/Card";

export function PrivacyNote() {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-app-ink">隐私说明</h2>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-app-muted">
        <li>数据默认只保存在当前浏览器本地。</li>
        <li>卸载浏览器、清理缓存、换设备可能导致数据丢失。</li>
        <li>建议定期导出 JSON 备份。</li>
        <li>V1 不登录、不上传数据、不接入模型 API。这不是医学诊断。</li>
      </ul>
    </Card>
  );
}
