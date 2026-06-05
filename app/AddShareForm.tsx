"use client"; // Indique que ce composant est interactif

import { supabase } from "@/app/lib/supabase"; // Importe le client
import { useState, useEffect } from 'react';


export default function AddStockForm({ onSuccess, onClose }: { onSuccess?: () => void, onClose: () => void }) {

useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // On ajoute une sécurité : on vérifie que onClose existe avant de l'appeler
      if (e.key === "Escape" && onClose) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const [recherche, setRecherche] = useState(""); // Ce que l'utilisateur écrit (ex: "Total")
  const [symboleCache, setSymboleCache] = useState(""); // Ce qu'on envoie à Supabase (ex: "TTE.PA")
  const [quantite, setQuantite] = useState("");
  const [prixAchat, setPrixAchat] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const LOGO_TOKEN = process.env.NEXT_PUBLIC_LOGODEV_TOKEN;
  const [erreurChamps, setErreurChamps] = useState("");
  const chercherActions = async (valeur: string) => {
    setRecherche(valeur); // Met à jour l'input visuel
    if (valeur.length > 1) {
      try {
        const res = await fetch(`/search?q=${valeur}`);
        const data = await res.json();
        setSuggestions(data);
      } catch (err) {
        console.error("Erreur recherche:", err);
      }
    } else {
      setSuggestions([]);
    }
  };

  const gererSoumission = async (e: React.FormEvent) => {
  e.preventDefault();
  setErreurChamps(""); // On réinitialise l'erreur à chaque tentative
  if (Number(quantite) <= 0 ) {
    setErreurChamps("La quantité minimale être supérieure à zéro.");
    return;
  }
  if (Number(prixAchat) <= 0 ) {
    setErreurChamps("Le prix d'achat doit être supérieur à zéro.");
    return;
  }
  
  if (!symboleCache) {
    alert("Veuillez sélectionner une action dans la liste.");
    return;
  }

  // --- L'APPEL À SUPABASE QUI MANQUAIT ---
  const { data, error } = await supabase
    .from('Action') // Vérifie bien que ta table s'appelle 'actions'
    .insert([
      { 
        symbole: symboleCache, 
        nom: recherche, 
        quantite: Number(quantite), 
        prixAchat: Number(prixAchat) // Vérifie si c'est 'prix_achat' ou 'prixAchat' dans Supabase
      },
    ]);

  if (error) {
    console.error("Erreur lors de l'insertion :", error.message);
    alert("Erreur BDD : " + error.message);
  } else {
    console.log("Succès ! Donnée enregistrée.");
  
if (onSuccess) {
      onSuccess(); 
    }

    if (onClose) {
      onClose(); // Ferme la pop-up d'ajout
    }

    
    // Reset du formulaire seulement si ça a marché
    setRecherche("");
    setSymboleCache("");
    setQuantite("");
    setPrixAchat("");
    setSuggestions([]);
  }
};

  return (
    <div className="w-full max-w-[600px] mx-auto mt-10 p-6 bg-white rounded-xl shadow-lg border border-gray-100">
    <button 
        onClick={onClose}
        className="absolute top-4 right-4 text-red-600 hover:text-red-600 transition-colors"
        type="button"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        Ajouter une ligne
      </h2>

      <form onSubmit={gererSoumission} className="space-y-4">
        {/* Champ Recherche par Nom avec suggestions */}
        <div className="relative">
          <label className="block text-sm font-semibold text-gray-600">
            Nom de l'action ou ETF
          </label>
        </div>


          <div className="relative mt-1">
          {/* LOGO DANS L'INPUT SI SÉLECTIONNÉ */}
          {symboleCache && (
            <div className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 bg-gray-50 rounded flex items-center justify-center border border-gray-100 pointer-events-none">
              <img
                src={`https://img.logo.dev/ticker/${symboleCache.split('.')[0]}?token=${LOGO_TOKEN}`}
                alt=""
                className="w-5 h-5 object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${symboleCache}&background=random`;
                }}
              />
            </div>
          )}
          <input
            type="text"
            value={recherche}
            onChange={(e) => chercherActions(e.target.value)}
            placeholder="Ex: Apple, Total, LVMH..."
            className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none transition-all ${
      symboleCache ? "pl-11" : "pl-3"
    }`}
            required
        
          />
          
          {/* Menu déroulant des suggestions */}
          {suggestions.length > 0 && (
            <ul className="absolute z-50 w-full bg-white border border-gray-200 mt-1 rounded-md shadow-xl max-h-60 overflow-auto ">
          {suggestions.map((s) => (
  <li
    key={s.symbol}
    className="p-3 hover:bg-blue-50 cursor-pointer flex items-center border-b last:border-0"
    onClick={() => {
      setRecherche(s.name);
      setSymboleCache(s.symbol);
      setSuggestions([]);
    }}
  >
    {/* LE LOGO VIA LOGO.DEV */}
  <div className="w-10 h-10 mr-3 flex-shrink-0 bg-gray-50 rounded-lg overflow-hidden border border-gray-100 flex items-center justify-center">
    <img
      // On utilise le ticker. On nettoie le symbole (ex: TTE.PA devient TTE)
      src={`https://img.logo.dev/ticker/${s.symbol.split('.')[0]}?token=${LOGO_TOKEN}`}
      alt=""
      className="w-full h-full object-contain p-1"
      onError={(e) => {
        // Si le logo n'est pas trouvé, on remplace par une icône de texte générique
        (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${s.symbol}&background=random`;
      }}
    />
  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-gray-800 text-sm">{s.name}</span>
                    <span className="text-xs text-gray-400">{s.symbol} • {s.exchange}</span>







                    
                  </div>
                  <span className="text-[10px] bg-gray-100 px-2 py-1 rounded font-bold text-gray-500 uppercase">
                    {s.type}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Champ Quantité */}
        <div>
          <label className="block text-sm font-semibold text-gray-600">
            Nombre d'actions
          </label>
          <input
            type="number"
            value={quantite}
            onChange={(e) => setQuantite(e.target.value)}
            placeholder="0"
            step="any"
            min="0"
            className="w-full mt-1 p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            required
          />
        </div>

        {/* Champ Prix d'Achat */}
        <div>
          <label className="block text-sm font-semibold text-gray-600">
            Prix d'achat (€)
          </label>
          <input
            type="number"
            value={prixAchat}
            min="0"
            onChange={(e) => setPrixAchat(e.target.value)}
            placeholder="0.00"
            step="0.01"
            className="w-full mt-1 p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            required
          />
        </div>

        {/* Bouton de validation */}
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-md transition duration-200 shadow-md active:scale-[0.98]"
        >
          Ajouter au Portefeuille
        </button>
      </form>
    </div>
  );
}