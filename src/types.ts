/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  CUSTOMER = "CUSTOMER",
  AGENT = "AGENT",
  ADMIN = "ADMIN"
}

export enum TicketPriority {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL"
}

export enum TicketStatus {
  OPEN = "OPEN",
  IN_PROGRESS = "IN_PROGRESS",
  RESOLVED = "RESOLVED",
  CLOSED = "CLOSED"
}

export enum CustomerSentiment {
  POSITIVE = "POSITIVE",
  NEUTRAL = "NEUTRAL",
  NEGATIVE = "NEGATIVE",
  FRUSTRATED = "FRUSTRATED"
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  subscriptionTier?: "FREE" | "PRO" | "ENTERPRISE";
  lifetimeValue?: number;
}

export interface ChatMessage {
  id: string;
  sender: "USER" | "BOT" | "AGENT";
  text: string;
  timestamp: string;
  language?: string;
  detectedIntent?: string;
  confidence?: number;
  sentiment?: CustomerSentiment;
}

export interface ChatSession {
  id: string;
  customerId: string;
  customerName: string;
  messages: ChatMessage[];
  status: "ACTIVE" | "ESCALATED" | "RESOLVED";
  language: string;
  sentimentScore: number; // 0 (negative) to 1 (positive)
  lastUpdated: string;
  ticketId?: string;
}

export interface Ticket {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  category: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  assignedAgentId?: string;
  assignedAgentName?: string;
  chatsCount: number;
  aiSummary?: string;
  rootCause?: string;
  churnPrediction?: number; // percentage (0 - 100)
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  keywords: string[];
}

export interface KBArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  source: string;
  updatedAt: string;
}

// NLP Engine parameters
export interface NLPModelMetrics {
  name: string; // "Naive Bayes", "SVM", "Random Forest", "Logistic Regression"
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  trainingTimeMs: number;
}

export interface IntentResult {
  intent: string;
  description: string;
  confidence: number;
  sentiment: CustomerSentiment;
  sentimentScore: number;
  priority: TicketPriority;
}

export interface SystemAnalytics {
  dailyConversations: { date: string; value: number }[];
  resolutionRate: number;
  customerSat: number; // 1-5
  averageResponseTimeSec: number;
  escalationRate: number; // percentage
  popularIntents: { intent: string; count: number }[];
  sentimentSplit: { label: string; count: number; color: string }[];
}
