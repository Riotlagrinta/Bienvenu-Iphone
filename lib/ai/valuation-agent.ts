import { callGroqAPI } from "./groq";

export interface AIValuationInput {
  model: string;
  storage: string;
  batteryHealth: number;
  condition: string;
  declaredFaults: string[];
  customFaultNotes?: string;
  calculatedPrice: number;
}

export interface AIValuationAnalysis {
  confidenceScore: number; // 0.0 à 1.0
  summary: string;
  recommendation: string;
  suggestedPriceAdjustmentPct: number;
  keyObservations: string[];
  marketResaleValueFCFA: number;
}

/**
 * Analyse une demande d'échange/reprise à l'aide de l'IA.
 */
export async function analyzeDeviceTradeIn(input: AIValuationInput): Promise<AIValuationAnalysis> {
  const prompt = `Tu es l'Expert Évaluateur d'Appareils d'Occasion pour "Bienvenu iPhone", un magasin premium basé au Togo.
Analyse les déclarations matérielles suivantes pour une reprise d'appareil Apple :

- Modèle : ${input.model}
- Stockage : ${input.storage} Go
- Santé de la batterie : ${input.batteryHealth}%
- État cosmétique : ${input.condition}
- Pannes matérielles répertoriées : ${input.declaredFaults.length > 0 ? input.declaredFaults.join(", ") : "Aucune"}
- Autre panne/Remarque : ${input.customFaultNotes || "Aucune"}
- Prix estimé algorithmique : ${input.calculatedPrice.toLocaleString("fr-FR")} FCFA

Consignes :
1. Génère une réponse au format JSON strict.
2. Évalue si le prix estimé algorithmique est juste pour le marché local togolais.
3. Propose un indice de confiance (entre 0.0 et 1.0) basé sur la clarté des pannes signalées.
4. Fournis 3 observations clés sur l'état du matériel (ex: décote batterie si < 80%, valeur de l'écran, etc.).

Format de sortie attendu (JSON uniquement) :
{
  "confidenceScore": 0.9,
  "summary": "Résumé de l'état général...",
  "recommendation": "Recommandation d'acceptation ou de contre-offre...",
  "suggestedPriceAdjustmentPct": 0,
  "keyObservations": ["Observation 1", "Observation 2", "Observation 3"],
  "marketResaleValueFCFA": ${input.calculatedPrice}
}`;

  try {
    const rawResult = await callGroqAPI({
      messages: [
        { role: "system", content: "Tu es un expert technique en reconditionnement et reprise d'iPhone. Tu réponds exclusivement en JSON valide." },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      responseFormat: { type: "json_object" },
    });

    const parsed: AIValuationAnalysis = JSON.parse(rawResult);
    return parsed;
  } catch (error) {
    console.error("[AI Valuation Agent] Échec de l'analyse IA:", error);
    // Fallback gracieux
    return {
      confidenceScore: 0.85,
      summary: `Analyse automatique pour ${input.model} ${input.storage}Go.`,
      recommendation: "Valider l'échange lors du diagnostic en boutique.",
      suggestedPriceAdjustmentPct: 0,
      keyObservations: [
        `Santé batterie : ${input.batteryHealth}%`,
        `État visuel : ${input.condition}`,
        `${input.declaredFaults.length} panne(s) déclarée(s)`
      ],
      marketResaleValueFCFA: input.calculatedPrice
    };
  }
}
