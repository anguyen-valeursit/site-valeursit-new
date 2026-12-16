import { SITE_CONTENT } from "./constants";

export const DEPENDANCES = {
  path: "/dossiers/maitrise-dependances-technologiques",
  title: "Maîtriser ses dépendances technologiques",
  image: "/dependances-05.webp",
  shareImage: "/dependances-05-social.jpg",
  imageAlt: "DSI réfléchissant aux options cloud, open source et IA",
  date: "15 décembre 2026",
  datePublished: "2026-12-15",
  dateModified: "2026-12-16",
  description: "Comprendre ses dépendances, éclairer ses choix technologiques et construire une trajectoire pour reprendre la maîtrise de son système d'information.",
  seoDescription: "Six chroniques pour identifier vos dépendances IT, maîtriser vos risques, éclairer vos choix technologiques et construire une feuille de route en 90 jours.",
  summary: "Six chroniques pour comprendre vos dépendances technologiques, éclairer vos décisions et construire une démarche opérationnelle en 90 jours.",
  steps: [
    { id: "maitrise-dependances-01", theme: "Comprendre les enjeux" },
    { id: "maitrise-dependances-02", theme: "Identifier ses dépendances" },
    { id: "maitrise-dependances-03", theme: "Engager la direction" },
    { id: "maitrise-dependances-04", theme: "Éprouver sa réversibilité" },
    { id: "maitrise-dependances-05", theme: "Éclairer ses choix technologiques" },
    { id: "maitrise-dependances-06", theme: "Passer à l'action" },
  ],
};

export const DOSSIERS = [DEPENDANCES];
export function dossierForArticle(id?: string) {
  if (!id) return undefined;
  const dossier = DOSSIERS.find(d => d.steps.some(s => s.id === id));
  if (!dossier) return undefined;
  const index = dossier.steps.findIndex(s => s.id === id);
  const articleAt = (i: number) => SITE_CONTENT.news.find(a => a.id === dossier.steps[i]?.id);
  return { dossier, index, previous: articleAt(index - 1), next: articleAt(index + 1) };
}
