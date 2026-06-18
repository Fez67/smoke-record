import { useState, type FormEvent } from "react";
import { Calculator, ShieldAlert } from "lucide-react";
import {
  calculateRecommendedLimit,
  type HealthStatus,
  type LimitQuestionnaire,
  type LimitRecommendation,
} from "../../lib/limit-recommendation";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

type LimitRecommendationModalProps = {
  open: boolean;
  onClose: () => void;
  onApply: (limit: number) => void;
};

const initialForm: LimitQuestionnaire = {
  age: 30,
  smokingYears: 5,
  currentDaily: 10,
  healthStatus: "good",
  smokingRelatedDisease: false,
  desiredAge: 80,
};

export function LimitRecommendationModal({ open, onClose, onApply }: LimitRecommendationModalProps) {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState<LimitRecommendation | null>(null);
  const [error, setError] = useState("");

  function updateNumber(field: keyof Pick<LimitQuestionnaire, "age" | "smokingYears" | "currentDaily" | "desiredAge">, value: string) {
    setForm((current) => ({ ...current, [field]: Math.max(0, Number(value)) }));
    setResult(null);
    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.age <= 0 || form.age > 120) return setError("请输入有效年龄。");
    if (form.smokingYears > form.age) return setError("烟龄不能大于当前年龄。");
    if (form.currentDaily > 100) return setError("当前日均数量应在 0 到 100 之间。");
    if (form.desiredAge <= form.age || form.desiredAge > 130) return setError("希望存活年龄应大于当前年龄。");
    setResult(calculateRecommendedLimit(form));
  }

  return (
    <Modal open={open} title="推荐每日限额" onClose={onClose}>
      {!result ? (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-5 text-amber-900">
            不存在安全吸烟量。本工具只生成减量参考，不是医学诊断，也不会建议增加吸烟量。
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="目前年龄" value={form.age} onChange={(value) => updateNumber("age", value)} />
            <NumberField label="目前烟龄" value={form.smokingYears} onChange={(value) => updateNumber("smokingYears", value)} />
            <NumberField label="当前日均数量" value={form.currentDaily} onChange={(value) => updateNumber("currentDaily", value)} />
            <NumberField label="希望存活年龄" value={form.desiredAge} onChange={(value) => updateNumber("desiredAge", value)} />
          </div>
          <label className="block">
            <span className="text-sm font-semibold text-app-ink">目前身体健康情况</span>
            <select
              value={form.healthStatus}
              onChange={(event) => {
                setForm((current) => ({ ...current, healthStatus: event.target.value as HealthStatus }));
                setResult(null);
              }}
              className="mt-2 h-11 w-full rounded-lg border border-app-line bg-white px-3 text-sm outline-none focus:border-app-teal focus:ring-2 focus:ring-teal-100"
            >
              <option value="good">总体良好</option>
              <option value="minor">偶有不适或体检异常</option>
              <option value="chronic">有慢性健康问题</option>
              <option value="serious">有严重健康问题</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-4 rounded-lg border border-app-line bg-app-soft/50 p-3">
            <span>
              <span className="block text-sm font-semibold text-app-ink">是否已因吸烟患病</span>
              <span className="block text-xs text-app-muted">包括医生明确指出与吸烟相关的疾病。</span>
            </span>
            <input
              type="checkbox"
              checked={form.smokingRelatedDisease}
              onChange={(event) => {
                setForm((current) => ({ ...current, smokingRelatedDisease: event.target.checked }));
                setResult(null);
              }}
              className="h-5 w-5 accent-app-teal"
            />
          </label>
          {error ? <p className="text-sm font-semibold text-app-red">{error}</p> : null}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={onClose}>
              取消
            </Button>
            <Button type="submit" variant="primary">
              <Calculator size={17} />
              计算
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div
            className={[
              "rounded-lg border p-4",
              result.status === "reduction" ? "border-teal-200 bg-teal-50" : "border-red-200 bg-red-50",
            ].join(" ")}
          >
            <div className="flex items-center gap-2">
              <ShieldAlert size={18} className={result.status === "reduction" ? "text-app-teal" : "text-app-red"} />
              <span className="text-sm font-semibold text-app-muted">每日参考限额</span>
            </div>
            <p className="mt-2 text-4xl font-semibold text-app-ink">{result.recommendedLimit} 次</p>
            <p className="mt-3 text-sm leading-6 text-app-ink">{result.summary}</p>
          </div>
          {result.status === "reduction" ? (
            <p className="text-sm leading-6 text-app-muted">
              计算方式：以当前日均数量为基准，基础减量 15%，再根据年龄、烟龄和健康情况增加权重，最高减量 50%。
            </p>
          ) : null}
          <p className="text-xs leading-5 text-app-muted">
            戒烟比单纯减量更有健康收益。如有疾病、戒断不适或用药需求，请咨询医生或专业戒烟服务。
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => setResult(null)}>
              重新填写
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                onApply(result.recommendedLimit);
                onClose();
              }}
            >
              采用此限额
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

type NumberFieldProps = {
  label: string;
  value: number;
  onChange: (value: string) => void;
};

function NumberField({ label, value, onChange }: NumberFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-app-ink">{label}</span>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-11 w-full rounded-lg border border-app-line bg-white px-3 text-sm outline-none focus:border-app-teal focus:ring-2 focus:ring-teal-100"
      />
    </label>
  );
}
