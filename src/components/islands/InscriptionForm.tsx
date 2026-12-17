import { useEffect, useRef, useState, type SubmitEvent, type ReactNode } from "react";
import {
  ArrowUpRight, CheckCircle2, ChevronDown, Eye, EyeOff, LockKeyhole,
  Mail, Pencil, Plus, Store, Ticket,
} from "lucide-react";
import { creerCompte, getPaysActifs, type PaysActif } from "@/lib/services/inscriptionService";
import { FormActions, FormSteps } from "./FormSteps";
import "./inscription.css";

const steps = ["Entreprise", "Accès", "Vérification"];
const titles = ["Votre entreprise", "Vos identifiants", "Vérifiez vos informations"];
const empty = {
  denominationEntreprise: "", pays: "", numeroEntreprise: "", emailEntreprise: "",
  codeParrain: "", email: "", password: "", confirmPassword: "",
};
type FieldName = keyof typeof empty;
type Errors = Partial<Record<FieldName, string>>;
const validEmail =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

function localNumber(value: string, prefix: string) {
  const number = value.replace(/[\s().-]/g, "");
  if (!prefix) return number;
  const international = number.replace(/^00/, "+");
  return international.startsWith(prefix) ? international.slice(prefix.length) : international;
}

function Field({ name, label, error, children }: {
  name: FieldName; label: string; error?: string; children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className="control">{children}</div>
      {error && <p role="alert" id={name + "-error"} className="field-error">{error}</p>}
    </div>
  );
}

function Strength({ value }: { value: string }) {
  const score = value.length < 8 ? 0 : 1 + [value.length >= 12, /[A-Z]/.test(value), /\d/.test(value), /[^a-zA-Z\d]/.test(value)].filter(Boolean).length;
  return (
    <div className="strength" id="password-tip">
      <span>8 caractères minimum</span>
      {value && <span aria-live="polite">
        <meter min={0} max={5} value={score} aria-label="Robustesse du mot de passe" />
        {["Trop court", "Très faible", "Faible", "Moyen", "Fort", "Très fort"][score]}
      </span>}
    </div>
  );
}

