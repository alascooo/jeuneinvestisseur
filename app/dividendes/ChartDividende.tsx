import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface DividendChartProps {
  chartData: any[];
  actionColors: { [key: string]: string }; // On récupère l'objet des couleurs générées
}

export default function DividendChart({ chartData, actionColors }: DividendChartProps) {
  // On extrait dynamiquement les clés d'actions présentes (ex: "AAPL", "MSFT", "AI.PA"...) pour créer les <Bar />
  const actionKeys = Object.keys(actionColors);

  return (
    <div className="w-full h-[450px] bg-[#111111] rounded-2xl border border-gray-800 p-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
          <XAxis dataKey="name" stroke="#555" fontSize={12} tickLine={false} />
          <YAxis stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip 
            contentStyle={{ backgroundColor: "#161616", borderColor: "#333", borderRadius: "12px", color: "#fff" }}
            itemStyle={{ fontSize: "12px" }}
          />
          
          {/* Génération automatique des barres Recharts avec la couleur correspondante */}
          {actionKeys.map((symbol) => (
            <Bar 
              key={symbol}
              dataKey={symbol}
              stackId="a" // Permet d'empiler proprement si plusieurs dividendes tombent le même mois
              fill={actionColors[symbol]} // Applique la couleur calculée automatiquement !
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}