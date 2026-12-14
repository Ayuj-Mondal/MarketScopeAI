import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Plus, Send, Trash2, Bot, User } from 'lucide-react';
import { chatbotService } from '../services/chatbotService';
import { ChatConversation, ChatMessage } from '../types';

const CHAT_STORAGE_KEY = 'marketscope_chat_history_v1';

const SUGGESTED_QUESTIONS = [
  'Analyse RELIANCE stock',
  "Explain today's market movement",
  'What is RSI?',
  'Explain LSTM versus Random Forest',
  'What does RMSE mean?',
  'Why is the naive model sometimes better?',
];

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function createInitialConversation(): ChatConversation {
  return {
    id: `conv-${Date.now()}`,
    title: 'New Research Session',
    updatedAt: nowTimeLabel(),
    messages: [
      {
        id: 'msg-welcome',
        role: 'assistant',
        content:
          'Welcome to the MarketScope AI Research Assistant.\n\nAsk about technical indicators, ML forecasting models, evaluation metrics, or tracked demonstration stocks. Note: Responses in demo mode are simulated and do not contain live market data.',
        timestamp: nowTimeLabel(),
      },
    ],
  };
}

export default function Chatbot() {
  const [conversations, setConversations] = useState<ChatConversation[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage error
    }
    return [createInitialConversation()];
  });

  const [activeId, setActiveId] = useState<string>(() => conversations[0]?.id || '');
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const activeConversation =
    conversations.find((c) => c.id === activeId) || conversations[0];

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // ignore
    }
  }, [conversations]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages.length, isTyping]);

  const handleNewConversation = () => {
    const fresh = createInitialConversation();
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setInput('');
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (next.length === 0) {
        const fresh = createInitialConversation();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) {
        setActiveId(next[0].id);
      }
      return next;
    });
  };

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || isTyping || !activeConversation) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: nowTimeLabel(),
    };

    const convId = activeConversation.id;
    setInput('');

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c;
        const isFirstUserMsg = !c.messages.some((m) => m.role === 'user');
        return {
          ...c,
          title: isFirstUserMsg ? trimmed.slice(0, 36) + (trimmed.length > 36 ? '...' : '') : c.title,
          updatedAt: nowTimeLabel(),
          messages: [...c.messages, userMsg],
        };
      })
    );

    setIsTyping(true);
    try {
      await new Promise((r) => setTimeout(r, 520));
      const { reply } = await chatbotService.sendMessage(convId, trimmed);
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: reply,
        timestamp: nowTimeLabel(),
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId ? { ...c, updatedAt: nowTimeLabel(), messages: [...c.messages, botMsg] } : c
        )
      );
    } catch {
      const errMsg: ChatMessage = {
        id: `e-${Date.now()}`,
        role: 'assistant',
        content: 'Unable to reach the assistant endpoint. Verify your API mode in Settings or switch to Demo Mode.',
        timestamp: nowTimeLabel(),
      };
      setConversations((prev) =>
        prev.map((c) => (c.id === convId ? { ...c, messages: [...c.messages, errMsg] } : c))
      );
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[calc(100vh-11rem)]">
      {/* Conversation Sidebar */}
      <aside className="lg:col-span-4 xl:col-span-3 rounded-xl border border-border-subtle bg-bg-card p-4 flex flex-col justify-between">
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleNewConversation}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent-primary px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-accent-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Conversation</span>
          </button>

          <div className="text-[11px] font-medium text-text-muted px-1 pt-1">
            Saved Sessions ({conversations.length})
          </div>

          <div className="space-y-1 max-h-[420px] overflow-y-auto">
            {conversations.map((conv) => {
              const active = conv.id === activeConversation?.id;
              return (
                <div
                  key={conv.id}
                  className={`group flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs transition-colors ${
                    active
                      ? 'bg-accent-primary/12 text-accent-primary'
                      : 'text-text-secondary hover:bg-bg-elevated/70 hover:text-text-primary'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(conv.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-medium truncate">{conv.title}</div>
                      <div className="text-[10px] text-text-muted">{conv.updatedAt}</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteConversation(conv.id)}
                    aria-label={`Delete conversation ${conv.title}`}
                    className="rounded p-1 text-text-muted hover:text-negative opacity-75 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-border-subtle text-[11px] text-text-muted leading-relaxed">
          Conversations are stored locally in your browser. Assistant responses in demo mode are simulated.
        </div>
      </aside>

      {/* Main Chat Window */}
      <section className="lg:col-span-8 xl:col-span-9 rounded-xl border border-border-subtle bg-bg-card flex flex-col overflow-hidden">
        {/* Chat Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-border-subtle">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-secondary/15 text-accent-secondary">
              <Bot className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-text-primary">MarketScope AI Assistant</h2>
              <p className="text-[11px] text-text-muted">Educational & analytical assistant · Demo responses</p>
            </div>
          </div>
        </div>

        {/* Suggested Prompts */}
        <div className="px-5 py-3 border-b border-border-subtle bg-bg-main/40">
          <div className="text-[11px] font-medium text-text-muted mb-2">Suggested Prompts</div>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isTyping}
                onClick={() => sendMessage(q)}
                className="rounded-lg border border-border-subtle bg-bg-card px-2.5 py-1.5 text-xs text-text-secondary hover:border-accent-primary hover:text-text-primary transition-colors whitespace-nowrap disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[500px]">
          {activeConversation?.messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div key={msg.id} className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                    isUser
                      ? 'bg-accent-primary text-white'
                      : 'bg-bg-elevated text-accent-secondary border border-border-subtle'
                  }`}
                >
                  {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                </div>
                <div className={`max-w-[80%] space-y-1 ${isUser ? 'items-end text-right' : ''}`}>
                  <div
                    className={`rounded-xl px-4 py-3 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                      isUser
                        ? 'bg-accent-primary text-white text-left'
                        : 'border border-border-subtle bg-bg-main text-text-primary text-left'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <div className="text-[10px] text-text-muted px-1 font-mono tabular-nums">{msg.timestamp}</div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-start gap-3">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-bg-elevated text-accent-secondary border border-border-subtle">
                <Bot className="h-3.5 w-3.5" />
              </div>
              <div className="rounded-xl border border-border-subtle bg-bg-main px-4 py-3 text-xs text-text-secondary">
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-text-muted animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-text-muted animate-bounce [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-text-muted animate-bounce [animation-delay:240ms]" />
                </span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="border-t border-border-subtle p-4 flex items-center gap-2.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about RSI, walk-forward validation, or a tracked stock..."
            aria-label="Chat message input"
            className="flex-1 rounded-lg border border-border-subtle bg-bg-main px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="inline-flex items-center gap-2 rounded-lg bg-accent-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-primary/90 disabled:opacity-50 transition-colors shrink-0"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </section>
    </div>
  );
}
