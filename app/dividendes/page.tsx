"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/app/lib/supabase";
import DividendChart from "./ChartDividende";

const MONTHS_ORDER = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

const MONTH_MAP: { [key: string]: string } = {
  "01": "Jan", "02": "Feb", "03": "Mar", "04": "Apr", "05": "May", "06": "Jun",
  "07": "Jul", "08": "Aug", "09": "Sep", "10": "Oct", "11": "Nov", "12": "Dec"
};

// Palette de couleurs dynamiques et modernes (Style dashboard sombre)
const COLOR_PALETTE = [
  "#3b82f6", // Bleu
  "#10b981", // Vert émeraude
  "#06b6d4", // Cyan
  "#6366f1", // Indigo
  "#f43f5e", // Rose/Rouge
  "#14b8a6", // Turquoise
  "#a855f7", // Violet
  "#f59e0b", // Ambre
];

export default function DividendesPage() {
  const [chartData, setChartData] = useState<any[]>([]);
  const [actionColors, setActionColors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLiveDividends() {
      try {
        setLoading(true);

        // 1. Récupération de tes actions et quantités sur Supabase
        const { data: userActions, error } = await supabase
          .from("Action") 
          .select("symbole, quantite");

        if (error) throw error;

        // 2. Attribution AUTOMATIQUE d'une couleur unique par action chargée
        const colorsConfig: { [key: string]: string } = {};
        if (userActions) {
          userActions.forEach((action, index) => {
            // Associe une couleur de la palette (tourne en boucle si plus d'actions que de couleurs)
            colorsConfig[action.symbole] = COLOR_PALETTE[index % COLOR_PALETTE.length];
          });
          setActionColors(colorsConfig);
        }

        // 3. Initialisation de la structure des 12 mois pour le graphique
        const monthlyCalculations: { [key: string]: any } = {};
        MONTHS_ORDER.forEach(m => {
          monthlyCalculations[m] = { name: m };
        });

        if (userActions) {
          // 4. Boucle séquentielle pour appeler notre API locale
          for (const action of userActions) {
            const symbol = action.symbole;
            const quantity = action.quantite;

            try {
              const res = await fetch(`/dividendes/api?symbol=${symbol}`);
              if (!res.ok) throw new Error(`Erreur HTTP ${res.status}`);
              const data = await res.json();

              if (data && data.historical) {
                const processedMonths = new Set<string>();

                data.historical.forEach((div: any) => {
                  const dateStr = div.paymentDate;
                  if (!dateStr) return;

                  const monthNumber = dateStr.split("-")[1];
                  const monthText = MONTH_MAP[monthNumber];
                  const amount = div.adjDividend;

                  if (monthText && monthlyCalculations[monthText] && !processedMonths.has(monthText)) {
                    processedMonths.add(monthText);

                    const totalPayout = quantity * amount;

                    if (!monthlyCalculations[monthText][symbol]) {
                      monthlyCalculations[monthText][symbol] = 0;
                    }
                    monthlyCalculations[monthText][symbol] += parseFloat(totalPayout.toFixed(2));
                  }
                });
              }
            } catch (apiErr) {
              console.error(`Impossible de récupérer le dividende pour ${symbol}:`, apiErr);
            }
          }
        }

        const formattedData = MONTHS_ORDER.map(m => monthlyCalculations[m]);
        setChartData(formattedData);

      } catch (err) {
        console.error("Erreur générale :", err);
      } finally {
        setLoading(false);
      }
    }

    fetchLiveDividends();
  }, []);

  return (
    <div className="w-full min-h-screen bg-[#0a0a0a] text-white p-6 md:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Upcoming Dividends</h1>
        <p className="text-xs text-gray-500 mt-1">
          Prévisions en temps réel basées sur Supabase et l'API Alpha Vantage.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          {loading ? (
            <div className="h-[450px] bg-[#111111] rounded-2xl border border-gray-800 animate-pulse flex items-center justify-center text-gray-500">
              Connexion à l'API et calcul en direct...
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              
              {/* CASES DE COULEURS (LÉGENDE DYNAMIQUE AU-DESSUS DU GRAPH) */}
              <div className="flex flex-wrap gap-2 px-2 py-1">
                {Object.entries(actionColors).map(([symbol, color]) => (
                  <div 
                    key={symbol}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-800/60 bg-[#141414] text-xs font-semibold tracking-wider text-gray-300"
                  >
                    <span 
                      className="w-2.5 h-2.5 rounded-sm block shadow-sm shadow-black" 
                      style={{ backgroundColor: color }} 
                    />
                    {symbol}
                  </div>
                ))}
              </div>

              {/* GRAPHIQUE */}
              <DividendChart chartData={chartData} actionColors={actionColors} />

            </div>
          )}
        </div>

        <div className="lg:col-span-1 bg-[#111111] rounded-2xl border border-gray-800 p-6 flex items-center justify-center text-gray-500 text-sm italic">
          Composant Top Payeurs (À venir...)
        </div>
      </div>

      <div className="mt-6 w-full bg-[#111111] rounded-2xl border border-gray-800 p-6 text-center text-gray-500 text-sm italic">
        Composant Prochains Versements (À venir...)
      </div>
    </div>
  );
}