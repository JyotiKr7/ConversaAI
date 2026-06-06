/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Ticket as TicketIcon, 
  BookOpen, 
  BarChart3, 
  Send, 
  Sparkles, 
  TrendingUp, 
  User as UserIcon, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw, 
  Plus, 
  Search, 
  ChevronRight, 
  Languages, 
  Smile, 
  Volume2, 
  Bot, 
  ShieldAlert,
  Sliders,
  Filter,
  Check,
  UserCheck,
  HelpCircle,
  Sun,
  Moon,
  Heart,
  Award,
  Mail,
  ExternalLink
} from "lucide-react";
import { 
  UserRole, 
  TicketPriority, 
  TicketStatus, 
  CustomerSentiment, 
  User, 
  ChatMessage, 
  ChatSession, 
  Ticket, 
  FAQ, 
  KBArticle, 
  NLPModelMetrics, 
  IntentResult,
  SystemAnalytics
} from "./types";
import {
  loginUser,
  getCurrentUser,
  registerUser,
  sendMessage,
  createChatSession,
  getFAQs,
  searchFAQs,
  addFAQ,
  getKB,
  addKB,
  getTickets,
  createTicket,
  updateTicket,
  getAIExplanation,
  triggerRetrainNLP,
  getAnalytics,
  getTicketSummary,
  getTicketRootCause,
  predictTicketChurn
} from "./lib/api";

type ActiveTab = "conversations" | "tickets" | "knowledge" | "analytics";