export default function InscriptionForm() {
  const [step, setStep] = useState(0);
  const [fields, setFields] = useState(empty);
  const [countries, setCountries] = useState<PaysActif[]>([]);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState({ password: false, confirmPassword: false });
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const locked = useRef(false);
  const card = useRef<HTMLDivElement>(null);
  const previous = useRef(step);

  useEffect(() => {
    if (!loading) return;
    let active = true;
    getPaysActifs().then(({ data }) => {
      if (!active) return;
      setCountries(data);
      if (data.length === 1) setFields(f => ({ ...f, pays: String(data[0].id) }));
      setLoading(false);
    });
    return () => { active = false; };
  }, [loading]);

  useEffect(() => {
    if (previous.current === step) return;
    previous.current = step;
    card.current?.querySelector("h2")?.focus({ preventScroll: true });
    if (card.current && card.current.getBoundingClientRect().top < 80) {
      card.current.scrollIntoView({ block: "start" });
    }
  }, [step]);

  const country = countries.find(p => String(p.id) === fields.pays);
  const prefix = country?.indicatif ? "+" + country.indicatif.replace(/\D/g, "") : "";
  const phone = localNumber(fields.numeroEntreprise, prefix);
  const email = fields.email.trim().toLowerCase();
  const companyEmail = fields.emailEntreprise.trim().toLowerCase();
  const referral = fields.codeParrain.trim().toUpperCase();

  function update(name: FieldName, value: string) {
    setFields(f => {
      const next = { ...f, [name]: value };
      if (name === "emailEntreprise" && f.email === f.emailEntreprise) next.email = value;
      return next;
    });
    setErrors(e => ({
      ...e, [name]: undefined,
      ...(name === "password" ? { confirmPassword: undefined } : {}),
      ...(name === "pays" ? { numeroEntreprise: undefined } : {}),
    }));
    setFailure("");
  }

  function input(name: FieldName) {
    return {
      name, id: name, value: fields[name], required: name !== "codeParrain",
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? name + "-error" : name === "password" ? "password-tip" : undefined,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => update(name, event.target.value),
    };
  }

  function move(to: number) {
    setStep(to);
    setVisible({ password: false, confirmPassword: false });
    setErrors({});
    setFailure("");
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current || loading || !countries.length) return;
    const invalid: Errors = {};
    if (step === 0) {
      if (!fields.denominationEntreprise.trim()) invalid.denominationEntreprise = "Indiquez le nom de votre entreprise.";
      if (!country) invalid.pays = "Sélectionnez votre pays.";
      if (!/^\d{5,15}$/.test(phone) || (prefix + phone).length > 16)
        invalid.numeroEntreprise = "Vérifiez le numéro et l’indicatif du pays.";
      if (!validEmail.test(companyEmail)) invalid.emailEntreprise = "Saisissez une adresse e-mail valide.";
    } else if (step === 1) {
      if (!validEmail.test(email)) invalid.email = "Saisissez une adresse e-mail valide.";
      if (fields.password.length < 8) invalid.password = "Utilisez au moins 8 caractères.";
      if (!fields.confirmPassword || fields.confirmPassword !== fields.password)
        invalid.confirmPassword = "Les deux mots de passe doivent être identiques.";
    }
    const first = Object.keys(invalid)[0];
    if (first) {
      setErrors(invalid);
      document.getElementById(first)?.focus();
      return;
    }
    if (step < 2) return move(step + 1);
    locked.current = true;
    setSubmitting(true);
    setFailure("");
    try {
      const result = await creerCompte({
        denominationEntreprise: fields.denominationEntreprise.trim(),
        emailEntreprise: companyEmail, numeroEntreprise: prefix + phone, pays: Number(fields.pays),
        email, password: fields.password, confirmPassword: fields.confirmPassword,
        codeParrain: referral || undefined,
      });
      if (result.success) {
        setFields(empty);
        move(3);
      } else setFailure(result.message || "Création impossible. Veuillez réessayer.");
    } finally {
      locked.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="registration-card ateliya-form" ref={card}>
      {step === 3 ? (
        <div className="result">
          <CheckCircle2 size={50} aria-hidden="true" />
          <h2 tabIndex={-1}>Votre compte est créé !</h2>
          <p>Ouvrez Ateliya et connectez-vous avec l’adresse et le mot de passe que vous venez de choisir.</p>
          <a className="primary" href="https://malliya.ateliya.com" target="_blank" rel="noopener noreferrer">
            Accéder à mon espace <ArrowUpRight size={18} />
          </a>
          <a className="text-link" href="/">Retour à l’accueil</a>
        </div>
      ) : (
        <>
          <FormSteps labels={steps} step={step} />
          <h2 tabIndex={-1} id="register-step">{titles[step]}</h2>
          <form noValidate method="post" aria-labelledby="register-step" onSubmit={submit}>
            {step === 0 && (
              <div className="form-body">
                <Field name="denominationEntreprise" label="Nom de l’entreprise" error={errors.denominationEntreprise}>
                  <Store size={18} aria-hidden="true" />
                  <input {...input("denominationEntreprise")} placeholder="Atelier Awa" maxLength={100} autoComplete="organization" />
                </Field>
                <div className="pair">
                  <Field name="pays" label="Pays" error={errors.pays}>
                    <select {...input("pays")} disabled={loading || !countries.length}>
                      <option value="" disabled>{loading ? "Chargement…" : "Choisir un pays"}</option>
                      {countries.map(item => <option key={item.id} value={item.id}>{item.libelle}</option>)}
                    </select>
                    <ChevronDown size={17} aria-hidden="true" />
                  </Field>
                  <Field name="numeroEntreprise" label="Téléphone" error={errors.numeroEntreprise}>
                    {prefix && <span className="dial">{prefix}</span>}
                    <input {...input("numeroEntreprise")} type="tel" autoComplete="tel-national" maxLength={24}
                      placeholder="07 00 00 00 00" onBlur={() => {
                        if (prefix && /^(\+|00)/.test(fields.numeroEntreprise.trim()) && /^\d+$/.test(phone)) update("numeroEntreprise", phone);
                      }} />
                  </Field>
                </div>
                {!loading && !countries.length && <p className="alert" role="alert">
                  La liste des pays est indisponible. <button type="button" className="text-link" onClick={() => setLoading(true)}>Réessayer</button>
                </p>}
                <Field name="emailEntreprise" label="E-mail de l’entreprise" error={errors.emailEntreprise}>
                  <Mail size={18} aria-hidden="true" />
                  <input {...input("emailEntreprise")} type="email" placeholder="contact@atelier.com" maxLength={100} autoComplete="email" />
                </Field>
                <details open={!!fields.codeParrain || undefined}>
                  <summary><Plus size={17} aria-hidden="true" /> Code de parrainage <span>(facultatif)</span></summary>
                  <div className="control">
                    <Ticket size={18} aria-hidden="true" />
                    <input {...input("codeParrain")} aria-label="Code de parrainage" maxLength={32} autoComplete="off" placeholder="ATL-XXXX" />
                  </div>
                </details>
              </div>
            )}
            {step === 1 && (
              <div className="form-body">
                <Field name="email" label="E-mail de connexion" error={errors.email}>
                  <Mail size={18} aria-hidden="true" />
                  <input {...input("email")} type="email" maxLength={100} autoComplete="username" placeholder="vous@atelier.com" />
                </Field>
                {(["password", "confirmPassword"] as const).map(name => {
                  const first = name === "password";
                  const label = first ? "Mot de passe" : "Confirmer le mot de passe";
                  return <div key={name}>
                    <Field name={name} label={label} error={errors[name]}>
                      <LockKeyhole size={18} aria-hidden="true" />
                      <input {...input(name)} type={visible[name] ? "text" : "password"} autoComplete="new-password" maxLength={128} />
                      <button className="eye" type="button" aria-label={(visible[name] ? "Masquer " : "Afficher ") + (first ? "le mot de passe" : "la confirmation")}
                        onClick={() => setVisible(v => ({ ...v, [name]: !v[name] }))}>
                        {visible[name] ? <EyeOff size={19} /> : <Eye size={19} />}
                      </button>
                    </Field>
                    {first && <Strength value={fields.password} />}
                  </div>;
                })}
              </div>
            )}
            {step === 2 && (
              <div className="form-body">
                {[
                  { title: "Entreprise", rows: [
                    ["Nom", fields.denominationEntreprise.trim()], ["Pays", country?.libelle],
                    ["Téléphone", prefix + " " + phone], ["E-mail", companyEmail], ["Parrainage", referral],
                  ] },
                  { title: "Accès", rows: [["E-mail de connexion", email]] },
                ].map(({ title, rows }, i) => (
                  <section className="recap" key={title}>
                    <header><strong>{title}</strong>
                      <button type="button" disabled={submitting} aria-label={"Modifier · " + title} onClick={() => move(i)}>
                        <Pencil size={14} aria-hidden="true" /> Modifier
                      </button>
                    </header>
                    <dl>{rows.map(([label, value]) => value && (
                      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                    ))}</dl>
                  </section>
                ))}
                <p className="note">En créant votre compte, vous acceptez nos <a className="text-link" href="/conditions" target="_blank" rel="noopener">conditions d’utilisation</a> et notre <a className="text-link" href="/politique" target="_blank" rel="noopener">politique de confidentialité</a>.</p>
                {failure && <p className="alert" role="alert">{failure}</p>}
              </div>
            )}
            {step === 0 && !loading && !countries.length ? null :
              <FormActions label={step === 2 ? "Créer mon compte" : "Continuer"}
                busy={submitting ? "Création…" : loading ? "Chargement…" : ""} back={step ? () => move(step - 1) : undefined} />}
          </form>
          {step === 0 && <p className="note login">Déjà inscrit ? <a className="text-link" href="https://malliya.ateliya.com">Se connecter</a></p>}
        </>
      )}
    </div>
  );
}
