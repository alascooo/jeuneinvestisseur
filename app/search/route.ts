import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  if (!query || query.length < 2) {
    return NextResponse.json([]);
  }

  const apiKey = process.env.TWELVEDATA_API_KEY;

  if (!apiKey) {
    console.error("Erreur : Clé API Twelvedata manquante dans le fichier .env.local");
    return NextResponse.json({ error: "Configuration serveur manquante" }, { status: 500 });
  }

  try {
    // URL de recherche officielle de Twelvedata
    const response = await fetch(
      `https://api.twelvedata.com/symbol_search?symbol=${encodeURIComponent(query)}&apikey=${apiKey}`,
      { next: { revalidate: 60 } } // Cache d'une minute pour économiser tes crédits
    );

    if (!response.ok) {
      throw new Error(`Twelvedata a répondu avec un statut ${response.status}`);
    }

    const data = await response.json();

    // Twelvedata renvoie un tableau directement dans la propriété "data"
    if (!data || !data.data) {
      return NextResponse.json([]);
    }

    // On filtre (Actions et ETF) et on adapte au format attendu par ton AddShareForm
    const formattedResults = data.data
      .filter((item: any) => 
        item.instrument_type === "Common Stock" || item.instrument_type === "ETF"
      )
      .map((item: any) => ({
        symbol: item.symbol,
        name: item.instrument_name || item.symbol,
        type: item.instrument_type === "Common Stock" ? "EQUITY" : "ETF",
        exchange: item.exchange
      }))
      // On ne garde que les 10 premiers résultats pour ne pas surcharger l'affichage
      .slice(0, 10);

    return NextResponse.json(formattedResults);

  } catch (error: any) {
    console.error("Erreur lors de la recherche Twelvedata:", error.message);
    return NextResponse.json([], { status: 500 });
  }
}