export default function App() {
  // Persistent dark mode toggle state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("darkMode", String(darkMode));
  }, [darkMode]);

  // Navigation & User Management
  const [activeTab, setActiveTab] = useState<ActiveTab>("conversations");
  const [currentUserProfile, setCurrentUserProfile] = useState<User | null>(null);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  
  // Developer Corner state
  const [showDeveloperModal, setShowDeveloperModal] = useState(false);
  const [developerPraiseCount, setDeveloperPraiseCount] = useState<number>(() => {
    return parseInt(localStorage.getItem("dev_praise_count") || "108", 10);
  });

  const incrementPraise = () => {
    const newVal = developerPraiseCount + 1;
    setDeveloperPraiseCount(newVal);
    localStorage.setItem("dev_praise_count", String(newVal));
  };

  // States for Conversations Dashboard
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>("chat_session_1");
  const [showNewChatDropdown, setShowNewChatDropdown] = useState(false);
  const [speechActive, setSpeechActive] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("English");
  const [chatInput, setChatInput] = useState("");
  const [isTypingFeedback, setIsTypingFeedback] = useState(false);
  
  // States for Agent Ticket Desk
  const [ticketsList, setTicketsList] = useState<Ticket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [ticketReplyText, setTicketReplyText] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Premium Insight AI operation loaders
  const [summarizeLoading, setSummarizeLoading] = useState<string | null>(null);
  const [rootCauseLoading, setRootCauseLoading] = useState<string | null>(null);
  const [churnLoading, setChurnLoading] = useState<string | null>(null);

  // Knowledge desk state
  const [faqList, setFaqList] = useState<FAQ[]>([]);
  const [kbList, setKbList] = useState<KBArticle[]>([]);
  const [faqQuery, setFaqQuery] = useState("");
  const [faqSearchResults, setFaqSearchResults] = useState<{ faq: FAQ; similarityScore: number }[]>([]);
  const [newFaqQuestion, setNewFaqQuestion] = useState("");
  const [newFaqAnswer, setNewFaqAnswer] = useState("");
  const [newFaqCategory, setNewFaqCategory] = useState("Order Status");
  const [newFaqKeywords, setNewFaqKeywords] = useState("");

  const [newKbTitle, setNewKbTitle] = useState("");
  const [newKbContent, setNewKbContent] = useState("");
  const [newKbCategory, setNewKbCategory] = useState("Policies");
  const [newKbSource, setNewKbSource] = useState("");

  // Sandbox & Analytics state
  const [systemAnalytics, setSystemAnalytics] = useState<SystemAnalytics | null>(null);
  const [nlpModels, setNlpModels] = useState<NLPModelMetrics[]>([]);
  const [sandboxText, setSandboxText] = useState("where is my delayed delivery stuck?");
  const [sandboxResult, setSandboxResult] = useState<IntentResult | null>(null);
  const [isRetraining, setIsRetraining] = useState(false);

  // Suggested Actions execution state
  const [activeIntelligence, setActiveIntelligence] = useState({
    sentiment: "Neutral",
    confidence: 0.85,
    intent: "General Inquiry",
    explanation: "Standard user chat checking platform capability."
  });

  // Reference for scrolling chat container
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Language options
  const LANGUAGES = ["English", "Hindi", "Bengali", "Tamil", "Telugu", "Marathi"];

  // -----------------------------------------------------------------------------
  // INITIAL DATA BOOTSTRAPPING
  // -----------------------------------------------------------------------------
  useEffect(() => {
    loadAuthData();
    loadDashboardState();
  }, []);

  async function loadAuthData() {
    try {
      const current = await getCurrentUser();
      if (current.user) {
        setCurrentUserProfile(current.user);
      }
      // Re-hydrate hardcoded options
      setAvailableUsers([
        { id: "agent1", name: "Priya Nair", email: "priya.n@conversa.ai", role: UserRole.AGENT },
        { id: "agent2", name: "Rohan Das", email: "rohan.das@conversa.ai", role: UserRole.AGENT },
        { id: "admin1", name: "Admin Lead", email: "admin@conversa.ai", role: UserRole.ADMIN },
        { id: "u1", name: "Anish Sharma", email: "anish.sharma@gmail.com", role: UserRole.CUSTOMER },
        { id: "u2", name: "Deepika Patel", email: "deepika@domain.com", role: UserRole.CUSTOMER },
        { id: "u3", name: "Vikram Sen", email: "vikram.sen@outlook.com", role: UserRole.CUSTOMER }
      ]);
    } catch (err) {
      console.error("Auth Load Error", err);
    }
  }

  async function loadDashboardState() {
    try {
      // Ingest live tickets
      const tickResponse = await getTickets();
      setTicketsList(tickResponse);
      if (tickResponse.length > 0 && !selectedTicketId) {
        setSelectedTicketId(tickResponse[0].id);
      }

      // Ingest FAQ / KB Articles
      const faqsList = await getFAQs();
      setFaqList(faqsList);
      const articles = await getKB();
      setKbList(articles);

      // Ingest Analytics Overview
      const analytics = await getAnalytics();
      setSystemAnalytics(analytics);

      // Run live local classification for sandbox preview
      runSandboxEvaluation();

      // Mock list of initial sessions
      const initialSessions: ChatSession[] = [
        {
          id: "chat_session_1",
          customerId: "u1",
          customerName: "Anish Sharma",
          language: "English",
          sentimentScore: 0.35,
          status: "ESCALATED",
          lastUpdated: new Date().toISOString(),
          ticketId: "TKT-1085",
          messages: [
            { id: "m1", sender: "USER", text: "Hello, my order tracker is completely stuck on shipment #39281.", timestamp: "10:25 AM", detectedIntent: "Order Status", confidence: 0.94, sentiment: CustomerSentiment.NEGATIVE },
            { id: "m2", sender: "BOT", text: "I apologize for this delay! Standard Swiggy/Flipkart deliveries update over our logistics pipeline within 2 hours. Let me check the exact Delhi hub status.", timestamp: "10:26 AM" },
            { id: "m3", sender: "USER", text: "Order is #39281. This is urgent. It is a birthday gift! Why is it taking so long?", timestamp: "10:28 AM", detectedIntent: "Order Status", confidence: 0.96, sentiment: CustomerSentiment.FRUSTRATED },
            { id: "m4", sender: "BOT", text: "I understand your frustration completely, and this is unacceptable. I have automatically escalated this conversation to our tier-4 dedicated agent desk and created support ticket. A support teammate will respond directly on this line within 2 minutes. Please hang tight!", timestamp: "10:28 AM" },
          ]
        },
        {
          id: "chat_session_2",
          customerId: "u3",
          customerName: "Vikram Sen",
          language: "English",
          sentimentScore: 0.2,
          status: "ACTIVE",
          lastUpdated: new Date().toISOString(),
          ticketId: "TKT-1087",
          messages: [
            { id: "ms1", sender: "USER", text: "Why are my enterprise webhook limits failing?! We are getting HTTP 429 rate limit issues.", timestamp: "12:12 PM", detectedIntent: "Technical Issue", confidence: 0.98, sentiment: CustomerSentiment.FRUSTRATED },
            { id: "ms2", sender: "BOT", text: "Checking API configurations. Our system applies standard rate counts unless an enterprise token overrides standard thresholds.", timestamp: "12:13 PM" },
          ]
        }
      ];
      setSessions(initialSessions);
    } catch (err) {
      console.error("Dashboard Loading Exception", err);
    }
  }

  // Scroll to active message when layout changes
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [sessions, isTypingFeedback, activeSessionId]);

  // Handle switching mock profiles instantly for rich recruiter feedback
  async function selectUserProfile(user: User) {
    try {
      await loginUser(user.email);
      setCurrentUserProfile(user);
      setShowUserDropdown(false);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleStartNewChatSimulation(customerId: string) {
    try {
      setShowNewChatDropdown(false);
      const newSess = await createChatSession(customerId, selectedLanguage);
      
      const formattedSession: ChatSession = {
        ...newSess,
        messages: newSess.messages.map(m => ({
          ...m,
          timestamp: new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }))
      };

      setSessions(prev => [formattedSession, ...prev]);
      setActiveSessionId(formattedSession.id);

      setActiveIntelligence({
        sentiment: "Neutral",
        confidence: 1.0,
        intent: "General Inquiry",
        explanation: `Automated welcome session initialized dynamically for customer ${formattedSession.customerName}.`
      });
    } catch (err) {
      console.error("Simulation Start Failure:", err);
    }
  }

  // -----------------------------------------------------------------------------
  // PRIMARY LIVE CHAT BOT TRIGGERS
  // -----------------------------------------------------------------------------
  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];

  async function handleSendChatMessage(textToSend?: string) {
    const rawText = textToSend || chatInput;
    if (!rawText.trim()) return;

    if (!textToSend) {
      setChatInput("");
    }

    // Step 1: Push client message immediately for snappy UI feel
    const clientMsg: ChatMessage = {
      id: "raw_" + Math.random().toString(36).substr(2, 9),
      sender: "USER",
      text: rawText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      language: selectedLanguage
    };

    // Predict intent locally for rapid sidebar tracking
    let predictedIntent = "General Support";
    let intentConf = 0.88;
    let sValue = "Neutral";
    try {
      const cls = await getAIExplanation(rawText);
      predictedIntent = cls.intent;
      intentConf = cls.confidence;
      sValue = cls.sentiment;
      clientMsg.detectedIntent = cls.intent;
      clientMsg.confidence = cls.confidence;
      clientMsg.sentiment = cls.sentiment;

      // Reactively sync active sidebar intelligence
      setActiveIntelligence({
        sentiment: cls.sentiment,
        confidence: cls.confidence,
        intent: cls.intent,
        explanation: cls.description
      });
    } catch (e) {
      // safe fallback
    }

    const updatedMessages = [...(activeSession?.messages || []), clientMsg];
    const updatedSession = {
      ...activeSession,
      messages: updatedMessages,
      lastUpdated: new Date().toISOString()
    };

    setSessions(prev => prev.map(s => s.id === activeSession.id ? updatedSession : s));
    setIsTypingFeedback(true);

    // Call real API dispatcher holding AI generation & translation metrics
    try {
      const response = await sendMessage(rawText, activeSession.id, selectedLanguage);
      
      // Load resulting messages
      setTimeout(() => {
        setIsTypingFeedback(false);
        setSessions(prev => prev.map(s => {
          if (s.id === activeSession.id) {
            return {
              ...s,
              status: response.session.status,
              ticketId: response.session.ticketId || s.ticketId,
              messages: response.session.messages.map(m => ({
                ...m,
                timestamp: new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              }))
            };
          }
          return s;
        }));
        
        // Refresh ticket list in case an automatic escalation ticket is triggered
        getTickets().then(tList => setTicketsList(tList));
      }, 700);

    } catch (err) {
      console.error("Message submit error", err);
      setIsTypingFeedback(false);
    }
  }

  // Suggestion action pills template
  const suggestedQueries = [
    { text: "Where is my shipment #39281 stuck?", label: "Shipment Check" },
    { text: "I want to request an immediate 100% refund.", label: "Refund Request" },
    { text: "Why is the enterprise webhook API returning 429?", label: "API Error" },
    { text: "How do I upgrade to Pro subscription?", label: "Upgrade Plan" }
  ];

  // Quick execution actions in right sidebar
  function triggerQuickInsightAction(actionType: string) {
    if (actionType === "refund") {
      setChatInput("I need to file an official billing refund claim for transaction #99.");
    } else if (actionType === "logistics") {
      setChatInput("Can you please escalate my transit block in Lucknow to the logistics manager?");
    } else if (actionType === "qr") {
      setChatInput("Please generate a pre-paid DTDC shipping return barcode label.");
    }
  }

  // Play support text-to-speech engine simulation
  function speakMessagePhrase(messageText: string) {
    setSpeechActive(true);
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(messageText);
      utterance.rate = 0.95;
      utterance.onend = () => setSpeechActive(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setSpeechActive(false), 2000);
    }
  }

  // -----------------------------------------------------------------------------
  // NLP EXPERIMENTAL SANDBOX ACTIONS
  // -----------------------------------------------------------------------------
  async function runSandboxEvaluation() {
    if (!sandboxText.trim()) return;
    try {
      const cls = await getAIExplanation(sandboxText);
      setSandboxResult(cls);
    } catch (e) {
      console.error(e);
    }
  }

  async function triggerRetrainingEngine() {
    setIsRetraining(true);
    try {
      const res = await triggerRetrainNLP();
      setNlpModels(res.metrics);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRetraining(false);
    }
  }

  // -----------------------------------------------------------------------------
  // FAQ & SEARCH MANAGEMENT PORTAL
  // -----------------------------------------------------------------------------
  async function executeFaqSearch() {
    if (!faqQuery.trim()) {
      setFaqSearchResults([]);
      return;
    }
    try {
      const list = await searchFAQs(faqQuery);
      setFaqSearchResults(list);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleAddNewFAQ() {
    if (!newFaqQuestion || !newFaqAnswer) return;
    try {
      const keywordsArray = newFaqKeywords.split(",").map(k => k.trim()).filter(Boolean);
      await addFAQ({
        question: newFaqQuestion,
        answer: newFaqAnswer,
        category: newFaqCategory,
        keywords: keywordsArray
      });
      // reload
      const faqsList = await getFAQs();
      setFaqList(faqsList);
      // clean form
      setNewFaqQuestion("");
      setNewFaqAnswer("");
      setNewFaqKeywords("");
      alert("New FAQ added successfully! Vector search index is updated.");
    } catch (err) {
      console.error(err);
    }
  }

  async function handleAddKbArticle() {
    if (!newKbTitle || !newKbContent) return;
    try {
      await addKB({
        title: newKbTitle,
        content: newKbContent,
        category: newKbCategory,
        source: newKbSource || "Agent Manual"
      });
      const list = await getKB();
      setKbList(list);
      setNewKbTitle("");
      setNewKbContent("");
      setNewKbSource("");
      alert("SLA Article saved to knowledge vault.");
    } catch (err) {
      console.error(err);
    }
  }

  // -----------------------------------------------------------------------------
  // TICKET ACTIONS & METADATA REFRESH
  // -----------------------------------------------------------------------------
  const activeTicket = ticketsList.find(t => t.id === selectedTicketId);

  async function handleTicketStatusChange(status: TicketStatus) {
    if (!activeTicket) return;
    try {
      const updated = await updateTicket(activeTicket.id, { status });
      setTicketsList(prev => prev.map(t => t.id === activeTicket.id ? updated : t));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleTicketPriorityChange(priority: TicketPriority) {
    if (!activeTicket) return;
    try {
      const updated = await updateTicket(activeTicket.id, { priority });
      setTicketsList(prev => prev.map(t => t.id === activeTicket.id ? updated : t));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleClaimTicket() {
    if (!activeTicket || !currentUserProfile) return;
    try {
      const updated = await updateTicket(activeTicket.id, {
        assignedAgentId: currentUserProfile.id,
        assignedAgentName: currentUserProfile.name,
        status: TicketStatus.IN_PROGRESS
      });
      setTicketsList(prev => prev.map(t => t.id === activeTicket.id ? updated : t));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSendTicketReply() {
    if (!activeTicket || !ticketReplyText.trim()) return;
    try {
      // reply and automatically keep active
      const updated = await updateTicket(activeTicket.id, {
        replyText: ticketReplyText,
        status: TicketStatus.IN_PROGRESS
      });
      setTicketReplyText("");
      setTicketsList(prev => prev.map(t => t.id === activeTicket.id ? updated : t));
      
      // Update our simulation logs if a chat session matches this ticket
      const sIndex = sessions.findIndex(s => s.ticketId === activeTicket.id);
      if (sIndex !== -1) {
        const updateSessionMessages = [...sessions[sIndex].messages, {
          id: "repl_" + Math.random().toString(36).substr(2, 9),
          sender: "AGENT" as const,
          text: ticketReplyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }];
        setSessions(prev => prev.map((s, idx) => idx === sIndex ? { ...s, messages: updateSessionMessages } : s));
      }
    } catch (err) {
      console.error(err);
    }
  }

  // -----------------------------------------------------------------------------
  // RECRUITER AI ACTION HANDLERS (SUMMARIZE, ROOT CAUSE, CHURN)
  // -----------------------------------------------------------------------------
  async function runAISummarization(ticketId: string) {
    setSummarizeLoading(ticketId);
    try {
      const data = await getTicketSummary(ticketId);
      setTicketsList(prev => prev.map(t => t.id === ticketId ? { ...t, aiSummary: data.summary } : t));
    } catch (err) {
      console.warn(err);
    } finally {
      setSummarizeLoading(null);
    }
  }

  async function runAIRootCauseAnalysis(ticketId: string) {
    setRootCauseLoading(ticketId);
    try {
      const data = await getTicketRootCause(ticketId);
      setTicketsList(prev => prev.map(t => t.id === ticketId ? { ...t, rootCause: data.rootCause } : t));
    } catch (err) {
      console.warn(err);
    } finally {
      setRootCauseLoading(null);
    }
  }

  async function runAIChurnPrediction(ticketId: string) {
    setChurnLoading(ticketId);
    try {
      const data = await predictTicketChurn(ticketId);
      setTicketsList(prev => prev.map(t => t.id === ticketId ? { ...t, churnPrediction: data.churnPrediction } : t));
    } catch (err) {
      console.warn(err);
    } finally {
      setChurnLoading(null);
    }
  }

  // Filter tickets lists matching admin metrics filter
  const filteredTickets = ticketsList.filter(t => {
    if (priorityFilter !== "ALL" && t.priority !== priorityFilter) return false;
    if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-[#090d16] font-sans text-slate-900 dark:text-slate-100 antialiased selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      
      {/* ----------------------------------------------------------------------- */}
      {/* LEFT SIDEBAR: GLOBAL NAVIGATION */}
      {/* ----------------------------------------------------------------------- */}
      <aside className="flex w-20 flex-col items-center border-r border-slate-200 dark:border-slate-800 bg-slate-900 py-6 text-slate-400 select-none shrink-0 z-20">
        {/* App Logo */}
        <div className="mb-10 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white font-extrabold text-lg shadow-md shadow-indigo-600/30">
          C
        </div>

        {/* Navigation Tabs */}
        <nav className="flex flex-col gap-6 flex-grow">
          {/* Support Tab */}
          <button 
            id="nav-conversations-btn"
            onClick={() => setActiveTab("conversations")}
            className={`p-3 rounded-xl cursor-pointer transition-all ${
              activeTab === "conversations" 
                ? "text-indigo-400 bg-slate-800 shadow-inner" 
                : "hover:text-white hover:bg-slate-800"
            }`}
            title="AI Chat Sandbox"
          >
            <MessageSquare className="w-5 h-5" />
          </button>

          {/* Tickets Desk */}
          <button 
            id="nav-tickets-btn"
            onClick={() => setActiveTab("tickets")}
            className={`p-3 rounded-xl cursor-pointer transition-all ${
              activeTab === "tickets" 
                ? "text-indigo-400 bg-slate-800 shadow-inner" 
                : "hover:text-white hover:bg-slate-800"
            }`}
            title="Agent Ticket Desk"
          >
            <TicketIcon className="w-5 h-5" />
          </button>

          {/* FAQ / KB Editor */}
          <button 
            id="nav-knowledge-btn"
            onClick={() => setActiveTab("knowledge")}
            className={`p-3 rounded-xl cursor-pointer transition-all ${
              activeTab === "knowledge" 
                ? "text-indigo-400 bg-slate-800 shadow-inner" 
                : "hover:text-white hover:bg-slate-800"
            }`}
            title="Knowledge Vault & FAQs"
          >
            <BookOpen className="w-5 h-5" />
          </button>

          {/* Developer Models & Metrics Retrain */}
          <button 
            id="nav-analytics-btn"
            onClick={() => setActiveTab("analytics")}
            className={`p-3 rounded-xl cursor-pointer transition-all ${
              activeTab === "analytics" 
                ? "text-indigo-400 bg-slate-800 shadow-inner" 
                : "hover:text-white hover:bg-slate-800"
            }`}
            title="Model Metrics & Sandbox"
          >
            <BarChart3 className="w-5 h-5" />
          </button>

          {/* Dark Mode Toggle */}
          <button 
            id="sidebar-dark-toggle"
            onClick={() => setDarkMode(!darkMode)}
            className="p-3 mt-4 border-t border-slate-800/80 pt-6 rounded-xl cursor-pointer transition-all text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center"
            title={darkMode ? "Switch to Light Theme" : "Switch to Dark Theme"}
          >
            {darkMode ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-indigo-300" />
            )}
          </button>
        </nav>

        {/* Developer Credit Corner Trigger (Enthusiastic Made By Widget) */}
        <div className="relative mb-6">
          <button 
            id="developer-credit-trigger"
            onClick={() => setShowDeveloperModal(!showDeveloperModal)}
            className={`p-3 rounded-xl cursor-pointer transition-all relative group flex items-center justify-center ${
              showDeveloperModal 
                ? "text-rose-400 bg-slate-800 shadow-inner" 
                : "text-slate-400 hover:text-rose-400 hover:bg-slate-800"
            }`}
            title="Designed & Handcrafted with Heart"
          >
            <Heart className={`w-5 h-5 ${showDeveloperModal ? "fill-rose-400 text-rose-400" : "group-hover:scale-110 group-hover:fill-rose-500/20 transition-all duration-300"}`} />
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
          </button>

          {showDeveloperModal && (
            <div 
              id="developer-spotlight-modal" 
              className="absolute left-14 bottom-0 z-50 w-72 rounded-2xl border border-slate-700 bg-slate-900/95 backdrop-blur-md p-4 shadow-2xl text-slate-200 transition-all duration-300 transform origin-bottom-left"
            >
              <div className="flex items-center gap-2.5 pb-3 mb-3 border-b border-slate-800/80">
                <div className="p-2 bg-rose-500/10 rounded-xl">
                  <Award className="w-5 h-5 text-rose-400 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Engineering Spotlight</h4>
                  <div className="text-xs font-black text-rose-400 uppercase tracking-wide">Developer Profile</div>
                </div>
              </div>

              <div className="space-y-3.5 border-t border-transparent">
                <div className="p-3 bg-gradient-to-br from-rose-500/10 to-indigo-500/10 rounded-xl border border-rose-500/15">
                  <p className="text-[10px] text-rose-300 uppercase tracking-wider font-extrabold mb-1">Lead Developer</p>
                  <p className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-pink-400 to-indigo-400">
                    Jyoti Kumar
                  </p>
                  <p className="text-[10.5px] mt-1.5 text-slate-300 leading-relaxed font-semibold">
                    Highly enthusiastic computer scientist & systems architect behind this elite, modern support intelligence console. 
                  </p>
                </div>

                <div className="flex items-center gap-2 px-1 text-xs">
                  <Mail className="w-4 h-4 text-rose-400 shrink-0" />
                  <a 
                    href="mailto:jknewcar25@gmail.com" 
                    className="text-[11px] text-slate-300 hover:text-rose-300 transition-colors underline decoration-rose-500/20 break-all font-mono font-bold"
                  >
                    jknewcar25@gmail.com
                  </a>
                </div>

                <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/60 text-center flex items-center justify-between gap-2">
                  <div className="text-left">
                    <span className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-500">Love Received</span>
                    <span id="dev-praise-counter" className="text-xs font-black text-rose-400">{developerPraiseCount} Hearts</span>
                  </div>
                  <button
                    id="praise-dev-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      incrementPraise();
                    }}
                    className="p-1 px-3 text-[10px] rounded-lg bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-extrabold uppercase tracking-wider transition-all shadow-md shadow-rose-500/20 hover:shadow-rose-600/35 cursor-pointer flex items-center gap-1"
                  >
                    <Heart className="w-3 h-3 fill-white" /> Upvote
                  </button>
                </div>

                <div className="flex gap-2">
                  <span className="text-[9px] px-2 py-1 bg-slate-800 text-slate-400 font-bold uppercase rounded-md tracking-wider">
                    React 18
                  </span>
                  <span className="text-[9px] px-2 py-1 bg-slate-800 text-slate-400 font-bold uppercase rounded-md tracking-wider">
                    Gemini AI
                  </span>
                  <span className="text-[9px] px-2 py-1 bg-slate-800 text-slate-400 font-bold uppercase rounded-md tracking-wider">
                    Tailwind v4
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Identity / Role Selector */}
        <div className="relative mt-auto">
          <button 
            id="identity-selector-btn"
            onClick={() => setShowUserDropdown(!showUserDropdown)} 
            className="group flex flex-col items-center cursor-pointer"
          >
            <div className="h-10 w-10 rounded-full bg-slate-700 border-2 border-slate-600 overflow-hidden flex items-center justify-center text-slate-100 font-bold hover:border-indigo-500 transition-colors">
              {currentUserProfile ? currentUserProfile.name.charAt(0) : "U"}
            </div>
            <span className="text-[10px] mt-1 font-bold text-slate-500 uppercase tracking-tighter group-hover:text-slate-300">
              {currentUserProfile ? currentUserProfile.role : "Guest"}
            </span>
          </button>

          {showUserDropdown && (
            <div className="absolute left-12 bottom-0 z-50 w-64 rounded-xl border border-slate-700 bg-slate-900 p-3 shadow-2xl text-slate-200">
              <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold mb-2 px-2">Switch Identity (Recruiter Sandbox)</p>
              <div className="space-y-1">
                {availableUsers.map(usr => (
                  <button
                    key={usr.id}
                    onClick={() => selectUserProfile(usr)}
                    className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex justify-between items-center hover:bg-slate-800 transition-colors ${
                      currentUserProfile?.id === usr.id ? "bg-slate-800 text-indigo-400 font-semibold" : ""
                    }`}
                  >
                    <div>
                      <div className="font-semibold">{usr.name}</div>
                      <div className="text-[10px] text-slate-500">{usr.email}</div>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 bg-slate-700 rounded text-slate-300 uppercase font-sans tracking-tight">
                      {usr.role}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ----------------------------------------------------------------------- */}
      {/* SUB-SIDEBAR: TABS LISTS (CONVERSATIONS / TICKETS / FAQS INDEXES) */}
      {/* ----------------------------------------------------------------------- */}
      <aside className="w-80 flex flex-col border-r border-slate-200 bg-white">
        
        {/* Render Conversations threads Sub-sidebar */}
        {activeTab === "conversations" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-extrabold text-slate-950">Chat Simulations</h2>
                <button
                  id="new-chat-simulation-btn"
                  onClick={() => setShowNewChatDropdown(!showNewChatDropdown)}
                  className="p-1 px-2.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-tight transition-all cursor-pointer border border-transparent hover:border-indigo-200"
                  title="Start New Chat Simulation"
                >
                  <Plus className="w-3.5 h-3.5" /> Simulation
                </button>
              </div>
              <p className="text-xs text-slate-500 leading-tight">
                Simulate consumer inputs to trigger immediate NLP recognition & answers.
              </p>

              {showNewChatDropdown && (
                <div 
                  id="new-chat-dropdown-panel"
                  className="mt-4 p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-inner scroll-py-1"
                >
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-extrabold mb-2.5">
                    Select Customer Profile:
                  </p>
                  <div className="space-y-1.5">
                    {[
                      { id: "u1", name: "Anish Sharma", desc: "Pro Subscriber" },
                      { id: "u2", name: "Deepika Patel", desc: "Free Account" },
                      { id: "u3", name: "Vikram Sen", desc: "Enterprise Client" }
                    ].map(cust => (
                      <button
                        key={cust.id}
                        id={`btn-simulate-${cust.id}`}
                        onClick={() => handleStartNewChatSimulation(cust.id)}
                        className="w-full text-left p-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-indigo-50/50 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-100 dark:hover:border-indigo-900 cursor-pointer transition-all flex items-center justify-between group block mb-1"
                      >
                        <div>
                          <div className="text-xs font-bold">{cust.name}</div>
                          <div className="text-[9px] text-slate-400 font-medium">{cust.desc}</div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {sessions.map(s => {
                const lastMsg = s.messages[s.messages.length - 1];
                const isActive = s.id === activeSessionId;
                return (
                  <div
                    key={s.id}
                    onClick={() => {
                      setActiveSessionId(s.id);
                      if (lastMsg) {
                        setActiveIntelligence({
                          sentiment: lastMsg.sentiment || "Neutral",
                          confidence: lastMsg.confidence || 0.85,
                          intent: lastMsg.detectedIntent || "General Inquiry",
                          explanation: "Simulation logs extracted directly from current message stream analytics."
                        });
                      }
                    }}
                    className={`p-4 cursor-pointer transition-all ${
                      isActive 
                        ? "bg-indigo-50/70 border-l-4 border-indigo-600" 
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-sm text-slate-800">{s.customerName}</span>
                      <span className="text-[10px] text-slate-400 font-semibold">{s.language}</span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {lastMsg ? lastMsg.text : "No messages yet"}
                    </p>
                    <div className="mt-2.5 flex items-center gap-1.5">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-tight ${
                        s.status === "ESCALATED" 
                          ? "bg-rose-50 text-rose-600 border border-rose-100" 
                          : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                      }`}>
                        {s.status}
                      </span>
                      {s.ticketId && (
                        <span className="text-[9px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-bold">
                          {s.ticketId}
                        </span>
                      )}
                      <span className="ml-auto text-[9px] text-slate-400 font-medium font-mono">
                        Score: {s.sentimentScore}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Render Tickets Sub-sidebar */}
        {activeTab === "tickets" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-base font-extrabold text-slate-950">Support Logs</h2>
                <span className="px-2 py-0.5 bg-orange-50 text-orange-700 text-[10px] font-bold rounded-full uppercase tracking-wider">
                  {filteredTickets.length} Tickets
                </span>
              </div>
              
              {/* Priority Filter */}
              <div className="space-y-2 mt-4 text-xs font-semibold">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Filter Priority</span>
                  <div className="flex flex-wrap gap-1.5">
                    {["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"].map(p => (
                      <button
                        key={p}
                        onClick={() => setPriorityFilter(p)}
                        className={`px-2 py-1 rounded text-[10px] uppercase font-bold tracking-tight transition-all ${
                          priorityFilter === p 
                            ? "bg-slate-950 text-white" 
                            : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Filter Status</span>
                  <div className="flex flex-wrap gap-1.5">
                    {["ALL", "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map(s => (
                      <button
                        key={s}
                        onClick={() => setStatusFilter(s)}
                        className={`px-2 py-1 rounded text-[10px] uppercase font-bold tracking-tight transition-all ${
                          statusFilter === s 
                            ? "bg-slate-950 text-white" 
                            : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {filteredTickets.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No matching tickets under this filter.
                </div>
              ) : (
                filteredTickets.map(t => {
                  const isSelected = t.id === selectedTicketId;
                  const priorityColors: { [key: string]: string } = {
                    CRITICAL: "bg-rose-100 text-rose-800 border-rose-200",
                    HIGH: "bg-amber-100 text-amber-800 border-amber-200",
                    MEDIUM: "bg-blue-100 text-blue-800 border-blue-200",
                    LOW: "bg-slate-100 text-slate-600 border-slate-200"
                  };
                    return (
                      <div
                        key={t.id}
                        onClick={() => setSelectedTicketId(t.id)}
                        className={`p-4 cursor-pointer transition-all ${
                          isSelected ? "bg-indigo-50/70 border-l-4 border-indigo-600" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-bold text-xs text-slate-400">{t.id}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded border border-transparent font-bold uppercase ${priorityColors[t.priority]}`}>
                            {t.priority}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-slate-800 line-clamp-1 mb-1">{t.title}</h4>
                        <p className="text-xs text-slate-500 line-clamp-2 mb-2">{t.description}</p>
                        <div className="flex justify-between items-center text-[10px] text-slate-400">
                          <span className="font-semibold text-slate-600">{t.customerName}</span>
                          <span>{t.status}</span>
                        </div>
                      </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* FAQs & Knowledge Articles Subbar */}
        {activeTab === "knowledge" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-150">
              <h2 className="text-base font-extrabold text-slate-950 mb-2">Knowledge Base</h2>
              <p className="text-xs text-slate-500 mb-3">Retrain FAQ structures and trigger automated vector search.</p>
              
              {/* Dynamic Semantic Vector Search Tool */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Vector search queries..."
                  value={faqQuery}
                  onChange={(e) => setFaqQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && executeFaqSearch()}
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50"
                />
                <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-400" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {faqSearchResults.length > 0 ? (
                <div>
                  <h3 className="text-xs font-bold text-indigo-600 uppercase mb-2">Simulated Vector Matches</h3>
                  <div className="space-y-2">
                    {faqSearchResults.map(res => (
                      <div key={res.faq.id} className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg">
                        <div className="flex justify-between text-[9px] font-bold text-indigo-500 mb-1">
                          <span>{res.faq.category}</span>
                          <span>{(res.similarityScore * 100).toFixed(0)}% MATCH</span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900">{res.faq.question}</h4>
                        <p className="text-[11.5px] text-slate-600 mt-1 leading-relaxed">{res.faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xs font-bold text-slate-400 uppercase">Interactive FAQ Bank ({faqList.length})</h3>
                  </div>
                  <div className="space-y-1.5">
                    {faqList.map(faq => (
                      <div key={faq.id} className="p-3 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors border border-slate-150">
                        <span className="text-[9px] px-1.5 py-0.5 bg-slate-200 rounded text-slate-600 font-bold uppercase tracking-tight inline-block mb-1">
                          {faq.category}
                        </span>
                        <h4 className="text-xs font-bold text-slate-800 leading-snug">{faq.question}</h4>
                        <p className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* NLP & Database Schema Subbar */}
        {activeTab === "analytics" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-5 border-b border-indigo-100 bg-indigo-950/20">
              <h2 className="text-base font-extrabold text-slate-950 mb-1.5">NLP Engineering</h2>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">Evaluate math probability distribution algorithms.</p>
              
              <button
                onClick={triggerRetrainingEngine}
                disabled={isRetraining}
                className="mt-3.5 w-full bg-slate-900 text-white font-bold text-xs py-2 px-3 rounded-lg shadow-sm hover:bg-slate-850 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRetraining ? "animate-spin" : ""}`} />
                {isRetraining ? "Retraining Models..." : "Retrain NLP Engine"}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div>
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">Offline Scikit Models</h3>
                <div className="space-y-2">
                  {(nlpModels.length > 0 ? nlpModels : [
                    { name: "Naive Bayes (Active)", accuracy: 0.91, precision: 0.92, recall: 0.90, f1: 0.91, trainingTimeMs: 4 },
                    { name: "Support Vector Machine (SVM)", accuracy: 0.88, precision: 0.89, recall: 0.87, f1: 0.88, trainingTimeMs: 12 },
                    { name: "Random Forest Classifier", accuracy: 0.86, precision: 0.87, recall: 0.85, f1: 0.86, trainingTimeMs: 28 },
                    { name: "Logistic Regression", accuracy: 0.89, precision: 0.90, recall: 0.88, f1: 0.89, trainingTimeMs: 8 }
                  ]).map((m, idx) => (
                    <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-extrabold text-slate-900">{m.name}</span>
                        <span className="text-[9px] px-1.5 py-0.5 bg-slate-100 font-mono font-bold rounded text-slate-500">
                          {m.trainingTimeMs}ms
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1 text-center font-mono text-[10px]">
                        <div className="bg-slate-50 p-1 rounded">
                          <div className="text-slate-400 leading-none mb-0.5">ACC</div>
                          <div className="font-bold text-slate-800">{m.accuracy}</div>
                        </div>
                        <div className="bg-slate-50 p-1 rounded">
                          <div className="text-slate-400 leading-none mb-0.5">PRE</div>
                          <div className="font-bold text-slate-800">{m.precision}</div>
                        </div>
                        <div className="bg-slate-50 p-1 rounded">
                          <div className="text-slate-400 leading-none mb-0.5">REC</div>
                          <div className="font-bold text-slate-800">{m.recall}</div>
                        </div>
                        <div className="bg-slate-50 p-1 rounded">
                          <div className="text-[10px] text-indigo-500 font-bold leading-none mb-0.5">F1</div>
                          <div className="font-bold text-indigo-600">{m.f1}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* ----------------------------------------------------------------------- */}
      {/* MAIN WORKSPACE AREA */}
      {/* ----------------------------------------------------------------------- */}
      <main className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
        
        {/* Render Conversation tab view */}
        {activeTab === "conversations" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* Conversations Header */}
            <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-sm shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-slate-200 flex items-center justify-center font-extrabold text-slate-700 text-sm border-2 border-slate-100">
                  {activeSession?.customerName.charAt(0)}
                </div>
                <div>
                  <h1 className="text-sm font-bold text-slate-900">{activeSession?.customerName}</h1>
                  <p className="text-[11px] text-green-500 font-semibold flex items-center gap-1">
                    <span className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse inline-block"></span>
                    Simulating live customer query
                  </p>
                </div>
              </div>

              {/* Language selection */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-xs border border-slate-200 px-3 py-1.5 rounded-lg bg-slate-50">
                  <Languages className="w-3.5 h-3.5 text-slate-400" />
                  <select 
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="font-semibold text-slate-700 focus:outline-none bg-transparent"
                  >
                    {LANGUAGES.map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>

                {activeSession?.ticketId && (
                  <button 
                    onClick={() => {
                      setSelectedTicketId(activeSession.ticketId!);
                      setActiveTab("tickets");
                    }}
                    className="flex items-center gap-1.5 border border-slate-200 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    View Assigned Ticket
                  </button>
                )}
              </div>
            </header>

            {/* Interaction Messaging Area */}
            <div className="flex-grow overflow-y-auto p-6 space-y-6">
              
              <div className="flex justify-center">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold bg-slate-100 px-3.5 py-1 rounded-full border border-slate-150">
                  Real-time Simulation Script
                </span>
              </div>

              {activeSession?.messages.map(msg => {
                const isUser = msg.sender === "USER";
                const isAgent = msg.sender === "AGENT";

                return (
                  <div key={msg.id} className={`flex items-start gap-3 ${isUser ? "" : "flex-row-reverse"}`}>
                    
                    {/* User / Bot Avatar */}
                    {isUser ? (
                      <div className="h-8 w-8 rounded-full bg-slate-200 outline-2 outline-slate-50 flex items-center justify-center font-bold text-xs text-slate-600">
                        {activeSession.customerName.charAt(0)}
                      </div>
                    ) : (
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-extrabold ${isAgent ? "bg-amber-500" : "bg-indigo-600"}`}>
                        {isAgent ? "AG" : "AI"}
                      </div>
                    )}

                    {/* Chat Bubble card */}
                    <div className={`max-w-[70%] p-4 rounded-2xl shadow-sm ${
                      isUser 
                        ? "bg-white border border-slate-200 rounded-tl-none" 
                        : isAgent 
                          ? "bg-amber-500 text-white rounded-tr-none"
                          : "bg-indigo-600 text-white rounded-tr-none shadow-indigo-600/10 shadow-lg"
                    }`}>
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                      
                      {/* Meta context info */}
                      <span className={`block mt-2 text-[10px] ${isUser ? "text-slate-400" : isAgent ? "text-amber-100 text-right" : "text-indigo-200 text-right"}`}>
                        {msg.timestamp} • {isUser ? "Customer" : isAgent ? "Priya (Agent)" : "ConversaAI AutoResponse"}
                      </span>

                      {/* Display inline NLP metrics inside bubbles for recruiter view */}
                      {isUser && (msg.detectedIntent || msg.sentiment) && (
                        <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5 text-[9px] font-bold text-slate-500">
                          <span className="bg-slate-100 px-1.5 py-0.5 rounded text-indigo-600 uppercase tracking-tight">
                            INTENT: {msg.detectedIntent} ({(msg.confidence! * 100).toFixed(0)}%)
                          </span>
                          <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 uppercase tracking-tight">
                            SENTIMENT: {msg.sentiment}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Speech Trigger Audio button for premium feel */}
                    {!isUser && (
                      <button 
                        onClick={() => speakMessagePhrase(msg.text)} 
                        className={`p-1.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer ${speechActive ? "text-indigo-600 animate-bounce" : ""}`}
                        title="Text To Speech"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}

              {/* Bot typing loader simulation */}
              {isTypingFeedback && (
                <div className="flex items-start gap-3 flex-row-reverse">
                  <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                    AI
                  </div>
                  <div className="max-w-[75%] bg-indigo-50 border border-indigo-100 p-4 rounded-2xl rounded-tr-none text-slate-600 shadow-sm">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                      <span className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                      <span className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                      <span className="text-slate-400 text-[11px] font-mono ml-2 italic">Refining answer...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatBottomRef} />
            </div>

            {/* Simulated preset quick queries selectors */}
            <div className="px-6 py-2 border-t border-slate-150 bg-slate-50 flex items-center gap-2 overflow-x-auto shrink-0">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase shrink-0">Preset Inputs:</span>
              {suggestedQueries.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendChatMessage(q.text)}
                  className="px-3 py-1.5 bg-white border border-slate-250 text-slate-600 hover:text-indigo-600 hover:border-indigo-400 rounded-full text-xs font-semibold whitespace-nowrap shadow-sm hover:shadow active:scale-95 transition-all text-left"
                >
                  {q.label}
                </button>
              ))}
            </div>

            {/* Live sandbox message input bar */}
            <div className="p-4 bg-white border-t border-slate-200 shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex-1 flex items-center bg-slate-50 border border-slate-200 rounded-xl px-4 h-12">
                  <input
                    type="text"
                    placeholder="Type a simulation question for ConversaAI..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendChatMessage()}
                    className="w-full bg-transparent text-sm focus:outline-none text-slate-900"
                  />
                  <div className="flex gap-2 text-slate-400">
                    <Smile className="w-5 h-5 cursor-pointer hover:text-slate-600" />
                  </div>
                </div>
                <button 
                  onClick={() => handleSendChatMessage()}
                  className="h-12 w-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 active:scale-95 transition-all cursor-pointer"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Live Ticket details panel layout (Agent console) */}
        {activeTab === "tickets" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {activeTicket ? (
              <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
                {/* Panel Header */}
                <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-sm shrink-0">
                  <div className="flex items-center gap-2.5">
                    <span className="font-extrabold text-sm tracking-widest text-slate-900 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded">
                      {activeTicket.id}
                    </span>
                    <div>
                      <h1 className="text-sm font-bold text-slate-900">{activeTicket.title}</h1>
                      <p className="text-[11px] text-slate-400 font-medium">Filed by {activeTicket.customerName} • {activeTicket.customerEmail}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* SLA Priority updates */}
                    <select
                      value={activeTicket.priority}
                      onChange={(e) => handleTicketPriorityChange(e.target.value as TicketPriority)}
                      className="text-xs font-bold bg-slate-100 border border-slate-200 text-slate-700 px-2.5 py-1.5 rounded-lg focus:outline-none"
                    >
                      <option value="CRITICAL">Critical</option>
                      <option value="HIGH">High</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="LOW">Low</option>
                    </select>

                    {/* SLA Status updates */}
                    <select
                      value={activeTicket.status}
                      onChange={(e) => handleTicketStatusChange(e.target.value as TicketStatus)}
                      className="text-xs font-bold bg-slate-900 text-white px-2.5 py-1.5 rounded-lg focus:outline-none"
                    >
                      <option value="OPEN">Open</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="RESOLVED">Resolved</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                  </div>
                </header>

                {/* Ticket Metadata Workspace layout */}
                <div className="flex-grow overflow-y-auto p-6 space-y-6">
                  
                  {/* Customer original complaint logs */}
                  <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-3 text-xs text-slate-500">
                      <span className="font-mono uppercase">Original Case Description</span>
                      <span>Filed {new Date(activeTicket.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed font-normal whitespace-pre-wrap">
                      {activeTicket.description}
                    </p>
                  </div>

                  {/* PREMIUM EXPERATIONAL PLACEMENT AI SUITE CARDS */}
                  <div className="grid grid-cols-3 gap-4">
                    
                    {/* Summarize Conversation Tool */}
                    <div className="bg-gradient-to-br from-indigo-500/5 to-indigo-600/5 border border-indigo-100/70 p-5 rounded-2xl flex flex-col hover:border-indigo-250 transition-colors">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-indigo-500 fill-indigo-500" />
                          AI Summarized
                        </span>
                        <button
                          onClick={() => runAISummarization(activeTicket.id)}
                          disabled={summarizeLoading === activeTicket.id}
                          className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer"
                        >
                          {summarizeLoading === activeTicket.id ? "Analyzing..." : "Regenerate"}
                        </button>
                      </div>
                      
                      {activeTicket.aiSummary ? (
                        <p className="text-xs text-slate-700 leading-relaxed font-medium">
                          {activeTicket.aiSummary}
                        </p>
                      ) : (
                        <div className="flex-grow flex flex-col justify-center items-center py-6 text-center text-slate-400">
                          <p className="text-[11px] mb-3">Long thread? Synthesise instantly.</p>
                          <button
                            onClick={() => runAISummarization(activeTicket.id)}
                            className="bg-indigo-600 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-lg hover:bg-indigo-700 active:scale-95 transition-all"
                          >
                            Generate AI Summary
                          </button>
                        </div>
                      )}
                    </div>

                    {/* AI Root Cause SRE Investigator */}
                    <div className="bg-gradient-to-br from-amber-500/5 to-amber-600/5 border border-amber-100/75 p-5 rounded-2xl flex flex-col hover:border-amber-250 transition-colors">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-[10px] font-extrabold text-amber-600 uppercase tracking-widest flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3 text-amber-500" />
                          Root Cause Analysis
                        </span>
                        <button
                          onClick={() => runAIRootCauseAnalysis(activeTicket.id)}
                          disabled={rootCauseLoading === activeTicket.id}
                          className="text-[10px] font-bold text-amber-600 hover:underline cursor-pointer"
                        >
                          {rootCauseLoading === activeTicket.id ? "Analyzing SRE..." : "Diagnose"}
                        </button>
                      </div>
                      
                      {activeTicket.rootCause ? (
                        <p className="text-xs text-slate-705 leading-relaxed font-medium bg-amber-50 border border-amber-100 p-2.5 rounded-lg text-amber-800">
                          {activeTicket.rootCause}
                        </p>
                      ) : (
                        <div className="flex-grow flex flex-col justify-center items-center py-6 text-center text-slate-400">
                          <p className="text-[11px] mb-3">Identify tech glitches in checkout or rate-limits.</p>
                          <button
                            onClick={() => runAIRootCauseAnalysis(activeTicket.id)}
                            className="bg-amber-600 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-lg hover:bg-amber-705 active:scale-95 transition-all"
                          >
                            Diagnose Root Causes
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Proactive Churn Predictor */}
                    <div className="bg-gradient-to-br from-rose-500/5 to-rose-600/5 border border-rose-100 p-5 rounded-2xl flex flex-col hover:border-rose-250 transition-colors">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-[10px] font-extrabold text-rose-600 uppercase tracking-widest flex items-center gap-1">
                          <TrendingUp className="w-3 h-3 text-rose-500" />
                          Churn Risk Predictor
                        </span>
                        <button
                          onClick={() => runAIChurnPrediction(activeTicket.id)}
                          disabled={churnLoading === activeTicket.id}
                          className="text-[10px] font-bold text-rose-600 hover:underline cursor-pointer"
                        >
                          {churnLoading === activeTicket.id ? "Analyzing..." : "Evaluate"}
                        </button>
                      </div>
                      
                      {activeTicket.churnPrediction !== undefined ? (
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[11px] text-slate-500 font-bold">Churn Likelihood:</span>
                            <span className={`text-base font-extrabold ${activeTicket.churnPrediction > 50 ? "text-rose-600" : "text-emerald-600"}`}>
                              {activeTicket.churnPrediction}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${activeTicket.churnPrediction > 50 ? "bg-rose-500" : "bg-emerald-500"}`}
                              style={{ width: `${activeTicket.churnPrediction}%` }}
                            ></div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-grow flex flex-col justify-center items-center py-6 text-center text-slate-400">
                          <p className="text-[11px] mb-3">Evaluate probability of client canceling subscriptions.</p>
                          <button
                            onClick={() => runAIChurnPrediction(activeTicket.id)}
                            className="bg-rose-600 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-lg hover:bg-rose-700 active:scale-95 transition-all"
                          >
                            Calculate Churn Risk
                          </button>
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Reply actions panel (Agent workspace) */}
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center text-xs text-slate-700">
                      <span className="font-extrabold flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4 text-indigo-500" />
                        Reply as Teammate Priyan/Rohan
                      </span>
                      {!activeTicket.assignedAgentId ? (
                        <button
                          onClick={handleClaimTicket}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-3 py-1 rounded shadow-sm hover:shadow active:scale-95 transition-all"
                        >
                          Claim Active Ticket
                        </button>
                      ) : (
                        <span className="text-[11px] text-indigo-600 font-bold">
                          Assigned to: {activeTicket.assignedAgentName}
                        </span>
                      )}
                    </div>
                    
                    <div className="p-4 space-y-4">
                      <textarea
                        rows={5}
                        placeholder="Draft response steps or answers. This immediately appends to simulation transcripts..."
                        value={ticketReplyText}
                        onChange={(e) => setTicketReplyText(e.target.value)}
                        className="w-full p-3.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs bg-slate-50 font-sans"
                      />
                      <div className="flex justify-between items-center">
                        <p className="text-[10px] text-slate-400 font-medium">Auto-triggers webhook alerts and SMS dispatches instantly.</p>
                        <button
                          onClick={handleSendTicketReply}
                          disabled={!ticketReplyText.trim()}
                          className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold text-xs py-2 px-6 rounded-lg transition-all shadow-sm active:scale-95"
                        >
                          Send Official Reply
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            ) : (
              <div className="flex-grow flex items-center justify-center text-slate-400">
                Please pick a support log row to examine metadata.
              </div>
            )}
          </div>
        )}

        {/* FAQs & Articles Admin dashboard */}
        {activeTab === "knowledge" && (
          <div className="flex-1 flex flex-col overflow-hidden bg-slate-50 p-6 space-y-6">
            <header className="flex justify-between items-start border-b border-slate-200 pb-5 shrink-0">
              <div>
                <h1 className="text-xl font-bold font-sans text-slate-900">Knowledge vault workspace</h1>
                <p className="text-xs text-slate-500 font-medium mt-1">Design and test FAQ collections and auto-similarity vectors.</p>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto space-y-6">
              
              <div className="grid grid-cols-2 gap-6">
                
                {/* FAQ Creation Form */}
                <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
                  <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Add new vectors FAQ</h2>
                  
                  <div className="space-y-4 text-xs font-semibold">
                    <div>
                      <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Category Match</label>
                      <select 
                        value={newFaqCategory}
                        onChange={(e) => setNewFaqCategory(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-sans"
                      >
                        <option value="Order Status">Order Status</option>
                        <option value="Refund Request">Refund Request</option>
                        <option value="Cancellation">Cancellation</option>
                        <option value="Technical Issue">Technical Issue</option>
                        <option value="Billing Query">Billing Query</option>
                        <option value="Account Problem">Account Problem</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">User Query template</label>
                      <input 
                        type="text" 
                        placeholder="e.g. How do I request a cancellation?"
                        value={newFaqQuestion}
                        onChange={(e) => setNewFaqQuestion(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Documented answer</label>
                      <textarea
                        rows={3}
                        placeholder="e.g. Head to Account Subscriptions settings and click unsubscribe."
                        value={newFaqAnswer}
                        onChange={(e) => setNewFaqAnswer(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Search Keywords (Comma separated)</label>
                      <input 
                        type="text" 
                        placeholder="cancel, membership, stop, billing, unsubscribe"
                        value={newFaqKeywords}
                        onChange={(e) => setNewFaqKeywords(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>

                    <button
                      onClick={handleAddNewFAQ}
                      className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/10 hover:bg-indigo-700 active:scale-95 transition-all text-center cursor-pointer"
                    >
                      Publish FAQ Vector Node
                    </button>
                  </div>
                </div>

                {/* KB Manual Article additions */}
                <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
                  <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Upload corporate SLA Articles</h2>
                  
                  <div className="space-y-4 text-xs font-semibold">
                    <div>
                      <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Category Category</label>
                      <select 
                        value={newKbCategory}
                        onChange={(e) => setNewKbCategory(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                      >
                        <option value="Policies">Corporate Policies</option>
                        <option value="Operations">Operations Manual</option>
                        <option value="Finance">Finance compliance</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Article Title</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Standard 15-minute Enterprise Upgrades SLAs"
                        value={newKbTitle}
                        onChange={(e) => setNewKbTitle(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Full PDF / manual details</label>
                      <textarea
                        rows={4}
                        placeholder="Type internal policies text logs here..."
                        value={newKbContent}
                        onChange={(e) => setNewKbContent(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Source Reference file</label>
                      <input 
                        type="text" 
                        placeholder="e.g. internal_SLA_doc_v5.pdf"
                        value={newKbSource}
                        onChange={(e) => setNewKbSource(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>

                    <button
                      onClick={handleAddKbArticle}
                      className="w-full py-2.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 active:scale-95 transition-all text-center cursor-pointer"
                    >
                      Publish Corporate Article
                    </button>
                  </div>
                </div>

              </div>

              {/* Display existing manual vaults articles list */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Saved Operations handbook index ({kbList.length})</h2>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  {kbList.map(a => (
                    <div key={a.id} className="p-4 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[9px] px-1.5 py-0.5 bg-amber-50 text-amber-700 font-bold uppercase rounded">
                          {a.category}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono font-bold uppercase">{a.source}</span>
                      </div>
                      <h4 className="font-extrabold text-slate-900 mb-1 leading-snug">{a.title}</h4>
                      <p className="text-[11px] text-slate-600 line-clamp-3 leading-relaxed">{a.content}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* NLP Evaluators & Analytics Interactive playground */}
        {activeTab === "analytics" && (
          <div className="flex-1 flex flex-col overflow-hidden bg-slate-50 p-6 space-y-6">
            <header className="flex justify-between items-start border-b border-slate-200 pb-5 shrink-0">
              <div>
                <h1 className="text-xl font-bold font-sans text-slate-900">SaaS Metrics & NLP Playground</h1>
                <p className="text-xs text-slate-500 font-medium mt-1">Live probability models and performance benchmarks compared dynamically.</p>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto space-y-6">
              
              {/* Dynamic Analytics Split Widgets */}
              {systemAnalytics && (
                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Resolution Speed</div>
                    <div className="text-2xl font-black text-slate-900 mt-2">{systemAnalytics.averageResponseTimeSec} Sec</div>
                    <p className="text-[10px] mt-1 text-slate-400">95% reduction against traditional agent panels.</p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Average CSAT</div>
                    <div className="text-2xl font-black text-slate-900 mt-2">{systemAnalytics.customerSat}/5.0</div>
                    <p className="text-[10px] mt-1 text-emerald-500 font-bold">★ Highest customer sentiment bracket.</p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">SLA Resolution Rate</div>
                    <div className="text-2xl font-black text-indigo-600 mt-2">{systemAnalytics.resolutionRate}%</div>
                    <p className="text-[10px] mt-1 text-slate-400">Target metrics set at 90% SLA.</p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Auto Escalation Rate</div>
                    <div className="text-2xl font-black text-orange-600 mt-2">{systemAnalytics.escalationRate}%</div>
                    <p className="text-[10px] mt-1 text-slate-400">Triggered automatically by frustration sentiment.</p>
                  </div>
                </div>
              )}

              {/* Interactive Classifier Playground */}
              <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Interactive Intent classifier sandbox</h2>
                
                <div className="flex gap-4">
                  <div className="flex-1 space-y-4">
                    <p className="text-xs text-slate-500">
                      Submit arbitrary user statements below to check active Naive Bayes probability matching scores locally.
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={sandboxText}
                        onChange={(e) => setSandboxText(e.target.value)}
                        placeholder="Type standard test sentence..."
                        className="flex-grow p-3 bg-slate-50 border border-slate-250 text-xs rounded-xl focus:outline-none"
                      />
                      <button
                        onClick={runSandboxEvaluation}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-3 rounded-xl shadowactive:scale-95 transition-all text-center cursor-pointer"
                      >
                        Evaluate Query
                      </button>
                    </div>
                  </div>

                  {sandboxResult && (
                    <div className="w-96 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2.5">
                      <div className="flex justify-between font-bold">
                        <span>Classified Intent:</span>
                        <span className="text-indigo-600 uppercase font-extrabold">{sandboxResult.intent}</span>
                      </div>
                      <div className="flex justify-between font-bold">
                        <span>Confidence probability:</span>
                        <span className="text-slate-800 font-mono">{(sandboxResult.confidence * 100).toFixed(0)}%</span>
                      </div>
                      <div className="flex justify-between font-bold">
                        <span>Confidence priority:</span>
                        <span className="text-rose-600 uppercase">{sandboxResult.priority}</span>
                      </div>
                      <div className="flex justify-between font-bold">
                        <span>Identified Sentiment:</span>
                        <span className="text-slate-700">{sandboxResult.sentiment} ({sandboxResult.sentimentScore})</span>
                      </div>
                      <p className="text-[11px] text-slate-550 border-t border-slate-200 pt-2 leading-relaxed">
                        {sandboxResult.description}
                      </p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* ----------------------------------------------------------------------- */}
      {/* RIGHT SIDEBAR: INTELLIGENCE HUB & AI REALTIME CONTEXT */}
      {/* ----------------------------------------------------------------------- */}
      <aside className="w-80 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f19] flex flex-col shrink-0 overflow-y-auto select-none">
        <div className="p-5 space-y-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Intelligence Hub</h3>

          {/* Sentiment Analysis Gauge */}
          <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-4 border border-slate-150 dark:border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[11.5px] font-bold text-slate-500 uppercase">Sentiment Meter</span>
              <span className={`text-xs font-bold uppercase ${
                activeIntelligence.sentiment === CustomerSentiment.FRUSTRATED 
                  ? "text-rose-600" 
                  : activeIntelligence.sentiment === CustomerSentiment.NEGATIVE 
                    ? "text-rose-500" 
                    : activeIntelligence.sentiment === CustomerSentiment.POSITIVE 
                      ? "text-emerald-600" 
                      : "text-slate-500"
              }`}>
                {activeIntelligence.sentiment}
              </span>
            </div>

            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden mb-2">
              <div 
                className={`h-full rounded-full transition-all duration-300 ${
                  activeIntelligence.sentiment === CustomerSentiment.FRUSTRATED 
                    ? "bg-rose-600 w-[95%]" 
                    : activeIntelligence.sentiment === CustomerSentiment.NEGATIVE 
                      ? "bg-rose-500 w-[75%]" 
                      : activeIntelligence.sentiment === CustomerSentiment.POSITIVE 
                        ? "bg-emerald-500 w-[85%]" 
                        : "bg-slate-400 w-[50%]"
                }`}
              ></div>
            </div>

            <p className="text-[10.5px] text-slate-500 leading-normal">
              Continuous analyzer tracks lexical indicators to determine customer mood levels dynamically.
            </p>
          </div>

          {/* NLP Intent Recognition confidence levels */}
          <div>
            <span className="text-[11.5px] font-bold text-slate-500 uppercase block mb-3">Live Intent Classifier</span>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between p-2.5 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900 rounded-lg">
                <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400">{activeIntelligence.intent}</span>
                <span className="text-[10px] font-extrabold text-indigo-500">{(activeIntelligence.confidence * 100).toFixed(0)}%</span>
              </div>
              <p className="text-[10px] mt-1.5 text-slate-500 dark:text-slate-400 leading-normal italic pl-1">
                "{activeIntelligence.explanation}"
              </p>
            </div>
          </div>

          {/* Quick SLA Recommendations Actions */}
          <div>
            <span className="text-[11.5px] font-bold text-slate-500 uppercase block mb-3">AI Quick Suggestions</span>
            <div className="space-y-2">
              <button 
                onClick={() => triggerQuickInsightAction("qr")}
                className="w-full text-left p-3 border border-indigo-100 dark:border-indigo-900 rounded-xl text-xs font-semibold bg-indigo-50/50 hover:bg-indigo-100/30 text-indigo-700 hover:text-indigo-805 dark:text-indigo-300 transition-colors cursor-pointer"
              >
                Generate Pre-paid Return label
              </button>
              <button 
                onClick={() => triggerQuickInsightAction("refund")}
                className="w-full text-left p-3 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer"
              >
                Draft 100% Refund SLA Proposal
              </button>
              <button 
                onClick={() => triggerQuickInsightAction("logistics")}
                className="w-full text-left p-3 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer"
              >
                Escalate transit delay to logistics hub
              </button>
            </div>
          </div>

          {/* SLA Active Alert widget */}
          <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900 rounded-2xl">
            <div className="flex items-center gap-2 mb-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 uppercase">SLA Escalation Alerts</span>
            </div>
            <p className="text-[11px] text-amber-705 dark:text-amber-400 leading-relaxed font-semibold">
              Automatic escalation tracks frustration score thresholds, instantly creating high-priority agent tickets when customer sentiment score drops below 0.3.
            </p>
          </div>

        </div>
      </aside>

    </div>
  );
}
