import { Check, ArrowLeft, Loader2, ArrowRight } from "lucide-react";
import "./forms.css";

export function FormSteps({ labels, step }: { labels: string[]; step: number }) {
  return (
    <ol className="form-steps" aria-label="Progression">
      {labels.map((label, i) => (
        <li key={label} aria-current={i === step ? "step" : undefined} className={i < step ? "done" : undefined}>
          <span>{i < step ? <Check size={15} strokeWidth={2.6} aria-hidden="true" /> : i + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  );
}

export function FormActions({ label, busy, back }: { label: string; busy: string; back?: () => void }) {
  return (
    <div className="form-actions">
      {back && <button type="button" className="previous" disabled={!!busy} onClick={back}>
        <ArrowLeft size={17} aria-hidden="true" /> Retour
      </button>}
      <button type="submit" className="primary" disabled={!!busy}>
        {busy ? <><Loader2 className="animate-spin" size={18} aria-hidden="true" />{busy}</> :
          <>{label} <ArrowRight size={18} aria-hidden="true" /></>}
      </button>
    </div>
  );
}
