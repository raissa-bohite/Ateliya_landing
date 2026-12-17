import { BASE_URL } from "../environment";

// ─────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────

export interface PaysOption {
  id: number;
  libelle: string;
  code: string;
  indicatif: string;
}

export interface ModuleBackend {
  id: number;
  code: string;
  description: string;
  montant: string;
  duree: string;
  numero: number | null;
  lignes: { libelle: string; quantite: string | null; description: string }[];
  pays: PaysOption | null;
}

export interface VerifyAdminResponse {
  success: boolean;
  adminId?: number;
  nom?: string;
  prenom?: string;
  societe?: string;
  email?: string;
  message?: string;
}

export interface InitiatePaymentPayload {
  adminEmail: string;
  adminId: number;
  moduleId: number;
  methodePaiement: "wave" | "orange_money" | "mtn" | "moov";
  periodicite: "mensuel" | "trimestriel" | "annuel";
  montant: number;
  nomPayeur?: string;
  telephonePayeur?: string;
}

export interface PaymentSession {
  sessionId: string;
  redirectUrl?: string;
  checkUrl: string;
  expiresAt: string;
  montant: number;
  devise: string;
}

export interface PaymentStatus {
  sessionId: string;
  status: "pending" | "success" | "failed" | "expired";
  message: string;
  abonnementActifJusquau?: string;
}

export function formaterMontant(montant: number, devise = "XOF"): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: devise,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(montant);
}

// ─────────────────────────────────────────
// API CALLS — Requêtes publiques (pas de token)
// ─────────────────────────────────────────

export async function verifierAdminParEmail(
  email: string,
): Promise<VerifyAdminResponse> {
  try {
    const response = await fetch(`${BASE_URL}/abonnement/verify-admin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok || data?.success === false) {
      return {
        success: false,
        message: typeof data?.message === "string" ? data.message : "Aucun compte trouvé avec cet e-mail.",
      };
    }

    return {
      success: true,
      adminId: data.adminId,
      nom: data.nom,
      prenom: data.prenom,
      societe: data.societe,
      email: data.email,
    };
  } catch {
    return {
      success: false,
      message: "Erreur de connexion. Veuillez réessayer.",
    };
  }
}

export async function initierPaiementAbonnement(
  payload: InitiatePaymentPayload,
): Promise<PaymentSession> {
  const response = await fetch(`${BASE_URL}/abonnement/initiate-payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok || data?.success === false) {
    throw new Error(data?.message ?? "Échec de l'initiation du paiement.");
  }

  return data as PaymentSession;
}

export async function getPaysDisponibles(): Promise<{
  success: boolean;
  data: PaysOption[];
}> {
  try {
    const res = await fetch(`${BASE_URL}/abonnement/pays-disponibles`, {
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return { success: false, data: [] };
    const result = await res.json();
    if (!result?.success || !Array.isArray(result.data) ||
        !result.data.every((country: PaysOption) =>
          Number.isInteger(country?.id) && typeof country.libelle === "string")) {
      return { success: false, data: [] };
    }
    return result;
  } catch {
    return { success: false, data: [] };
  }
}

export async function getModulesDisponibles(
  paysId: number,
): Promise<{ success: boolean; data: ModuleBackend[] }> {
  try {
    const res = await fetch(
      `${BASE_URL}/abonnement/modules-disponibles?paysId=${paysId}`,
      { signal: AbortSignal.timeout(6000) },
    );
    if (!res.ok) return { success: false, data: [] };
    const result = await res.json();
    if (!result?.success || !Array.isArray(result.data) ||
        !result.data.every((plan: ModuleBackend) =>
          Number.isInteger(plan?.id) && typeof plan.description === "string" &&
          typeof plan.duree === "string" && typeof plan.montant === "string" &&
          Array.isArray(plan.lignes) && plan.lignes.every(line => typeof line?.libelle === "string"))) {
      return { success: false, data: [] };
    }
    return result;
  } catch {
    return { success: false, data: [] };
  }
}

export async function verifierStatutPaiement(
  sessionId: string,
): Promise<PaymentStatus> {
  const res = await fetch(
    `${BASE_URL}/abonnement/payment-status/${encodeURIComponent(sessionId)}`,
    { cache: "no-store", signal: AbortSignal.timeout(10000) },
  );
  if (!res.ok) throw new Error("Statut indisponible.");
  const data: PaymentStatus = await res.json();
  if (!["pending", "success", "failed", "expired"].includes(data?.status)) {
    throw new Error("Statut inconnu.");
  }
  return data;
}
