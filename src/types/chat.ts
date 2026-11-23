/** Auteur d'un message : l'utilisateur ou l'assistant IA. */
export type Role = 'user' | 'assistant';

/** Un message affiché dans la conversation. */
export interface Message {
  id: string;
  role: Role;
  text: string;
}
