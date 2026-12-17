import { Ruler, Store, ReceiptText, Globe, ChartNoAxesCombined } from "lucide-react";
import measures from "../../assets/screens/mesures_saisie.png";
import order from "../../assets/screens/nouvelle_commande.png";
import store from "../../assets/screens/boutique.png";
import stock from "../../assets/screens/stock.png";
import sizes from "../../assets/screens/vente.png";
import cart from "../../assets/screens/vente_creation.png";
import mall from "../../assets/screens/mall_ya.png";
import storefront from "../../assets/screens/boutique_vitrine.png";
import totals from "../../assets/screens/statistiques_globales.png";
import bestsellers from "../../assets/screens/statistiques_modeles.png";

export const tools = [
  {
    id: "atelier",
    label: "Atelier",
    icon: Ruler,
    title: "Chaque commande,",
    accent: "sur mesure.",
    description: "Un client revient pour une deuxième chemise ? Retrouvez ses mesures, ajustez la coupe et fixez la date de livraison.",
    benefits: [
      "Dictez les mesures ou saisissez-les au clavier.",
      "Joignez une photo du modèle à la commande.",
      "Suivez les travaux jusqu’à la livraison.",
    ],
    screens: [
      { src: order, alt: "Création d’une commande avec les mesures de la chemise" },
      { src: measures, alt: "Saisie et dictée des mensurations" },
    ],
  },
  {
    id: "boutique",
    label: "Boutique",
    icon: Store,
    title: "Votre stock,",
    accent: "taille par taille.",
    description: "Il reste une tunique en vitrine. Avant d’en refaire une série, vérifiez les tailles encore disponibles dans chaque boutique.",
    benefits: [
      "Ajoutez une photo, un prix et des variantes.",
      "Le stock se met à jour à chaque vente.",
      "Repérez les modèles à réapprovisionner.",
    ],
    screens: [
      { src: store, alt: "Catalogue des modèles et quantités disponibles" },
      { src: stock, alt: "État du stock par modèle" },
    ],
  },
  {
    id: "ventes",
    label: "Ventes",
    icon: ReceiptText,
    title: "De l’acompte",
    accent: "au dernier franc.",
    description: "Votre cliente préfère payer en deux fois ? Enregistrez son premier versement et retrouvez le solde à sa prochaine visite.",
    benefits: [
      "Réservez ou vendez la taille demandée.",
      "Suivez les versements de chaque client.",
      "Imprimez le reçu ou partagez-le sur WhatsApp.",
    ],
    screens: [
      { src: cart, alt: "Panier et montant à valider pour une vente" },
      { src: sizes, alt: "Réservation ou vente d’une tunique par taille" },
    ],
  },
  {
    id: "en-ligne",
    label: "En ligne",
    icon: Globe,
    title: "Votre vitrine,",
    accent: "à partager.",
    description: "Une cliente vous demande les nouveautés sur WhatsApp. Envoyez-lui le lien de votre boutique pour qu’elle découvre vos modèles et leurs prix.",
    benefits: [
      "Choisissez les articles à publier sur le Mall.",
      "Partagez votre catalogue en un seul lien.",
      "Recevez les commandes dans l’application.",
    ],
    screens: [
      { src: storefront, alt: "Vitrine en ligne avec catalogue et contact WhatsApp" },
      { src: mall, alt: "Gestion des modèles, du lien public et des commandes du Mall" },
    ],
  },
  {
    id: "bilan",
    label: "Bilan",
    icon: ChartNoAxesCombined,
    title: "Quels modèles",
    accent: "refaire demain ?",
    description: "Comparez les pièces les plus vendues avant de racheter du tissu. Consultez vos recettes et vos dépenses sur la même période.",
    benefits: [
      "Choisissez le jour, le mois ou l’année.",
      "Comparez les ventes de vos modèles.",
      "Distinguez les résultats par point de vente.",
    ],
    screens: [
      { src: bestsellers, alt: "Classement des modèles les plus vendus" },
      { src: totals, alt: "Chiffre d’affaires, dépenses et recettes nettes" },
    ],
  },
];
