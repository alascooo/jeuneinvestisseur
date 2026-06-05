"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabase";
import LigneShare from "./Lineshare";
import EditShare from "./editshare";    
import AddStockForm from "./AddShareForm"; // 1. On importe le formulaire d'ajout ici !
import Perf from "./perf";

interface StocksProps {
  showAddForm: boolean;
  setOnAddFormClose: () => void;
}

export default function Stocks({ showAddForm, setOnAddFormClose }: StocksProps) {
  const [shares, setShares] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedShare, setSelectedShare] = useState<any>(null);

const fetchPrices = async (sharesList: any[]) => {
  try {
    // 1. On prépare la liste : "AAPL,AI.PA,APLE"
    const listeSymboles = sharesList.map(s => s.symbole).join(',');
    
    // 2. On appelle notre API fraîchement corrigée
    const res = await fetch(`/api/price?symbol=${listeSymboles}`);
    const data = await res.json();
    
    console.log("Données reçues de l'API dans le composant :", data);

    // 3. On met à jour chaque action en cherchant sa clé spécifique dans l'objet reçu
    const updatedShares = sharesList.map((share) => {
      const monSymbole = share.symbole;
      let prixTrouve = null;

      // Si l'API a renvoyé le format multi-symboles : data["AAPL"].price
      if (data && data[monSymbole] && data[monSymbole].price) {
        prixTrouve = parseFloat(data[monSymbole].price);
      } 
      // Sécurité si Twelvedata a renvoyé un format simple (cas où tu n'as qu'une seule action)
      else if (data && data.price && sharesList.length === 1) {
        prixTrouve = parseFloat(data.price);
      }

      return {
        ...share,
        // Si on a trouvé le prix, on le met, sinon on garde le prix d'achat en secours
        prixActuel: prixTrouve && !isNaN(prixTrouve) ? prixTrouve : share.prixAchat
      };
    });

    setShares(updatedShares);

  } catch (err) {
    console.error("Erreur lors du traitement des prix globaux :", err);
  }
};


  // 2. Fonction principale pour récupérer les actions depuis Supabase
  const fetchShares = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("Action")
        .select("*");

      if (error) throw error;
      
      const BaseShares = data || [];
      // On affiche d'abord les actions avec leur prix d'achat (pour que ça charge instantanément)
      setShares(BaseShares);

      // On lance IMMÉDIATEMENT la recherche des prix en direct par-dessus
      if (BaseShares.length > 0) {
        await fetchPrices(BaseShares);
      }

    } catch (err) {
      console.error("Erreur Stocks:", err);
    } finally {
      setLoading(false);
    }
  };
  const handleDeleteShare = (deletedId: string) => {
  setShares((prevShares) => prevShares.filter((share) => share.id !== deletedId));
};
  

  useEffect(() => {
    fetchShares();
  }, []);

  if (loading && shares.length === 0) {
    return <div className="text-gray-500 animate-pulse">Chargement des actifs...</div>;
  }

  return (
    
    <div className="grid gap-4 w-full">
      <div className="grid gap-6 w-full relative bottom-2 right-25">
    
    {/* 2. On affiche la boîte de performance globale ici */}
    <Perf shares={shares} />
    </div>

      {shares.length > 0 ? (
        shares.map((share) => (
          <LigneShare 
            key={share.id} 
            share={share} 
            // ICI : On passe directement share.prixActuel puisque le prix est dedans !
            prixActuel={share.prixActuel} 
            onEditClick={() => {
              setSelectedShare(share);
              setIsEditOpen(true);
            }}
          />
        ))
      ) : (
        <p className="text-gray-500 text-center py-10 border border-dashed border-gray-800 rounded-xl">
          Aucune action trouvée.
        </p>
      )}
      <EditShare 
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedShare(null);
        }}
        share={selectedShare}
        onRefresh={fetchShares} // Permet de relancer l'affichage si modification réussie !
        onDelete={handleDeleteShare}
      />
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center z-50">
          <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 w-full max-w-md relative">
            <AddStockForm 
              onClose={setOnAddFormClose} // Utilise la fonction passée par la page pour fermer
              onSuccess={() => {
                fetchShares(); // <-- FONCTIONNE ENFIN ! Relance la synchronisation des données
                setOnAddFormClose(); // Ferme le formulaire après l'ajout réussi
              }}
            />
          </div>
        </div>
        )}

    </div>
  );
}