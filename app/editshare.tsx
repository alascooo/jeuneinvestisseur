"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/app/lib/supabase";

interface EditShareProps {
  isOpen: boolean;
  onClose: () => void;
  share: any; // L'action sélectionnée à modifier
  onRefresh: () => void; // Pour rafraîchir le tableau après modification
    onDelete: (id: string) => void; // Optionnel : pour gérer la suppression
}

export default function EditShare({ isOpen, onClose, share, onRefresh, onDelete }: EditShareProps) {
  const [quantite, setQuantite] = useState(0);
  const [prixAchat, setPrixAchat] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // On remplit les champs dès que l'action à modifier change
  useEffect(() => {
    if (share) {
      setQuantite(share.quantite || 0);
      setPrixAchat(share.prixAchat || 0);
    }
  }, [share]);

  if (!isOpen || !share) return null;

  const clickDelete = async () => {
    // Une petite sécurité pour éviter les missclicks
    if (confirm(`Voulez-vous vraiment supprimer l'action ${share.nom} de votre portefeuille ?`)) {
      setIsSubmitting(true);
      try {
        const { error } = await supabase
          .from("Action") // Vérifie bien le nom de ta table (ex: "Action" ou "shares")
          .delete()
          .eq("id", share.id);

        if (error) throw error;

        onDelete(share.id); // On informe le composant parent de la suppression
        onClose(); // On ferme la pop-up
      } catch (err: any) {
        console.error("Erreur lors de la suppression :", err.message);
        
      } finally {
        setIsSubmitting(false);
      }
    }
  };
















  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

try {
    // On lance la mise à jour dans Supabase
    const { error } = await supabase
      .from("Action") // /!\ ATTENTION : Vérifie bien si ta table s'appelle "Action" ou "shares", ou "stocks" dans Supabase
      .update({
        quantite: Number(quantite),   // Assure-toi que le nom de la colonne est exact
        prixAchat: Number(prixAchat), // Assure-toi que le nom de la colonne est exact
      })
      .eq("id", share.id); // On modifie UNIQUEMENT la ligne qui a cet ID

    if (error) throw error;

    // Si tout s'est bien passé :
    onRefresh(); // 1. On dit au tableau de bord de recharger les prix
    onClose();   // 2. On ferme la pop-up
    
  } catch (err: any) {
    console.error("Erreur lors de la modification Supabase :", err.message);
    alert(`Erreur de mise à jour : ${err.message}`);
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      {/* Conteneur de la boîte de dialogue */}
    <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 text-white shadow-2xl relative">        
        {/* En-tête */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Modifier</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-800/50 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleUpdate} className="space-y-5">
          
          {/* Champ Nom - Grisé & Bloqué */}
          <div>
            <label className="block text-xs text-gray-500 uppercase font-semibold mb-1">Nom</label>
            <div className="flex items-center gap-2 w-full bg-[#1a1a1a] border border-transparent rounded-lg p-3 text-gray-500 cursor-not-allowed font-medium select-none">
              <span className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded uppercase font-mono">{share.symbole}</span>
              {share.nom}
            </div>
          </div>

          {/* Champ Quantité - Modifiable */}
          <div>
            <label htmlFor="quantite" className="block text-xs text-gray-400 uppercase font-semibold mb-1">Quantité</label>
            <input
              id="quantite"
              type="number"
              min="0"
              step="any"
              value={quantite}
              onChange={(e) => setQuantite(parseFloat(e.target.value) || 0)}
              className="w-full bg-transparent border-b border-gray-800 focus:border-purple-500 p-2 text-white outline-none font-medium transition-colors"
              required
            />
          </div>

          {/* Champ Prix d'achat - Modifiable */}
          <div>
            <label htmlFor="prixAchat" className="block text-xs text-gray-400 uppercase font-semibold mb-1">Prix d'achat unitaire</label>
            <div className="relative flex items-center">
              <input
                id="prixAchat"
                type="number"
                step="any"
                min="0"
                value={prixAchat}
                onChange={(e) => setPrixAchat(parseFloat(e.target.value) || 0)}
                className="w-full bg-transparent border-b border-gray-800 focus:border-purple-500 p-2 pl-15 text-white outline-none font-medium transition-colors"
                required
              />
              <span className="text-xs text-gray-500 font-mono ml-2 pr-1 select-none flex-shrink-0">EUR</span>
            </div>
          </div>

          {/* Note d'information style Maquette */}
          <div className="bg-[#161616] border border-gray-900 rounded-xl p-4 flex gap-3 text-sm text-gray-300">
            <div className="text-purple-400 mt-0.5">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Saisissez votre quantité globale et votre prix de revient moyen afin que nous puissions recalculer précisément votre performance en direct.
            </p>
          </div>

          {/* Bouton de Validation */}
<div className="flex justify-between items-center pt-4I border-t border-gray-900">
            {/* Bouton de Suppression discret en rouge/gris */}
            <button
              type="button" // Très important pour éviter que ce bouton ne soumette le formulaire !
              onClick={clickDelete}
              disabled={isSubmitting}
              className="text-red-500 hover:text-red-400 text-sm font-medium transition-colors px-2 py-1 rounded hover:bg-red-950/20"
            >
              Supprimer l'actif
            </button>

            {/* Bouton de Validation */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#f3d098] hover:bg-[#ebd0a3] text-white font-semibold px-6 py-2.5 rounded-full text-sm shadow-md transition-all disabled:opacity-50"
            >
              {isSubmitting ? "En cours..." : "Valider"}
            </button>
          </div>
        </form>
      </div>

    </div>
    
  );
}