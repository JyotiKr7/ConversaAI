/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  User, 
  Ticket, 
  FAQ, 
  KBArticle, 
  ChatSession, 
  IntentResult, 
  NLPModelMetrics, 
  SystemAnalytics 
} from "../types";

const API_BASE = "";

export async function loginUser(email: string): Promise<{ user: User }> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  });
  if (!res.ok) throw new Error("Authentication failed");
  return res.json();
}

export async function getCurrentUser(): Promise<{ user: User | null }> {
  const res = await fetch(`${API_BASE}/api/auth/current`);
  if (!res.ok) throw new Error("Failed to fetch session");
  return res.json();
}

export async function registerUser(name: string, email: string, role: string): Promise<{ user: User }> {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, role })
  });
  if (!res.ok) throw new Error("Registration failed");
  return res.json();
}

export async function sendMessage(message: string, sessionId: string, language: string): Promise<{ session: ChatSession; botReplied: boolean }> {
  const res = await fetch(`${API_BASE}/api/chat/message`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, sessionId, language })
  });
  if (!res.ok) throw new Error("Failed to dispatch chat message");
  return res.json();
}

export async function createChatSession(customerId: string, language: string): Promise<ChatSession> {
  const res = await fetch(`${API_BASE}/api/chat/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customerId, language })
  });
  if (!res.ok) throw new Error("Failed to start new chat session");
  return res.json();
}

export async function getFAQs(): Promise<FAQ[]> {
  const res = await fetch(`${API_BASE}/api/faqs`);
  return res.json();
}

export async function searchFAQs(query: string): Promise<{ faq: FAQ; similarityScore: number }[]> {
  const res = await fetch(`${API_BASE}/api/faqs/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query })
  });
  return res.json();
}

export async function addFAQ(faq: Omit<FAQ, "id">): Promise<FAQ> {
  const res = await fetch(`${API_BASE}/api/faqs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(faq)
  });
  return res.json();
}

export async function getKB(): Promise<KBArticle[]> {
  const res = await fetch(`${API_BASE}/api/kb`);
  return res.json();
}

export async function addKB(kb: Omit<KBArticle, "id" | "updatedAt">): Promise<KBArticle> {
  const res = await fetch(`${API_BASE}/api/kb`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(kb)
  });
  return res.json();
}

export async function getTickets(): Promise<Ticket[]> {
  const res = await fetch(`${API_BASE}/api/tickets`);
  return res.json();
}

export async function createTicket(ticket: { title: string; description: string; category?: string; customerName?: string; customerEmail?: string }): Promise<Ticket> {
  const res = await fetch(`${API_BASE}/api/tickets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ticket)
  });
  return res.json();
}

export async function updateTicket(id: string, updates: Partial<Ticket> & { replyText?: string }): Promise<Ticket> {
  const res = await fetch(`${API_BASE}/api/tickets/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates)
  });
  return res.json();
}

export async function getAIExplanation(text: string): Promise<IntentResult> {
  const res = await fetch(`${API_BASE}/api/nlp/classify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });
  if (!res.ok) throw new Error("NLP simulation failed");
  return res.json();
}

export async function triggerRetrainNLP(): Promise<{ metrics: NLPModelMetrics[] }> {
  const res = await fetch(`${API_BASE}/api/nlp/train`, { method: "POST" });
  return res.json();
}

export async function getAnalytics(): Promise<SystemAnalytics> {
  const res = await fetch(`${API_BASE}/api/analytics`);
  return res.json();
}

export async function getTicketSummary(id: string): Promise<{ summary: string }> {
  const res = await fetch(`${API_BASE}/api/tickets/${id}/summarize`, { method: "POST" });
  return res.json();
}

export async function getTicketRootCause(id: string): Promise<{ rootCause: string }> {
  const res = await fetch(`${API_BASE}/api/tickets/${id}/root-cause`, { method: "POST" });
  return res.json();
}

export async function predictTicketChurn(id: string): Promise<{ churnPrediction: number }> {
  const res = await fetch(`${API_BASE}/api/tickets/${id}/predict-churn`, { method: "POST" });
  return res.json();
}
