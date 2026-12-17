import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Plus, Search, X } from "lucide-react";
import { selectFaqs, fetchFaqs, type FaqItem, type FaqVariant } from "../../data/faq";
import "./faq.css";

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[’']/g, " ");
}

function Accordion({ items }: { items: FaqItem[] }) {
  return (
    <div className="faq-rows">
      {items.map(item => (
        <details key={item.id} id={`question-${item.id}`}>
          <summary>
            <span>{item.question.replace(/ \?$/, "\u00a0?")}</span>
            <Plus size={19} aria-hidden="true" />
          </summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

export default function FaqList({ initial, variant }: { initial: FaqItem[]; variant: FaqVariant }) {
  const [items, setItems] = useState(initial);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const directory = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Le site est statique. Actualiser sans bloquer la lecture de la version préchargée.
    fetchFaqs().then(latest => {
      setItems(selectFaqs(latest, variant));
    }).catch(() => {
      // La version préchargée reste disponible si l'API ne répond pas.
    });
  }, [variant]);

  const categories = [...new Set(items.map(item => item.category))];
  const selected = categories.includes(category) ? category : "";
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const results = items.filter(item => {
    if (selected && item.category !== selected) return false;
    if (!terms.length) return true;
    const text = normalize(item.question + " " + item.answer);
    return terms.every(term => text.includes(term));
  });

  const jsonLd = useMemo(() => JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(item => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  }).replace(/</g, "\\u003c"), [items]);

  function showFirstResult() {
    const list = directory.current;
    if (list && list.getBoundingClientRect().top < 72) {
      list.scrollIntoView({ block: "start" });
    }
  }

  function reset() {
    showFirstResult();
    setCategory("");
    setQuery("");
  }

  return (
    <>
      <script type="application/ld+json">{jsonLd}</script>
      {variant !== "directory" ? <Accordion items={items} /> : (
        <div className="faq-directory" ref={directory}>
          <div className="faq-tools" role="search" onChange={showFirstResult} aria-label="Filtrer les questions fréquentes">
            <div className="faq-search">
              <Search size={20} aria-hidden="true" />
              <input type="search" placeholder="Rechercher une question…" aria-label="Rechercher dans les questions et les réponses"
                value={query} onChange={event => setQuery(event.target.value)} />
              {query && (
                <button type="button" aria-label="Effacer la recherche" onClick={() => { showFirstResult(); setQuery(""); }}>
                  <X size={18} aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="faq-select">
              <select aria-label="Catégorie" value={selected} onChange={event => setCategory(event.target.value)}>
                <option value="">Toutes les catégories</option>
                {categories.map(name => <option key={name}>{name}</option>)}
              </select>
              <ChevronDown size={19} aria-hidden="true" />
            </div>
            <div className="faq-total">
              <span role="status">{results.length} question{results.length === 1 ? "" : "s"}</span>
              {(query || selected) && <button type="button" onClick={reset}>Tout afficher</button>}
            </div>
          </div>
          {categories.map(name => {
            const group = results.filter(item => item.category === name);
            if (!group.length) return null;
            return (
              <section key={name} className="faq-group">
                <h2>{name}</h2>
                <Accordion items={group} />
              </section>
            );
          })}
          {!results.length && (
            <div className="faq-empty">
              <h2>Aucune réponse trouvée</h2>
              <p>Essayez un autre mot ou élargissez votre recherche à toutes les catégories.</p>
              <button type="button" onClick={reset}>Revoir toutes les questions <ArrowRight size={18} aria-hidden="true" /></button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
