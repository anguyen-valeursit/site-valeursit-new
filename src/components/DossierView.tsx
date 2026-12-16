import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SITE_CONTENT, SITE_URL } from "../constants";
import { DOSSIERS } from "../dossiers";
import Header from "./Header";
import Footer from "./Footer";

export default function DossierView() {
  const { id } = useParams();
  const dossier = DOSSIERS.find(d => d.path === `/dossiers/${id}`);
  useEffect(() => {
    if (!dossier) return;
    window.scrollTo(0, 0);
    const url = SITE_URL + dossier.path;
    const image = SITE_URL + dossier.shareImage;
    const oldTitle = document.title;
    document.title = `${dossier.title} | Valeurs IT`;
    const restore: Array<() => void> = [];
    const meta: Record<string, string> = {
      'meta[name="description"]': dossier.seoDescription,
      'meta[property="og:type"]': "website",
      'meta[property="og:title"]': document.title,
      'meta[property="og:description"]': dossier.seoDescription,
      'meta[property="og:url"]': url,
      'meta[property="og:image"]': image,
      'meta[property="og:image:secure_url"]': image,
      'meta[property="og:image:type"]': "image/jpeg",
      'meta[property="og:image:width"]': "1200",
      'meta[property="og:image:height"]': "630",
      'meta[property="og:image:alt"]': dossier.imageAlt,
      'meta[name="twitter:card"]': "summary_large_image",
      'meta[name="twitter:title"]': document.title,
      'meta[name="twitter:description"]': dossier.seoDescription,
      'meta[name="twitter:image"]': image,
      'meta[name="twitter:image:alt"]': dossier.imageAlt,
    };
    for (const [selector, value] of Object.entries(meta)) {
      const el = document.head.querySelector(selector);
      if (!el) continue;
      const old = el.getAttribute("content");
      el.setAttribute("content", value);
      restore.push(() => old === null ? el.removeAttribute("content") : el.setAttribute("content", old));
    }
    const canonical = document.head.querySelector('link[rel="canonical"]');
    const oldCanonical = canonical?.getAttribute("href");
    canonical?.setAttribute("href", url);
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "CollectionPage", "@id": url, name: dossier.title, description: dossier.description, inLanguage: "fr-FR", image, datePublished: dossier.datePublished, dateModified: dossier.dateModified },
        { "@type": "ItemList", itemListElement: dossier.steps.map((step, i) => ({
          "@type": "ListItem", position: i + 1, url: `${SITE_URL}/actualites/${step.id}`,
          name: SITE_CONTENT.news.find(a => a.id === step.id)?.title,
        })) },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL + "/" },
          { "@type": "ListItem", position: 2, name: dossier.title, item: url },
        ] },
      ],
    });
    document.head.appendChild(script);
    return () => {
      document.title = oldTitle;
      restore.forEach(fn => fn());
      if (oldCanonical) canonical?.setAttribute("href", oldCanonical);
      script.remove();
    };
  }, [dossier]);
  if (!dossier) return <Navigate to="/" replace />;
  return <div className="min-h-screen flex flex-col bg-paper">
    <Header />
    <main className="flex-1 pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-6">
        <nav aria-label="Fil d’Ariane" className="text-sm text-gray-600 mb-10">
          <Link className="underline" to="/">Accueil</Link> / Dossiers / {dossier.title}
        </nav>
        <header className="grid lg:grid-cols-2 gap-10 items-center mb-20">
          <div>
            <p className="text-accent font-bold uppercase tracking-widest text-sm mb-5">Dossier — Regard de DSI</p>
            <p className="text-sm text-gray-600 mb-3">Dossier achevé le {dossier.date}</p>
            <h1 className="text-4xl md:text-6xl text-primary leading-tight mb-6">{dossier.title}</h1>
            <p className="text-xl text-gray-600 leading-relaxed">{dossier.description}</p>
          </div>
          <img src={dossier.image} alt={dossier.imageAlt} className="w-full aspect-[16/10] object-cover rounded-3xl shadow-lg" />
        </header>
        <section className="max-w-4xl mb-20 space-y-5 text-lg text-gray-700 leading-relaxed">
          <p>La maîtrise des dépendances technologiques est devenue un enjeu stratégique pour les organisations. Elle concerne leur capacité à faire évoluer leur système d'information, à maîtriser leurs coûts, à assurer la continuité de leurs activités et à conserver leur liberté de décision.</p>
          <p>À travers six chroniques, Alain Nguyen, fondateur de Valeurs IT et ancien directeur délégué SI des Jeux de Paris 2024, propose une lecture opérationnelle de ces enjeux et des leviers permettant de passer à l'action.</p>
          <p>Ce dossier s'appuie sur son expérience de dirigeant IT et sur les enseignements des travaux collectifs qu'il a animés avec Alliancy sur la maîtrise des dépendances technologiques.</p>
        </section>
        <section aria-labelledby="parcours" className="mb-20">
          <h2 id="parcours" className="text-3xl md:text-4xl mb-8">Le parcours de lecture</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dossier.steps.map((step, i) => {
              const article = SITE_CONTENT.news.find(a => a.id === step.id);
              if (!article) return null;
              return <article key={step.id} className="rounded-3xl overflow-hidden bg-white shadow-sm flex flex-col">
                <img src={article.image} alt="" className="w-full aspect-[16/10] object-cover" />
                <div className="p-6 flex flex-col flex-1">
                  <p className="text-sm font-bold text-accent mb-2">{String(i + 1).padStart(2, "0")}/06 · {step.theme}</p>
                  {"date" in article && article.date && <p className="text-sm text-gray-600 mb-2">{article.date}</p>}
                  <h3 className="text-xl mb-3">{article.title}</h3>
                  <p className="text-gray-600 mb-5">{article.excerpt}</p>
                  <Link to={`/actualites/${step.id}`} className="mt-auto font-bold inline-flex items-center gap-2 text-primary underline">
                    Lire la chronique <ArrowRight size={16} />
                  </Link>
                </div>
              </article>;
            })}
          </div>
        </section>
        <section className="bg-white rounded-3xl p-8 md:p-12 flex flex-col md:flex-row gap-8 items-start mb-12">
          <img src="/photo-alain-nguyen.jpg" alt="Alain Nguyen" className="w-28 h-28 rounded-2xl object-cover" />
          <div>
            <h2 className="text-3xl mb-4">Un regard de DSI</h2>
            <p className="text-gray-700 leading-relaxed mb-4">Alain Nguyen accompagne les directions générales et les directions des systèmes d'information dans leurs enjeux de stratégie, de gouvernance, de transformation numérique et de continuité d'activité. Son expérience associe direction opérationnelle, management de transition et conseil stratégique.</p>
            <Link to="/cv" className="font-bold underline">Découvrir son parcours</Link>
          </div>
        </section>
        <section className="bg-primary text-white rounded-3xl p-8 md:p-12">
          <h2 className="text-3xl mb-4">Passer de la réflexion à l'action</h2>
          <p className="leading-relaxed mb-4">Valeurs IT accompagne les organisations dans l'identification de leurs dépendances critiques, l'évaluation de leurs risques, l'analyse de leurs scénarios technologiques et la construction de leurs feuilles de route de transformation.</p>
          <p className="mb-2">L'accompagnement peut notamment porter sur</p>
          <ul className="list-disc pl-6 space-y-1 mb-6">
            <li>Le diagnostic des dépendances technologiques.</li>
            <li>La gouvernance et les arbitrages stratégiques.</li>
            <li>La réversibilité et la continuité d'activité.</li>
            <li>La construction d'une trajectoire de transformation.</li>
          </ul>
          <Link to="/#contact" className="inline-flex items-center gap-2 bg-accent text-primary rounded-full px-6 py-3 font-bold">Échangeons sur vos enjeux <ArrowRight size={18} /></Link>
        </section>
      </div>
    </main>
    <Footer />
  </div>;
}
