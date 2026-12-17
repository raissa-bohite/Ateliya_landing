import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight, Check, CheckCircle2, CircleAlert, Clock, Loader2, Mail,
  Phone, User, X, RefreshCw, Store,
} from "lucide-react";
import { FormActions, FormSteps } from "./FormSteps";
import "./abonnement.css";

import {
  formaterMontant,
  verifierAdminParEmail,
  initierPaiementAbonnement,
  verifierStatutPaiement,
  type VerifyAdminResponse,
  type ModuleBackend,
  type InitiatePaymentPayload,
  type PaysOption,
} from "@/lib/services/abonnementService";

type Etape = "email" | "paiement" | "confirmation";
type MethodePaiement = "wave" | "orange_money" | "mtn" | "moov";
const ETAPES: Etape[] = ["email", "paiement", "confirmation"];

const METHODES_PAIEMENT: {
  id: MethodePaiement;
  label: string;
  logo: string;
}[] = [
  {
    id: "wave",
    label: "Wave",
    logo: "/wave_logo.webp",
  },
  {
    id: "orange_money",
    label: "Orange Money",
    logo: "/Orange_logo.png",
  },
  {
    id: "mtn",
    label: "MTN MoMo",
    logo: "/MTN_Logo.png",
  },
  {
    id: "moov",
    label: "Moov Money",
    logo: "/moov_logo.png",
  },
];

function sanitizeRedirectUrl(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw) return null;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

interface Props {
  plan: ModuleBackend;
  periodicite: InitiatePaymentPayload["periodicite"];
  pays: PaysOption;
  onClose: () => void;
}

