// app/api/stock/route.ts
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol');
  const API_KEY = "JL585GYQ08ARF8O7";

  if (!symbol) return NextResponse.json({ error: "Symbole requis" }, { status: 400 });

  try {
    // On appelle Alpha Vantage (Global Quote)
    const response = await fetch(
      `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${API_KEY}`
    );
    const data = await response.json();

    // Alpha Vantage renvoie les données sous la clé "Global Quote"
    const quote = data["Global Quote"];
    
    return NextResponse.json({
      price: parseFloat(quote["05. price"]),
      changePercent: quote["10. change percent"]
    });
  } catch (error) {
    return NextResponse.json({ error: "Erreur API" }, { status: 500 });
  }
}