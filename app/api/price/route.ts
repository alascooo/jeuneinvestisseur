import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbols = searchParams.get('symbol');

    if (!symbols) {
      return NextResponse.json({ error: "Symboles manquants" }, { status: 400 });
    }

    const apiKey = process.env.TWELVEDATA_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Clé API manquante" }, { status: 500 });
    }

    const url = `https://api.twelvedata.com/price?symbol=${encodeURIComponent(symbols)}&apikey=${apiKey}`;
    const response = await fetch(url, { cache: 'no-store' });
    const data = await response.json();

    // SÉCURITÉ TWELVEDATA : Si l'API renvoie une erreur globale
    if (data.status === "error") {
      return NextResponse.json({ error: data.message }, { status: 400 });
    }

    // ON RENVOIE TOUT LE BLOC DIRECTEMENT (Next.js se chargera du format)
    return NextResponse.json(data);

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}