export default function AbonnementModal({ plan, periodicite, pays, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [etape, setEtape] = useState<Etape>("email");
  const [email, setEmail] = useState("");
  const [admin, setAdmin] = useState<VerifyAdminResponse | null>(null);
  const [methode, setMethode] = useState<MethodePaiement | null>(null);
  const [nomPayeur, setNomPayeur] = useState("");
  const [telephonePayeur, setTelephonePayeur] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<
    "pending" | "success" | "failed" | "expired"
  >("pending");

  const [phoneError, setPhoneError] = useState("");
  const [methodError, setMethodError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Le forfait de l'API porte déjà son prix et sa période : pas de recalcul.
  const montant = Number(plan.montant);

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    return () => {
      modal.close();
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, []);

  const index = ETAPES.indexOf(etape);
  const methodLabel = METHODES_PAIEMENT.find(item => item.id === methode)?.label;
  const amount = formaterMontant(montant).replaceAll("\u202f", "\u00a0");
  const panel = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (panel.current) {
      panel.current.scrollTop = 0;
      panel.current.querySelector("h2")?.focus({ preventScroll: true });
    }
  }, [etape, paymentStatus]);

  function changeStep(step: Etape) {
    setError("");
    setPhoneError("");
    setMethodError("");
    setStatusMessage("");
    setEtape(step);
  }

  async function verify() {
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError("Saisissez une adresse e-mail valide.");
      document.getElementById("admin-email")?.focus();
      return;
    }
    const result = await verifierAdminParEmail(address);
    if (!result.success || result.adminId == null) {
      setError(result.message || "Compte introuvable. Vérifiez l’e-mail de l’administrateur.");
      return;
    }
    if (admin && admin.adminId !== result.adminId) {
      setMethode(null);
      setTelephonePayeur("");
      setNomPayeur("");
    }
    setEmail(address);
    setAdmin(result);
    changeStep("paiement");
  }

  async function pay() {
    if (!methode) setMethodError("Sélectionnez votre opérateur.");
    const telephone = telephonePayeur.replace(/[\s().-]/g, "");
    const valid = /^\+?\d{8,15}$/.test(telephone);
    if (!valid) setPhoneError("Saisissez un numéro de 8 à 15 chiffres.");
    if (!methode || !valid) {
      panel.current?.querySelector<HTMLInputElement>(!methode ? 'input[name="operator"]' : '#payer-phone')?.focus();
      return;
    }
    if (admin?.adminId == null) return changeStep("email");
    const session = await initierPaiementAbonnement({
      adminEmail: email,
      adminId: admin.adminId,
      moduleId: plan.id,
      methodePaiement: methode,
      periodicite,
      montant,
      nomPayeur: nomPayeur.trim(),
      telephonePayeur: telephone,
    });
    if (!session.sessionId) {
      setError("La référence de paiement est indisponible. Contactez l’équipe avant de réessayer.");
      return;
    }
    setSessionId(session.sessionId);
    setRedirectUrl(sanitizeRedirectUrl(session.redirectUrl));
    setPaymentStatus("pending");
    changeStep("confirmation");
  }

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError("");
    try {
      if (etape === "email") await verify();
      else await pay();
    } catch (reason) {
      if (reason instanceof TypeError || reason instanceof SyntaxError) {
        setError("Impossible de confirmer la demande. Vérifiez votre paiement avant de réessayer.");
      } else {
        setError(reason instanceof Error ? reason.message : "La demande n’a pas abouti. Veuillez réessayer.");
      }
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  async function checkStatus() {
    if (!sessionId || busy.current) return;
    busy.current = true;
    setLoading(true);
    setStatusMessage("");
    try {
      const { status } = await verifierStatutPaiement(sessionId);
      setPaymentStatus(status);
      if (status === "pending") setStatusMessage("Pas encore de confirmation. Vérifiez à nouveau dans quelques instants.");
    } catch {
      setStatusMessage("Vérification impossible pour le moment. Réessayez sans relancer le paiement.");
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  return createPortal(
    <dialog ref={dialog} className="subscription-dialog" aria-labelledby="chosen-plan"
      onCancel={onClose} onClick={event => { if (event.target === dialog.current) onClose(); }}>
      <div className="ateliya-form checkout" ref={panel}>
        <header className="selection">
          <button type="button" onClick={onClose} aria-label="Fermer"><X size={19} /></button>
          <div className="selection-caption">Abonnement · {pays.libelle}</div>
          <div id="chosen-plan">{plan.description}</div>
          <p><strong>{amount}</strong> pour {plan.duree} mois</p>
        </header>
        <div className="checkout-body">
          <FormSteps labels={["Compte", "Paiement", "Confirmation"]} step={index} />
          {etape === "email" && (
            <form noValidate method="post" onSubmit={submit} aria-labelledby="account-heading">
              <h2 id="account-heading" tabIndex={-1}>Retrouvez votre compte</h2>
              <p className="hint">Utilisez l’adresse de connexion de l’administrateur de votre espace Ateliya.</p>
              <div className="form-body">
                <div className="field">
                  <label htmlFor="admin-email">E-mail de l’administrateur</label>
                  <div className="control">
                    <Mail size={18} aria-hidden="true" />
                    <input type="email" id="admin-email" name="email" autoComplete="email" required
                      disabled={loading} value={email} placeholder="vous@atelier.com"
                      aria-invalid={!!error} aria-describedby={error ? "account-error" : undefined}
                      onChange={e => { setEmail(e.target.value); setError(""); }} />
                  </div>
                  {error && <p className="field-error" id="account-error" role="alert">{error}</p>}
                </div>
              </div>
              <FormActions label="Vérifier et continuer" busy={loading ? "Vérification…" : ""} />
              <p className="note">Première visite ? <a href="/inscription" className="text-link">Créer un compte gratuitement</a></p>
            </form>
          )}
          {etape === "paiement" && (
            <form noValidate method="post" onSubmit={submit} aria-labelledby="pay-heading">
              <h2 id="pay-heading" tabIndex={-1}>Paiement mobile</h2>
              <p className="account-name"><Store size={16} aria-hidden="true" />{admin?.societe || admin?.prenom || admin?.nom || email}</p>
              <div className="form-body">
                <fieldset disabled={loading} aria-describedby={methodError ? "operator-error" : undefined}>
                  <legend>Choisissez votre opérateur</legend>
                  <div className="operators">
                    {METHODES_PAIEMENT.map(m => (
                      <label key={m.id}>
                        <input type="radio" name="operator" className="sr-only" value={m.id} checked={methode === m.id} required
                          onChange={() => { setMethode(m.id); setMethodError(""); setError(""); }} />
                        <span>
                          <img src={m.logo} alt="" width="32" height="32" />
                          {m.label}
                          <Check size={15} strokeWidth={3} aria-hidden="true" />
                        </span>
                      </label>
                    ))}
                  </div>
                  {methodError && <p className="field-error" id="operator-error" role="alert">{methodError}</p>}
                </fieldset>
                <div className="pair">
                  <div className="field">
                    <label htmlFor="payer-phone">Numéro à débiter</label>
                    <div className="control">
                      <Phone size={17} aria-hidden="true" />
                      <input id="payer-phone" type="tel" name="phone" required disabled={loading}
                        autoComplete="tel" value={telephonePayeur} placeholder={pays.indicatif + " 07 00 00 00 00"}
                        aria-invalid={!!phoneError} aria-describedby={phoneError ? "phone-error" : undefined}
                        onChange={event => { setTelephonePayeur(event.target.value); setPhoneError(""); setError(""); }} />
                    </div>
                    {phoneError && <p className="field-error" role="alert" id="phone-error">{phoneError}</p>}
                  </div>
                  <div className="field">
                    <label htmlFor="payer-name">Nom du payeur <span>(facultatif)</span></label>
                    <div className="control">
                      <User size={18} aria-hidden="true" />
                      <input id="payer-name" name="name" autoComplete="name" disabled={loading}
                        value={nomPayeur} placeholder="Nom complet"
                        onChange={event => { setNomPayeur(event.target.value); setError(""); }} />
                    </div>
                  </div>
                </div>
                {error && <p className="alert" role="alert">{error}</p>}
              </div>
              <FormActions label={"Payer " + amount} busy={loading ? "Traitement…" : ""} back={() => changeStep("email")} />
            </form>
          )}
          {etape === "confirmation" && (
            <div className="result">
              {paymentStatus === "pending" ? (
                <>
                  <Clock size={39} aria-hidden="true" />
                  <h2 tabIndex={-1}>Paiement en attente</h2>
                  <p>Validez votre paiement avec {methodLabel}, puis vérifiez son statut ici.</p>
                  {redirectUrl && <>
                    <iframe src={redirectUrl} title="Portail de paiement"
                      sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                      referrerPolicy="no-referrer" />
                    <a className="text-link" href={redirectUrl} target="_blank" rel="noopener noreferrer">Ouvrir le portail dans un nouvel onglet</a>
                  </>}
                  <button className="primary" type="button" disabled={loading} onClick={checkStatus}>
                    {loading ? <Loader2 size={17} className="animate-spin" /> : <RefreshCw size={17} />} Vérifier le statut
                  </button>
                  {statusMessage && <p role="status">{statusMessage}</p>}
                </>
              ) : paymentStatus === "success" ? (
                <>
                  <CheckCircle2 size={44} aria-hidden="true" />
                  <h2 tabIndex={-1}>Abonnement activé !</h2>
                  <p>Votre paiement a été confirmé. Vous pouvez retrouver votre atelier dans Ateliya.</p>
                  <a className="primary" href="https://malliya.ateliya.com" target="_blank" rel="noopener noreferrer">
                    Accéder à mon espace <ArrowUpRight size={17} />
                  </a>
                </>
              ) : (
                <>
                  <CircleAlert size={39} className="failure" aria-hidden="true" />
                  <h2 tabIndex={-1}>{paymentStatus === "expired" ? "Session expirée" : "Paiement échoué"}</h2>
                  <p>Si votre compte a été débité, contactez l’équipe avec la référence ci-dessous avant de réessayer.</p>
                  <button type="button" className="primary" onClick={() => changeStep("paiement")}>Retour au paiement</button>
                </>
              )}
              <p className="reference">Référence <code>{sessionId}</code></p>
              <a className="text-link" href="mailto:support@ateliya.com">support@ateliya.com</a>
            </div>
          )}
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
