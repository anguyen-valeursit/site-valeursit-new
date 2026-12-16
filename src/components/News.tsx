import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ArrowRight, Calendar, Tag, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { db, auth } from "../firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { SITE_CONTENT } from "../constants";
import { DEPENDANCES } from "../dossiers";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  date?: string;
  category: string;
  image: string;
  link?: string;
  content?: string;
  internalPath?: string;
}

const FRENCH_MONTHS: Record<string, number> = {
  janvier: 0, "février": 1, fevrier: 1, mars: 2, avril: 3, mai: 4, juin: 5,
  juillet: 6, "août": 7, aout: 7, septembre: 8, octobre: 9, novembre: 10, "décembre": 11, decembre: 11
};

function parseNewsDate(dateStr?: string): number {
  if (!dateStr) return 0;
  const clean = dateStr.toLowerCase().trim();
  const parsed = Date.parse(clean);
  if (!isNaN(parsed) && clean.includes("-")) return parsed;
  const dayMonthYear = clean.match(/^(\d{1,2})\s+([a-zéûôà]+)\s+(\d{4})$/);
  if (dayMonthYear) {
    const day = parseInt(dayMonthYear[1], 10);
    const month = FRENCH_MONTHS[dayMonthYear[2]] ?? 0;
    const year = parseInt(dayMonthYear[3], 10);
    return new Date(year, month, day).getTime();
  }
  const monthYear = clean.match(/^([a-zéûôà]+)\s+(\d{4})$/);
  if (monthYear) {
    const month = FRENCH_MONTHS[monthYear[1]] ?? 0;
    const year = parseInt(monthYear[2], 10);
    return new Date(year, month, 1).getTime();
  }
  const yearOnly = clean.match(/^(\d{4})$/);
  if (yearOnly) return new Date(parseInt(yearOnly[1], 10), 0, 1).getTime();
  return 0;
}

function sortNewsDesc(items: NewsItem[]): NewsItem[] {
  return [...items].sort((a, b) => parseNewsDate(b.date) - parseNewsDate(a.date));
}

export default function News() {
  const [news, setNews] = useState<NewsItem[]>(() => sortNewsDesc(SITE_CONTENT.news));

  const seriesIds = new Set(DEPENDANCES.steps.map(step => step.id));
  const seriesNews = news.filter(item => seriesIds.has(item.id));
  const dossierDate = seriesNews.reduce<NewsItem | undefined>((latest, item) =>
    !latest || parseNewsDate(item.date) > parseNewsDate(latest.date) ? item : latest, undefined)?.date;
  const displayNews = sortNewsDesc([
    ...news.filter(item => !seriesIds.has(item.id)),
    ...(seriesNews.length ? [{
      id: "dossier-dependances", title: DEPENDANCES.title, excerpt: DEPENDANCES.summary,
      category: "Dossier — 6 chroniques", image: DEPENDANCES.image,
      internalPath: DEPENDANCES.path, date: dossierDate,
    }] : []),
  ]);

  useEffect(() => {
    const path = 'news';
    const q = query(collection(db, path), orderBy('publishedAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const firestoreNews = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as NewsItem[];
      
      // Merge with static news from constants
      // Static editorial versions take precedence for IDs also stored in Firestore.
      const allNews = [...firestoreNews, ...SITE_CONTENT.news];
      // Remove duplicates if any (by id)
      const uniqueNews = Array.from(new Map(allNews.map(item => [item.id, item])).values());
      
      setNews(sortNewsDesc(uniqueNews));
    }, (error) => {
      console.warn("Actualités distantes indisponibles", error.code);
      setNews(sortNewsDesc(SITE_CONTENT.news));
    });

    return () => unsubscribe();
  }, []);

  return (
    <section id="actualites" className="py-24 px-6 bg-paper">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-20">
          <div className="max-w-2xl">
            <h2 className="text-sm font-bold uppercase tracking-widest text-accent mb-6">Actualités & Chroniques</h2>
            <h3 className="text-4xl md:text-5xl font-serif font-bold mb-0 leading-tight">
              Nos dernières réflexions sur le monde de l'IT.
            </h3>
          </div>
          <a
            href="#actualites"
            className="px-8 py-4 border border-primary/20 rounded-full font-medium hover:bg-accent/5 transition-all flex items-center gap-2 group"
          >
            Voir tous les articles
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
        
        {displayNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {displayNews.map((item, index) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all group"
              >
                <div className="aspect-[16/10] overflow-hidden relative">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-bold uppercase tracking-wider text-accent flex items-center gap-2">
                    <Tag className="w-3 h-3" />
                    {item.category}
                  </div>
                </div>
                
                <div className="p-8">
                  {item.date && <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {item.date}
                    </div>
                  </div>}
                  <h4 className="text-2xl font-serif font-bold mb-4 group-hover:text-accent transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-gray-600 mb-8 line-clamp-2">
                    {item.excerpt}
                  </p>
                  
                  {item.internalPath ? (
                    <Link to={item.internalPath} className="inline-flex items-center gap-2 font-bold text-sm uppercase tracking-widest text-primary">
                      Découvrir le dossier <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : item.link ? (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-bold text-sm uppercase tracking-widest group/link"
                    >
                      {item.link.includes("linkedin.com") ? "Lire sur LinkedIn" : "Découvrir l'article"}
                      <ExternalLink className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                    </a>
                  ) : (
                    <Link
                      to={`/actualites/${item.id}`}
                      className="inline-flex items-center gap-2 font-bold text-sm uppercase tracking-widest group/link text-primary"
                    >
                      Lire la suite
                      <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                    </Link>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
            <p className="text-gray-500">Aucun article disponible pour le moment.</p>
          </div>
        )}
      </div>
    </section>
  );
}

