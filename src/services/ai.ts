import type { Message } from '../types/chat';
import { SYSTEM_PROMPT } from './prompts';

// --- Configuration ----------------------------------------------------------
// Les variables EXPO_PUBLIC_* doivent être lues avec la notation pointée
// (process.env.EXPO_PUBLIC_X) : Expo les remplace par leur valeur au build.
const API_KEY = process.env.EXPO_PUBLIC_AI_API_KEY ?? '';
// Modèle "lite" par défaut : réponses en ~1 s, largement suffisant pour des questions courtes.
const MODEL = process.env.EXPO_PUBLIC_AI_MODEL || 'gemini-3.5-flash-lite';
export const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === 'true';

const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const TIMEOUT_MS = 30_000;

// Codes HTTP qui signalent un problème temporaire côté serveur (503 = serveur surchargé).
// Pour ceux-là, on réessaie automatiquement une fois après une courte pause.
const RETRYABLE_STATUSES = [500, 502, 503, 504];
const RETRY_DELAY_MS = 1500;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// --- Erreurs ----------------------------------------------------------------
export type AiErrorKind =
  | 'config'
  | 'network'
  | 'timeout'
  | 'auth'
  | 'quota'
  | 'overloaded'
  | 'server'
  | 'empty';

/** Erreur IA avec un message lisible, directement affichable à l'utilisateur. */
export class AiError extends Error {
  constructor(
    public readonly kind: AiErrorKind,
    message: string,
  ) {
    super(message);
    this.name = 'AiError';
  }
}

// --- Format de l'API Gemini --------------------------------------------------
// Gemini attend les rôles 'user' et 'model' (pas 'assistant').
interface GeminiContent {
  role: 'user' | 'model';
  parts: { text: string }[];
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  error?: { message?: string };
}

function toGeminiContents(history: Message[]): GeminiContent[] {
  return history.map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }],
  }));
}

/** Transforme un code HTTP d'erreur en AiError compréhensible. */
function httpError(status: number): AiError {
  if (status === 400 || status === 401 || status === 403) {
    return new AiError('auth', "Clé d'API invalide ou refusée. Vérifiez EXPO_PUBLIC_AI_API_KEY.");
  }
  if (status === 429) {
    return new AiError('quota', 'Quota dépassé : trop de requêtes. Réessayez dans un instant.');
  }
  if (RETRYABLE_STATUSES.includes(status)) {
    return new AiError(
      'overloaded',
      'Le service IA est momentanément surchargé. Réessayez dans quelques secondes.',
    );
  }
  return new AiError('server', `Le service IA a rencontré un problème (code ${status}).`);
}

/** Envoie une requête à Gemini, avec un timeout de TIMEOUT_MS. */
async function postOnce(body: string): Promise<Response> {
  // AbortController permet d'annuler la requête si elle dure trop longtemps.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': API_KEY,
      },
      body,
      signal: controller.signal,
    });
  } catch {
    if (controller.signal.aborted) {
      throw new AiError('timeout', 'Le modèle met trop de temps à répondre. Réessayez.');
    }
    throw new AiError('network', 'Impossible de joindre le service IA. Vérifiez votre connexion.');
  } finally {
    clearTimeout(timer);
  }
}

/** Comme postOnce, mais réessaie une fois si le serveur est temporairement indisponible. */
async function postWithRetry(body: string): Promise<Response> {
  const response = await postOnce(body);
  if (!RETRYABLE_STATUSES.includes(response.status)) return response;
  await delay(RETRY_DELAY_MS);
  return postOnce(body);
}

// --- Appel réel --------------------------------------------------------------
async function callGemini(history: Message[]): Promise<string> {
  if (!API_KEY) {
    throw new AiError(
      'config',
      "Aucune clé d'API configurée. Ajoutez-la dans .env ou activez EXPO_PUBLIC_USE_MOCK=true.",
    );
  }

  const response = await postWithRetry(
    JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: toGeminiContents(history),
    }),
  );

  if (!response.ok) {
    throw httpError(response.status);
  }

  const data = (await response.json()) as GeminiResponse;
  // La réponse peut être découpée en plusieurs "parts" : on les recolle.
  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .map((p) => p.text ?? '')
    .join('')
    .trim();

  if (!text) {
    throw new AiError('empty', "L'IA a renvoyé une réponse vide. Reformulez votre question.");
  }
  return text;
}

// --- Mode mock ---------------------------------------------------------------
const MOCK_REPLIES = [
  "La capitale du Japon est Tokyo 🇯🇵. C'est l'une des plus grandes agglomérations du monde, avec plus de 37 millions d'habitants.",
  "Petit quiz ! 🌍 Quelle est la capitale de l'Australie ?",
  "Bonne réponse si tu as dit Canberra ! Beaucoup de gens pensent à Sydney, mais Canberra a été choisie comme compromis entre Sydney et Melbourne.",
  "(Réponse simulée) Je suis en mode mock : aucune vraie IA n'est appelée. Écris un message contenant le mot « erreur » pour tester l'affichage d'une erreur.",
];

/**
 * Pour tester les erreurs en mode mock, écrivez dans votre message :
 * - « erreur »    -> erreur réseau simulée ;
 * - « surcharge » -> serveur surchargé simulé (comme un code 503).
 */
async function callMock(history: Message[]): Promise<string> {
  await delay(1200); // simule le temps de réponse du réseau

  const last = history[history.length - 1]?.text.toLowerCase() ?? '';
  if (last.includes('erreur')) {
    throw new AiError('network', '(Mock) Erreur simulée : impossible de joindre le service IA.');
  }
  if (last.includes('surcharge')) {
    throw httpError(503);
  }

  const userCount = history.filter((m) => m.role === 'user').length;
  return MOCK_REPLIES[(userCount - 1) % MOCK_REPLIES.length];
}

// --- Point d'entrée unique ---------------------------------------------------
/**
 * Envoie toute la conversation au modèle (pour qu'il garde le contexte)
 * et renvoie le texte de sa réponse. Lève une AiError en cas d'échec.
 */
export function sendChat(history: Message[]): Promise<string> {
  return USE_MOCK ? callMock(history) : callGemini(history);
}
