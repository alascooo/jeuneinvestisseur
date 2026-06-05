"use client";

interface Share {
  id: string;
  nom: string;
  symbole: string;
  quantite: number;
  prixAchat: number;
  prixActuel?: number; // Reçu depuis ton API de prix en direct
}

interface PerfProps {
  shares: Share[];
}

export default function Perf({ shares }: PerfProps) {
  // 1. Calculs des totaux globaux
  let totalInvestiGlobal = 0;
  let valeurActuelleGlobale = 0;

  shares.forEach((share) => {
    const coursEnDirect = share.prixActuel || share.prixAchat;
    totalInvestiGlobal += share.quantite * share.prixAchat;
    valeurActuelleGlobale += share.quantite * coursEnDirect;
  });

  const plusValueTotale = valeurActuelleGlobale - totalInvestiGlobal;
  
  // Évite la division par zéro si le portefeuille est vide
  const performanceGlobalePourcentage = totalInvestiGlobal > 0 
    ? (plusValueTotale / totalInvestiGlobal) * 100 
    : 0;

  const estPositif = plusValueTotale >= 0;

  return (
    <div className="bg-[#29184f] p-6 rounded-2xl border border-gray-800 w-full max-w-md text-white shadow-xl">
      {/* En-tête de la Box */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold tracking-wide">Performance</h2>
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className="h-4 w-4 text-gray-400 cursor-pointer hover:text-white transition-colors" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {/* Contenu des Chiffres */}
      <div className="space-y-1 mb-4">
        <p className="text-xs text-gray-500 font-medium">Plus-value globale</p>
        <div className="flex items-baseline gap-3">
          <span className={`text-3xl font-extrabold tracking-tight ${estPositif ? "text-green-500" : "text-red-500"}`}>
            {estPositif ? "+" : ""}{plusValueTotale.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
          </span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${estPositif ? "bg-green-950/40 text-green-400" : "bg-red-950/40 text-red-400"}`}>
            {estPositif ? "+" : ""}{performanceGlobalePourcentage.toFixed(2)} %
          </span>
        </div>
      </div>

      {/* Texte explicatif en bas */}
      <p className="text-xs text-gray-400 leading-relaxed border-b border-gray-800 pb-4 mb-4">
        La plus-value latente est la variation de votre performance globale sur l'ensemble de vos lignes actives. Ce montant ne tient pas compte des plus-values réalisées.
      </p>

      {/* Bouton En savoir plus */}
      <button className="flex items-center gap-1 text-xs font-semibold text-amber-500 hover:text-amber-400 transition-colors group">
        En savoir plus
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className="h-3 w-3 transform group-hover:translate-x-0.5 transition-transform" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}