import { useEffect, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, MapPin, Minus, Store, UsersRound, Warehouse } from "lucide-react";
import {
  getPaysDisponibles,
  getModulesDisponibles,
  type InitiatePaymentPayload,
  type ModuleBackend,
  type PaysOption,
} from "@/lib/services/abonnementService";
import AbonnementModal from "./AbonnementModal";
import ThreadSpool from "./ThreadSpool";
import "./pricing.css";

type Props = { initialPays: PaysOption[]; initialModules: ModuleBackend[] };
type Line = ModuleBackend["lignes"][number];
type Period = InitiatePaymentPayload["periodicite"];
const periods = new Map<string, Period>([
  ["1", "mensuel"], ["3", "trimestriel"], ["12", "annuel"],
]);

function Benefits({ lines }: { lines: Line[] }) {
  const icons: Record<string, typeof Check> = { USER: UsersRound, BOUTIQUE: Store, SUCCURSALE: Warehouse };
  const included = lines.filter(line => line.quantite !== "0");
  const excluded = lines.filter(line => line.quantite === "0");
  return (
    <>
      <ul className="allowances">
        {included.map(line => {
          const Icon = icons[line.libelle] ?? Check;
          return (
            <li key={line.libelle}>
              <Icon aria-hidden="true" size={24} strokeWidth={1.7} />
              {line.description || [line.quantite, line.libelle].filter(Boolean).join(" ")}
            </li>
          );
        })}
      </ul>
      {excluded.length > 0 && (
        <ul className="exclusions">
          {excluded.map(line => (
            <li key={line.libelle}><Minus size={14} aria-hidden="true" />{line.description || line.libelle + " non inclus"}</li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function PricingSection({ initialPays, initialModules }: Props) {
  const [countries, setCountries] = useState(initialPays);
  const [countryId, setCountryId] = useState(initialPays[0]?.id);
  const country = countries.find(item => item.id === countryId);
  const [plans, setPlans] = useState(initialModules);
  const [selected, setSelected] = useState<{ plan: ModuleBackend; periodicite: Period } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  const [countriesReady, setCountriesReady] = useState(false);

  useEffect(() => {
    let active = true;
    async function refresh() {
      const result = await getPaysDisponibles();
      if (!active) return;
      if (!result.success || !result.data?.length) {
        setStatus("error");
        return;
      }
      setCountries(result.data);
      setCountryId(id => result.data.find(item => item.id === id)?.id ?? result.data[0].id);
      setCountriesReady(true);
    }
    refresh();
    return () => { active = false; };
  }, [retry]);

  useEffect(() => {
    if (!country || !countriesReady) return;
    let active = true;
    getModulesDisponibles(country.id).then(result => {
      if (!active) return;
      if (!result.success || !Array.isArray(result.data)) {
        setStatus("error");
        return;
      }
      setPlans(result.data);
      setStatus("ready");
    });
    return () => { active = false; };
  }, [country, countriesReady]);

  const current = plans.filter(plan => !plan.pays || plan.pays.id === country?.id);
  const common = current.length > 1 && current[0].lignes.length > 0 &&
    current.every(plan => JSON.stringify(plan.lignes) === JSON.stringify(current[0].lignes));

  return (
    <section className="pricing" aria-label="Forfaits Ateliya">
      {countries.length > 1 && (
        <label className="country-select">
          <MapPin size={17} aria-hidden="true" />
          <select aria-label="Pays de facturation" disabled={!countriesReady} value={country?.id} onChange={event => {
            setPlans([]);
            setStatus("loading");
            setCountryId(Number(event.target.value));
          }}>
            {countries.map(item => <option key={item.id} value={item.id}>{item.libelle}</option>)}
          </select>
          <ChevronDown aria-hidden="true" size={17} />
        </label>
      )}

      {status === "error" && (
        <div role="alert" className="plan-message">
          {current.length ? "Tarifs indicatifs. Impossible de vérifier les offres en ce moment." : "Impossible de charger les tarifs pour le moment."}
          <button onClick={() => { setCountriesReady(false); setStatus("loading"); setRetry(value => value + 1); }}>Réessayer</button>
        </div>
      )}
      {status === "loading" && !current.length && (
        <div className="loading-plans plan-grid" role="status">
          <span className="sr-only">Chargement des tarifs…</span><div /><div />
        </div>
      )}
      {status === "ready" && !current.length && (
        <p className="plan-message" role="status">Aucun forfait disponible dans ce pays. <a href="/contact">Contacter l’équipe</a></p>
      )}

      <div className="plan-grid" aria-busy={status === "loading"}>
        {current.map(plan => {
          const period = periods.get(String(plan.duree));
          const annual = period === "annuel";
          const amount = Number(plan.montant);
          const validAmount = Number.isSafeInteger(amount) && amount > 0;
          const [title, promo] = plan.description.replace(/^Forfait\s+/i, "").split(/\s+[-–—]\s+/, 2);
          return (
            <article key={plan.id} className={annual ? "plan annual" : "plan"}>
              <ThreadSpool double={annual} />
              <h2>{title || plan.code}</h2>
              <p className="amount">
                <strong>{validAmount ? <>{amount.toLocaleString("fr-FR").replaceAll("\u202f", "\u00a0")} <small>F CFA</small></> : "Tarif indisponible"}</strong>
                <span>pour {plan.duree} mois</span>
              </p>
              {promo && <p className="bonus">{promo}</p>}
              {!common && plan.lignes.length > 0 && <Benefits lines={plan.lignes} />}
              {period && validAmount ? (
                <button disabled={status !== "ready"} onClick={() => setSelected({ plan, periodicite: period })}>
                  Choisir le forfait {period} <ArrowUpRight size={20} aria-hidden="true" />
                </button>
              ) : <a href="/contact">Contacter l’équipe pour ce forfait</a>}
            </article>
          );
        })}
      </div>

      {country && countries.length === 1 && (
        <p className="country"><MapPin size={16} aria-hidden="true" />{country.libelle}</p>
      )}

      {common && (
        <section className="included" aria-labelledby="included-heading">
          <h2 id="included-heading">Inclus dans {current.length === 2 ? "les deux" : "tous les"} <em>forfaits.</em></h2>
          <Benefits lines={current[0].lignes} />
          <a href="/fonctionnalites">Explorer les fonctionnalités <ArrowUpRight size={18} aria-hidden="true" /></a>
        </section>
      )}

      {selected && country && (
        <AbonnementModal {...selected} pays={country} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
