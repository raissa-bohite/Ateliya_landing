export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category: string;
}

const endpoint = "https://backend.ateliya.com/api/public/faqs";

// Public concerné, appareils, connexion et essai. Les identifiants restent
// stables même si l'équipe modifie l'ordre de publication des questions.
const featuredIds = {
  home: [2, 4, 5, 11],
  contact: [106, 97, 107, 108],
  pricing: [26, 27, 25, 29],
};

export type FaqVariant = "home" | "directory" | "pricing" | "contact";

export function selectFaqs(items: FaqItem[], variant: FaqVariant) {
  if (variant === "directory") return items;
  const ids = featuredIds[variant];
  const featured = ids.flatMap(id => items.filter(item => item.id === id));
  // Si l’équipe retire une question, compléter avec les catégories déjà retenues.
  const categories = new Set(featured.map(item => item.category));
  const others = items.filter(item => !ids.includes(item.id));
  return [
    ...featured,
    ...others.filter(item => categories.has(item.category)),
    ...others.filter(item => !categories.has(item.category)),
  ].slice(0, ids.length);
}

interface ApiQuestion {
  id: number;
  ordre: number;
  question: string;
  reponse: string;
  categorieFaq: { libelle: string };
}

export async function fetchFaqs(): Promise<FaqItem[]> {
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error(`FAQ indisponible (HTTP ${response.status})`);
  const payload = await response.json();
  if (payload?.code !== 200 || !Array.isArray(payload.data) || !payload.data.length) {
    throw new Error("La liste de questions est vide ou invalide.");
  }

  const rows: ApiQuestion[] = payload.data;
  const seen = new Set<number>();
  return rows.sort((a, b) => a.ordre - b.ordre).map(row => {
    const category = row.categorieFaq?.libelle;
    if (!Number.isInteger(row.id) || seen.has(row.id) ||
      ![row.question, row.reponse, category].every(value => typeof value === "string" && value.trim())) {
      throw new Error("Question invalide ou dupliquée dans la FAQ.");
    }
    seen.add(row.id);
    return { id: row.id, question: row.question, answer: row.reponse, category };
  });
}
