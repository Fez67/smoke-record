import { useState, type FormEvent } from "react";
import { Calculator, ShieldAlert } from "lucide-react";
import {
  GLOBAL_LIFE_EXPECTANCY_FLOOR,
  calculateRecommendedLimit,
  type LimitQuestionnaire,
  type LimitRecommendation,
  validateLimitQuestionnaire,
} from "../../lib/limit-recommendation";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { HealthStatusSelector } from "./HealthStatusSelector";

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
    const validationError = validateLimitQuestionnaire(form);
    if (validationError) return setError(validationError);
    setResult(calculateRecommendedLimit(form));
  }

  return (
    <Modal open={open} title="生成减量计划建议" onClose={onClose}>
      {!result ? (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-5 text-amber-900">
            不存在安全吸烟量。本工具根据当前记录生成第一阶段减量起点，不是医学诊断或寿命预测。希望存活年龄最低参考全球平均值 {GLOBAL_LIFE_EXPECTANCY_FLOOR} 岁。
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="目前年龄" value={form.age} onChange={(value) => updateNumber("age", value)} />
            <NumberField label="目前烟龄" value={form.smokingYears} onChange={(value) => updateNumber("smokingYears", value)} />
            <NumberField label="当前日均数量" value={form.currentDaily} onChange={(value) => updateNumber("currentDaily", value)} />
            <NumberField label="希望存活年龄" value={form.desiredAge} onChange={(value) => updateNumber("desiredAge", value)} />
          </div>
          <HealthStatusSelector
            value={form.healthStatus}
            onChange={(healthStatus) => {
              setForm((current) => ({ ...current, healthStatus }));
              setResult(null);
              setError("");
            }}
          />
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
          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold leading-5 text-app-red" role="alert">
              {error}
            </p>
          ) : null}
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
              <span className="text-sm font-semibold text-app-muted">建议每日减量起点</span>
            </div>
            <p className="mt-2 text-4xl font-semibold text-app-ink">{result.recommendedLimit} 次</p>
            <p className="mt-3 text-sm leading-6 text-app-ink">{result.summary}</p>
          </div>
          {result.status === "reduction" ? (
            <>
              <div className="rounded-lg border border-app-line bg-app-soft/50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-app-ink">第一阶段减量比例</span>
                  <span className="text-lg font-semibold text-app-teal">{Math.round(result.reductionRate * 100)}%</span>
                </div>
                <p className="mt-1 text-xs text-app-muted">建议先减少 {result.recommendedReduction} 次，再根据实际执行情况继续调整。</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-app-ink">计算因素</h3>
                <div className="mt-2 divide-y divide-app-line rounded-lg border border-app-line">
                  {result.factors.map((factor) => (
                    <div key={factor.key} className="flex items-start justify-between gap-4 px-3 py-2.5">
                      <div>
                        <p className="text-sm font-semibold text-app-ink">{factor.label}</p>
                        <p className="mt-0.5 text-xs leading-5 text-app-muted">{factor.detail}</p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-app-teal">+{Math.round(factor.rate * 100)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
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
              应用为每日限额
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
