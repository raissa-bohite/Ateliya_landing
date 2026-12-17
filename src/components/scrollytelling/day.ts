import saisie from "../../assets/screens/mesures_saisie.png";
import commande from "../../assets/screens/nouvelle_commande.png";
import fiche from "../../assets/screens/mesures.png";
import boutique from "../../assets/screens/boutique.png";
import tailles from "../../assets/screens/vente.png";
import panier from "../../assets/screens/vente_creation.png";
import stock from "../../assets/screens/stock.png";
import mall from "../../assets/screens/mall_ya.png";
import vitrine from "../../assets/screens/boutique_vitrine.png";
import catalogue from "../../assets/screens/boutique_en_ligne.png";
import sika from "../../assets/screens/sika_assistant.png";
import modeles from "../../assets/screens/statistiques_modeles.png";
import bilan from "../../assets/screens/statistiques_globales.png";

export const day = [
  {
    id: "mesures", time: "09", label: "Mesures", moment: "À l’atelier",
    title: "Gardez les mains", accent: "sur le mètre.",
    steps: [
      { image: saisie, name: "Dicter les mesures", detail: "Une chemise sur mesure ? Gardez le mètre en main et énoncez les mesures dans l’ordre affiché.", alt: "Saisie vocale des mensurations d’une chemise" },
      { image: commande, name: "Préparer la commande", detail: "Les mesures de la chemise sont là. Sika vous guide pour vérifier la pièce et passer à la suite.", alt: "Nouvelle commande de chemise avec les mesures et les indications de Sika" },
      { image: fiche, name: "Retrouver une fiche", detail: "La cliente de la tunique revient. Ouvrez sa commande pour retrouver ses douze mesures ou les imprimer.", alt: "Commande nº 33, tunique en cours à 30 000 F et ses douze mensurations" },
    ],
  },
  {
    id: "boutique", time: "11", label: "Boutique", moment: "Au comptoir",
    title: "« Vous l’avez", accent: "en taille L ? »",
    steps: [
      { image: boutique, name: "Trouver le modèle", detail: "Un client repère la tunique. Retrouvez-la en photo dans votre catalogue, avec son prix et ses variantes.", alt: "Catalogue de la boutique et quantités en stock par modèle" },
      { image: tailles, name: "Vérifier la taille", detail: "Oui, il reste 117 tuniques en L. Vous pouvez en réserver une ou la vendre sur place.", alt: "Disponibilités de la tunique en L, XL, 2XL et M" },
      { image: panier, name: "Enregistrer une vente", detail: "Le client suivant choisit une capuche. Vérifiez le panier de 15 000 F avant de valider la vente.", alt: "Panier avec une capuche à 15 000 F, prêt à valider" },
      { image: stock, name: "Prévoir le réassort", detail: "Comparez les quantités de chaque modèle avant de décider quelles pièces remettre en production.", alt: "Répartition du stock par modèle" },
    ],
  },
  {
    id: "vitrine", time: "14", label: "En ligne", moment: "La vitrine en ligne",
    title: "Votre boutique", accent: "voyage aussi.",
    steps: [
      { image: mall, name: "Partager votre lien", detail: "Une cliente demande vos nouveautés sur WhatsApp. Envoyez-lui le lien de votre boutique depuis Mall Ya.", alt: "Tableau de bord Mall Ya avec le lien de partage de la boutique" },
      { image: vitrine, name: "Accueillir la cliente", detail: "Elle découvre votre enseigne et peut vous contacter sur WhatsApp ou demander une pièce sur mesure.", alt: "Vitrine de la boutique avec les options Sur mesure et WhatsApp" },
      { image: catalogue, name: "Choisir à distance", detail: "Elle parcourt les modèles, voit les prix et ajoute la chemise qui lui plaît à son panier.", alt: "Catalogue de chemises en ligne avec prix et bouton Ajouter" },
    ],
  },
  {
    id: "sika", time: "18", label: "Sika", moment: "Le bilan du soir",
    title: "Une question ?", accent: "Demandez à Sika.",
    steps: [
      { image: sika, name: "Interroger Sika", detail: "Avant de fermer, posez votre question à l’écrit ou à la voix. Sika détaille les recettes et les dépenses du mois.", alt: "Réponse de Sika à la question sur le chiffre d’affaires du mois" },
      { image: modeles, name: "Repérer les meilleures ventes", detail: "Quel modèle refaire demain ? La tunique arrive en tête, avec 292 ventes sur l’année affichée.", alt: "Classement annuel des modèles les plus vendus" },
      { image: bilan, name: "Faire le point sur l’année", detail: "Retrouvez le chiffre d’affaires, les dépenses et les recettes nettes de vos ateliers et boutiques.", alt: "Statistiques annuelles pour l’ensemble des boutiques et ateliers" },
    ],
  },
];
