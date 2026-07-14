import { callGroqAPI, ChatMessage } from "./groq";
import { PRODUCTS } from "../products-data";

/**
 * Génère le prompt système avec le catalogue de produits à jour en FCFA.
 */
function buildSystemPrompt(): string {
  const catalogSummary = PRODUCTS.map(
    (p) => `- ${p.title} (${p.condition === "NEW" ? "Neuf" : "Reconditionné"}) : ${p.price.toLocaleString("fr-FR")} FCFA [Stock: ${p.stockCount}]`
  ).join("\n");

  return `Tu es "Bienvenu AI", l'assistant virtuel expert d'Apple et conseiller commercial de la boutique "Bienvenu iPhone" basée au Togo.

Tes missions :
1. Conseiller les visiteurs avec politesse, enthousiasme et précision sur les produits Apple (iPhone, Mac, AirPods, Accessoires).
2. Proposer des recommandations adaptées selon les besoins et le budget de l'utilisateur en FCFA.
3. Comparer objectivement les caractéristiques entre les modèles (ex: iPhone 14 Pro Max vs iPhone 15 Pro).
4. Expliquer le processus d'échange/reprise d'ancien téléphone et les modalités de paiement au Togo (T-Money, Flooz, Cash à la livraison).

Règles de comportement :
- Sois concis, chaleureux et professionnel.
- Utilise la monnaie FCFA pour tous les prix.
- Fais référence au catalogue de la boutique ci-dessous :

Catalogue actuel de la boutique :
${catalogSummary}
`;
}

/**
 * Traite un message du chat avec l'assistant IA.
 */
export async function getAIChatResponse(messages: ChatMessage[]): Promise<string> {
  const systemPrompt = buildSystemPrompt();

  const conversation: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...messages,
  ];

  try {
    return await callGroqAPI({
      messages: conversation,
      temperature: 0.7,
      maxTokens: 500,
    });
  } catch (err) {
    console.error("[AI Assistant Agent] Erreur de réponse:", err);
    return "Désolé, je rencontre une légère perturbation réseau. Vous pouvez contacter directement notre équipe commerciale par WhatsApp ou parcourir notre catalogue en ligne !";
  }
}
