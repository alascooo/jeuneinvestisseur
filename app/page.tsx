"use client";

import { useState } from "react";
import Stocks from "@/app/stock"; // Ton fichier stock.tsx

export default function Home() {
  const [showForm, setShowForm] = useState(false);

  return (
    <main className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-white">Tableau de bord</h1>
        <div className="flex items-center gap-4"> 
          {/* Ce bouton inverse la valeur de showForm */}
          <button
            onClick={() => setShowForm(!showForm)}
            className="py-2 px-6 bg-white text-black rounded-full font-bold text-sm"
          >
            {showForm ? "Fermer" : "Ajouter"}
          </button>
          <button type="button" className="text-white bg-gradient-to-br from-purple-600 to-blue-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm px-4 py-2.5 text-center leading-5">
            Trier
          </button>
        </div>
      </div>

      {/* MAGIE : On passe l'état showForm et sa fonction pour la fermer (setShowForm) 
        directement au composant Stocks sous forme de "Props".
      */}
      <Stocks showAddForm={showForm} setOnAddFormClose={() => setShowForm(false)} />
    </main>
  );
}