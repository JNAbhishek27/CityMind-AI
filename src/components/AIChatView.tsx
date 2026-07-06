import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Sparkles,
  Bot,
  User,
  Volume2,
  VolumeX,
  Loader2,
  Trash2,
  HelpCircle,
  Clock,
  ArrowRight,
  Bookmark,
} from "lucide-react";
import { ChatMessage } from "../types";

interface AIChatViewProps {
  onAddAuditLog: (action: string, module: string, severity: "info" | "warning" | "critical", details: string) => void;
  hasGeminiKey: boolean;
}

export default function AIChatView({ onAddAuditLog, hasGeminiKey }: AIChatViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "initial",
      role: "model",
      content: "Hello! I am **CityMind AI**, your Decision Intelligence Expert. I've aggregated telemetry across Metropolis smart sensors. I can answer inquiries, explain anomalies, audit policies, simulate budgets, or suggest tactical action plans. How can I assist you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const sampleQueries = [
    { title: "Traffic Congestion yesterday", prompt: "What caused the heavy traffic congestion on Route 9 yesterday, and how can we mitigate it today?" },
    { title: "Waste generation hotspots", prompt: "Which municipal zones are producing the most waste volume today and which bins need immediate dispatch?" },
    { title: "Electricity demand next week", prompt: "Predict electricity demand for next week across Industrial and Residential sectors." },
    { title: "Formulate policy draft", prompt: "Draft a policy recommendations outline to increase commercial renewable energy adoption to 50% by 2030." },
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    const userText = textToSend;
    setInput("");

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      if (!hasGeminiKey) {
        // Mock Response if Gemini Key is missing to provide a soft landing
        setTimeout(() => {
          const modelResponse: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: "model",
            content: `**[Simulated Response - GEMINI_API_KEY Not Found]**\n\nI received your query: *"${userText}"*.\n\nTo provide real-time, high-fidelity reasoning using **Gemini 3.5 Flash**, please add your Gemini API Key in the **Secrets panel** under **Settings** at the top right of the workspace. \n\n*Simulated smart city advice:* For this type of issue, Metropolis smart sensors usually indicate a high correlation between morning temperature changes and peak electricity/heating draws. We recommend staging reserve microgrids starting at 07:15 AM to buffer peak utility demands by 15%.`,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          };
          setMessages((prev) => [...prev, modelResponse]);
          setLoading(false);
          onAddAuditLog(
            "AI Chat Query (Simulated)",
            "AI Chat Module",
            "warning",
            `User inquired: "${userText.substring(0, 40)}" (Simulated response generated).`
          );
        }, 1200);
        return;
      }

      // Convert ChatMessage history format for server
      const serverHistory = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          history: serverHistory,
        }),
      });

      if (!response.ok) {
        throw new Error("Chat service failed to respond.");
      }

      const result = await response.json();

      const modelMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: result.text || "I was unable to process that response.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, modelMessage]);
      onAddAuditLog(
        "AI Chat Query (Success)",
        "AI Chat Module",
        "info",
        `User inquired: "${userText.substring(0, 40)}". AI response delivered successfully.`
      );
    } catch (err: any) {
      console.error(err);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: `Error: ${err.message || "Failed to communicate with Gemini API. Please verify server connection and try again."}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = (msgId: string, text: string) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      if (isSpeaking === msgId) {
        setIsSpeaking(null);
        return;
      }
    }

    // Clean markdown before speaking
    const cleanText = text
      .replace(/\*\*+/g, "")
      .replace(/\*+/g, "")
      .replace(/#+/g, "")
      .replace(/`+/g, "");

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.onend = () => setIsSpeaking(null);
    utterance.onerror = () => setIsSpeaking(null);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(msgId);
  };

  const clearChat = () => {
    setMessages([
      {
        id: "initial",
        role: "model",
        content: "Hello! I am **CityMind AI**, your Decision Intelligence Expert. I've aggregated telemetry across Metropolis smart sensors. I can answer inquiries, explain anomalies, audit policies, simulate budgets, or suggest tactical action plans. How can I assist you today?",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(null);
    }
    onAddAuditLog("Clear Chat History", "AI Chat Module", "info", "Cleared chat console session history.");
  };

  // Simple Markdown highlighter formatting function
  const renderFormattedText = (content: string) => {
    const lines = content.split("\n");
    return lines.map((line, idx) => {
      // Check headers
      if (line.startsWith("### ")) {
        return <h4 key={idx} className="font-display font-bold text-sm text-slate-900 mt-3 mb-1.5 dark:text-slate-100">{line.substring(4)}</h4>;
      }
      if (line.startsWith("## ")) {
        return <h3 key={idx} className="font-display font-bold text-base text-slate-900 mt-4 mb-2 dark:text-slate-100">{line.substring(3)}</h3>;
      }
      if (line.startsWith("# ")) {
        return <h2 key={idx} className="font-display font-extrabold text-lg text-brand-600 mt-5 mb-3 dark:text-brand-400">{line.substring(2)}</h2>;
      }

      // Check bullets
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        const bulletText = line.trim().substring(2);
        return (
          <li key={idx} className="ml-4 list-disc text-xs text-slate-600 dark:text-slate-300 mb-1 leading-relaxed">
            {formatBoldText(bulletText)}
          </li>
        );
      }

      // Normal line
      return (
        <p key={idx} className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-2">
          {formatBoldText(line)}
        </p>
      );
    });
  };

  // Internal bold parser
  const formatBoldText = (text: string) => {
    const parts = text.split(/\*\*([^*]+)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-bold text-slate-900 dark:text-white">{part}</strong>;
      }
      // Check italics
      const subParts = part.split(/\*([^*]+)\*/g);
      return subParts.map((sub, j) => {
        if (j % 2 === 1) {
          return <em key={j} className="italic text-slate-800 dark:text-slate-200">{sub}</em>;
        }
        return sub;
      });
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-4 h-[calc(100vh-140px)] min-h-[500px]">
      {/* Sample prompts and system constraints (1 Column) */}
      <div className="lg:col-span-1 flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0b0f1a]/65 p-5 shadow-2xl">
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <span className="rounded-lg bg-blue-500/10 p-1.5 text-blue-400 border border-blue-500/20">
              <Sparkles className="h-4 w-4" />
            </span>
            <h3 className="font-display font-bold text-white text-sm">Decision Inquiries</h3>
          </div>

          <p className="text-xxs text-slate-450 leading-relaxed">
            Choose a pre-formulated tactical city query below to instantly query current parameters with Gemini:
          </p>

          <div className="space-y-2">
            {sampleQueries.map((q, index) => (
              <button
                key={index}
                onClick={() => handleSend(q.prompt)}
                className="w-full text-left rounded-xl border border-slate-800/80 p-2.5 hover:border-blue-500 hover:bg-[#111827]/80 transition-all text-xxs font-medium text-slate-400 hover:text-white cursor-pointer flex justify-between items-center group"
              >
                <span>{q.title}</span>
                <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 text-blue-450 transition-all shrink-0 ml-1" />
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 space-y-3">
          <div className="flex gap-2 items-center text-xxs text-slate-450">
            <Bookmark className="h-3.5 w-3.5 text-slate-500" />
            <span>Persona: <strong className="text-slate-300">Decision Expert</strong></span>
          </div>
          <div className="flex gap-2 items-center text-xxs text-slate-450">
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            <span>Active Model: <strong className="text-slate-300">Gemini 3.5 Flash</strong></span>
          </div>
        </div>
      </div>

      {/* Main Chat Conversation (3 Columns) */}
      <div className="lg:col-span-3 flex flex-col rounded-2xl border border-slate-800 bg-[#111827]/75 shadow-2xl overflow-hidden h-full">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-gradient-to-tr from-blue-600 to-cyan-500 p-2 text-white shadow-lg">
              <Bot className="h-4.5 w-4.5" />
            </span>
            <div>
              <h3 className="font-display font-bold text-white text-sm">CityMind Agent Console</h3>
              <span className="text-xxs text-emerald-400 flex items-center gap-1 font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> Active Real-Time Ingest
              </span>
            </div>
          </div>

          <button
            onClick={clearChat}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
            title="Clear Chat History"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Conversation Box */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div className={`rounded-full p-2 shrink-0 ${
                msg.role === "user"
                  ? "bg-slate-800 text-slate-300"
                  : "bg-blue-950/40 text-blue-400 border border-blue-900/20"
              }`}>
                {msg.role === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
              </div>

              <div className={`relative max-w-[80%] rounded-2xl p-4 shadow-xl flex flex-col justify-between ${
                msg.role === "user"
                  ? "bg-blue-950/20 border border-blue-900/40 rounded-tr-none text-slate-200"
                  : "bg-[#0b0f1a]/65 border border-slate-800 rounded-tl-none text-slate-200"
              }`}>
                <div className="text-xs">
                  {renderFormattedText(msg.content)}
                </div>

                <div className="mt-2.5 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-xxs text-slate-500">
                  <span>{msg.timestamp}</span>

                  {msg.role === "model" && (
                    <button
                      onClick={() => handleSpeak(msg.id, msg.content)}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 border transition-all ${
                        isSpeaking === msg.id
                          ? "border-rose-500/30 bg-rose-950/30 text-rose-400"
                          : "border-slate-800 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      {isSpeaking === msg.id ? (
                        <>
                          <VolumeX className="h-3 w-3" /> Stop Narrator
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3 w-3" /> Voice Read
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-blue-950/45 p-2 text-blue-400 shrink-0">
                <Bot className="h-3.5 w-3.5" />
              </div>
              <div className="rounded-2xl border border-slate-800 rounded-tl-none p-4 max-w-[80%] bg-[#0b0f1a]/65 flex items-center gap-2">
                <Loader2 className="h-4.5 w-4.5 animate-spin text-blue-500" />
                <span className="text-xs text-slate-400">Gemini is reasoning and formulating tactical policy...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="border-t border-slate-800 p-4 bg-[#0b0f1a]/60">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
            className="relative flex items-center"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about traffic trends, energy demands, or air quality policies..."
              disabled={loading}
              className="w-full rounded-2xl border border-slate-800 bg-slate-900/65 py-3.5 pl-4 pr-12 text-xs text-slate-250 outline-none focus:border-blue-500 transition-all"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="absolute right-2 rounded-xl bg-blue-600 p-2 text-white hover:bg-blue-700 transition-all disabled:bg-slate-800 disabled:text-slate-600 cursor-pointer"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>
          <div className="flex justify-between items-center text-[10px] text-slate-500 mt-2 px-1">
            <span>Powered by **Gemini Pro long-context reasoning engine**</span>
            <span>Security rating: **Secure Transit Encryption**</span>
          </div>
        </div>
      </div>
    </div>
  );
}
