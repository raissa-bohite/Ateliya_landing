export const NAV_LINKS = [
  { label: "Fonctionnalités", href: "/fonctionnalites" },
  { label: "Tarifs", href: "/tarifs" },
  { label: "Contact", href: "/contact" },
] as const;

export const APP_STORE_URL =
  "https://apps.apple.com/us/app/ateliya/id6755125319";
export const GOOGLE_PLAY_URL =
  "https://play.google.com/store/apps/details?id=com.ateliya.app";
export const SUPPORT_PHONE = "+225 05 01 24 29 29";
export const WHATSAPP_BASE_URL = `https://wa.me/${SUPPORT_PHONE.replace(/\D/g, "")}`;
export const WHATSAPP_URL =
  WHATSAPP_BASE_URL + "?text=Bonjour%2C%20je%20voudrais%20en%20savoir%20plus%20sur%20Ateliya.";
