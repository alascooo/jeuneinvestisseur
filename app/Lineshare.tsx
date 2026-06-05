"use client";

import { useEffect, useState } from "react";

// On met à jour le composant pour qu'il puisse recevoir "prixActuel" du parent
export default function LigneShare({ share, prixActuel, onEditClick }: { share: any, prixActuel?: number, onEditClick: () => void }) {  const nom = share.nom || "Action inconnue";
  const symbole = share.symbole || "INCONNU";
  const quantite = share.quantite || 0;
  const prixAchat = share.prixAchat || 0;
  const LOGO_TOKEN = process.env.NEXT_PUBLIC_LOGODEV_TOKEN;

  // On utilise le prix actuel fourni, sinon on prend le prix d'achat en attendant que l'API réponde
  const coursEnDirect = prixActuel || prixAchat;

  // 1. Calcul de la valeur actuelle du contrat et de l'investissement initial
  const totalInvesti = quantite * prixAchat;
  const valeurActuelle = quantite * coursEnDirect;

  // 2. Calcul de la performance réelle (+XX.XX%)
  const performancePourcentage = totalInvesti > 0 
    ? ((valeurActuelle - totalInvesti) / totalInvesti) * 100 
    : 0;

  const estPositif = performancePourcentage >= 0;
  const tickerNettoye = symbole.split('.')[0];

  return (
    <div className="group flex items-center justify-between p-4 hover:bg-[#1a1a1a] transition-colors border-b border-gray-800 last:border-0 text-white">
      {/* Gauche : Logo + Nom + Ticker */}
      <div className="flex items-center gap-4 flex-1">
        <div className="w-8 h-8 bg-white rounded-md flex items-center justify-center p-1 overflow-hidden">
        <img
            // Utilisation de Logo.dev avec le ticker nettoyé et ton Token
            src={`https://img.logo.dev/ticker/${tickerNettoye}?token=${LOGO_TOKEN}`}
            alt=""
            className="w-full h-full object-contain"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              // Si Logo.dev ne trouve pas, on applique la pastille noire et dorée de secours
              const lettre = symbole.charAt(0).toUpperCase();
              target.src = `https://ui-avatars.com/api/?name=${lettre}&background=111827&color=F3D098&bold=true`;
            }}
          />

        </div>
        <div>
          <h3 className="font-bold text-sm">{nom}</h3>
          <p className="text-[10px] text-gray-500 font-mono">{symbole}</p>
        </div>
      </div>

      {/* Milieu : Quantité, Prix Achat et Prix Actuel (optionnel mais utile !) */}
      <div className="flex items-center gap-12 flex-1 justify-center">
        <div className="text-center">
          <p className="text-[10px] text-gray-500 uppercase font-semibold">Quantité</p>
          <p className="text-sm font-medium">{quantite}</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-gray-500 uppercase font-semibold">P.A. Moyen</p>
          <p className="text-sm font-medium">{prixAchat.toFixed(2)} €</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-gray-500 uppercase font-semibold">Prix actuel</p>
          <p className={`text-sm font-medium ${prixActuel ? 'text-amber-400 font-bold' : 'text-gray-400'}`}>
            {coursEnDirect.toFixed(2)} €
          </p>
        </div>
      </div>


    
      {/* Droite : Total et VRAIE Performance */}
      <div className="flex items-center gap-8 flex-1 justify-end">
        <div className="text-right">
          <p className="text-[10px] text-gray-500 uppercase font-semibold">Valeur</p>
          <p className="text-sm font-bold text-blue-400">
            {valeurActuelle.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
          </p>
        </div>
        
        {/* Affichage dynamique Vert si positif, Rouge si négatif */}
        <div className={`px-2 py-1 rounded text-[10px] font-bold ${
          estPositif ? "bg-green-900/20 text-green-500" : "bg-red-900/20 text-red-500"
        }`}>
          {estPositif ? "+" : ""}{performancePourcentage.toFixed(2)}%
        </div>
      </div>
      <button 
    onClick={onEditClick}
    title="Modifier l'actif"
    className="p-2 text-gray-500 hover:text-white rounded-lg transition-all focus:opacity-100"
  >
    {/* Icône de crayon fine et moderne */}
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="16" 
      height="16" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M12 20h9"/>
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>
    </svg>
  </button>





    </div>
  );
}