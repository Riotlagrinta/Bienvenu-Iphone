/**
 * Service Groq d'Inférence IA avec rotation automatique des modèles.
 * Modèles utilisés :
 * 1. llama-3.3-70b-versatile (Principal - haute intelligence)
 * 2. mixtral-8x7b-32768 (Secours - grande fenêtre de contexte)
 * 3. llama3-8b-8192 (Secours rapide)
 */

export const GROQ_MODELS = [
  "llama-3.3-70b-versatile",
  "mixtral-8x7b-32768",
  "llama3-8b-8192",
] as const;

export type GroqModel = (typeof GROQ_MODELS)[number];

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GroqCompletionOptions {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  responseFormat?: { type: "json_object" | "text" };
}

/**
 * Envoie une requête à l'API Groq avec gestion de rotation des modèles en cas d'erreur/rate-limit.
 */
export async function callGroqAPI(options: GroqCompletionOptions): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;

  // Si aucune clé Groq n'est encore configurée dans le .env, retourner une simulation intelligente
  if (!apiKey) {
    console.warn("[Groq AI] GROQ_API_KEY absente dans .env. Mode simulation actif.");
    return fallbackMockResponse(options);
  }

  let lastError: Error | null = null;

  for (const model of GROQ_MODELS) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: options.messages,
          temperature: options.temperature ?? 0.7,
          max_tokens: options.maxTokens ?? 1024,
          response_format: options.responseFormat,
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.warn(`[Groq AI] Échec du modèle ${model} (${response.status}): ${errorData}`);
        throw new Error(`Groq HTTP ${response.status}: ${errorData}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;

      if (content) {
        return content;
      }
    } catch (err: any) {
      lastError = err;
      console.warn(`[Groq AI] Basculement vers le modèle de secours suite à une erreur avec ${model}`);
    }
  }

  throw new Error(`Toutes les tentatives Groq ont échoué. Dernière erreur: ${lastError?.message}`);
}

/**
 * Réponse simulée lorsqu'aucune clé GROQ_API_KEY n'est encore enregistrée.
 */
function fallbackMockResponse(options: GroqCompletionOptions): string {
  const isJSON = options.responseFormat?.type === "json_object";
  const userMessage = options.messages.find((m) => m.role === "user")?.content.toLowerCase() || "";

  if (isJSON) {
    return JSON.stringify({
      confidenceScore: 0.95,
      summary: "Analyse automatisée basée sur les algorithmes d'estimation Bienvenu iPhone.",
      recommendation: "Proposer la reprise en boutique sous réserve de vérification visuelle.",
      suggestedPriceAdjustmentPct: 0,
      keyObservations: [
        "Capacité et modèle conformes au marché local.",
        "Santé de batterie évaluée.",
        "Pannes matérielles intégrées dans la décote."
      ]
    });
  }

  if (userMessage.includes("prix") || userMessage.includes("combien") || userMessage.includes("iphone")) {
    return "Bonjour ! Je suis l'assistant IA de Bienvenu iPhone. Nos iPhone neufs et reconditionnés sont garantis et contrôlés. Vous pouvez consulter notre catalogue pour voir nos meilleurs tarifs en FCFA (ex: iPhone 13 à 380 000 FCFA ou iPhone 15 Pro à 820 000 FCFA). Comment puis-je vous aider aujourd'hui ?";
  }

  return "Bonjour ! Je suis l'Assistant virtuel Bienvenu iPhone. Je peux vous guider dans le choix de votre appareil Apple ou vous assister pour l'échange de votre ancien téléphone. Que recherchez-vous ?";
}
