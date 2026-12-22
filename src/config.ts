/** Adresse du site : seule source de vérité, à changer lors de l'achat d'un domaine. */
export const SITE_URL = "https://portfolio-pp-gamma.vercel.app";

export const SITE = {
  name: "Pierre Parent",
  email: "pierre.parent.dev@gmail.com",
  phone: "07 87 88 84 08",
  phoneHref: "tel:+33787888408",
  locality: "Lille",
  linkedin: "https://www.linkedin.com/in/pierre-parent-dev/",
  github: "https://github.com/ItsLok0",
} as const;

export interface NavItem {
  label: string;
  href: string;
}

/** Menu principal. « Travailler avec moi » sera ajouté avec sa page (tâche 8). */
export const NAV: readonly NavItem[] = [
  { label: "Accueil", href: "/" },
  { label: "Parcours", href: "/parcours/" },
  { label: "Projets", href: "/projets/" },
  { label: "Contact", href: "/contact/" },
];

export const THEMES = [
  { value: "ivoire", label: "Ivoire" },
  { value: "ambre", label: "Ambre" },
  { value: "cobalt", label: "Cobalt" },
  { value: "sauge", label: "Sauge" },
] as const;

export const MODES = [
  { value: "systeme", label: "Selon le système" },
  { value: "clair", label: "Clair" },
  { value: "sombre", label: "Sombre" },
] as const;
