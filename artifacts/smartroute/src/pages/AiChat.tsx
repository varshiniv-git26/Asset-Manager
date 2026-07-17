import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, Send, MapPin, Route as RouteIcon, Sparkles, Trash2,
  Copy, Check, Fuel, Cloud, Shield, Clock, ChevronDown, Mic,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAiChat } from '@workspace/api-client-react';
import { cn } from '@/lib/utils';

interface Message { role: 'user' | 'assistant'; content: string; ts: number; }

const STORAGE_KEY = 'smartroute_chat_history';

const QUICK_PROMPTS = [
  { icon: MapPin,    label: 'Scenic Route',    text: 'Plan a scenic coastal route from San Francisco to Monterey' },
  { icon: Fuel,      label: 'Find EV Chargers',text: 'Where are EV charging stations along Highway 101?' },
  { icon: Cloud,     label: 'Weather Impact',  text: 'How will today\'s weather affect driving conditions?' },
  { icon: RouteIcon, label: 'Avoid Traffic',   text: 'Best time to leave to avoid rush hour traffic downtown?' },
  { icon: Shield,    label: 'Safe Route',      text: 'Find the safest night route through the city' },
  { icon: Clock,     label: 'Commute Plan',    text: 'Optimize my morning commute for the next 5 days' },
];

const WELCOME: Message = {
  role: 'assistant',
  content: 'Hello! I\'m your SmartRoute AI Copilot. I can help you plan complex trips, optimize routes for fuel efficiency, find interesting stops along your journey, or check driving conditions. Where are we heading today?',
  ts: Date.now(),
};

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <button onClick={copy} className="p-1.5 rounded-lg text-white/20 hover:text-white/60 hover:bg-white/8 transition-colors">
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>(() => {
    try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : [WELCOME]; }
    catch { return [WELCOME]; }
  });
  const [input, setInput]       = useState('');
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const bottomRef               = useRef<HTMLDivElement>(null);
  const chatRef                 = useRef<HTMLDivElement>(null);
  const inputRef                = useRef<HTMLInputElement>(null);

  const { mutate: sendMessage, isPending } = useAiChat();

  /* Persist */
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-60))); } catch {}
  }, [messages]);

  /* Auto-scroll */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isPending]);

  const onScroll = () => {
    const el = chatRef.current;
    if (!el) return;
    setShowScrollBtn(el.scrollHeight - el.scrollTop - el.clientHeight > 120);
  };

  const scrollToBottom = () => bottomRef.current?.scrollIntoView({ behavior: 'smooth' });

  const send = useCallback((text: string) => {
    const t = text.trim();
    if (!t || isPending) return;
    const userMsg: Message = { role: 'user', content: t, ts: Date.now() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput('');

    sendMessage({ data: { messages: next.map(m => ({ role: m.role, content: m.content })) } }, {
      onSuccess: (response) => {
        setMessages(prev => [...prev, { role: 'assistant', content: response, ts: Date.now() }]);
      },
      onError: () => {
        setMessages(prev => [...prev, { role: 'assistant', content: 'I encountered an error connecting to the intelligence core. Please try again.', ts: Date.now() }]);
      },
    });
  }, [messages, isPending, sendMessage]);

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); send(input); };

  const clearChat = () => {
    setMessages([WELCOME]);
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  };

  const timeLabel = (ts: number) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="w-full h-full p-3 md:p-6 flex flex-col bg-[#0A0F1C] relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto w-full h-full flex flex-col glass-panel rounded-2xl overflow-hidden border border-white/8 shadow-2xl relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-white/4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-violet-600 flex items-center justify-center shadow-lg shadow-primary/25">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white">AI Copilot</h1>
              <p className="text-[11px] text-primary font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                Navigation Intelligence · Online
              </p>
            </div>
          </div>
          <Button onClick={clearChat} variant="ghost" size="icon"
            className="w-8 h-8 text-white/30 hover:text-red-400 hover:bg-red-500/10 rounded-lg" title="Clear chat">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Chat area */}
        <div ref={chatRef} onScroll={onScroll} className="flex-1 overflow-y-auto px-5 py-5 space-y-4 scrollbar-none relative">
          {messages.map((msg, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={cn('flex gap-2.5', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-xl bg-primary/20 border border-primary/25 flex items-center justify-center flex-shrink-0 mt-1">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                </div>
              )}
              <div className={cn('max-w-[82%] group', msg.role === 'user' ? 'items-end' : 'items-start')}>
                <div className={cn('rounded-2xl px-4 py-3 text-[14px] leading-relaxed',
                  msg.role === 'user'
                    ? 'bg-primary text-white rounded-tr-sm shadow-md shadow-primary/20'
                    : 'bg-white/6 border border-white/8 text-white/90 rounded-tl-sm')}>
                  {msg.content}
                </div>
                <div className={cn('flex items-center gap-1.5 mt-1 px-1', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                  <span className="text-[10px] text-white/25">{timeLabel(msg.ts)}</span>
                  <CopyBtn text={msg.content} />
                </div>
              </div>
            </motion.div>
          ))}

          {isPending && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2.5 justify-start">
              <div className="w-7 h-7 rounded-xl bg-primary/20 border border-primary/25 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
              </div>
              <div className="bg-white/6 border border-white/8 rounded-2xl rounded-tl-sm px-5 py-4 flex items-center gap-1.5">
                {[0,1,2].map(i => (
                  <span key={i} className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />
                ))}
              </div>
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Scroll to bottom */}
        <AnimatePresence>
          {showScrollBtn && (
            <motion.button initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
              onClick={scrollToBottom}
              className="absolute bottom-[120px] right-6 z-20 w-8 h-8 rounded-full bg-primary shadow-lg flex items-center justify-center">
              <ChevronDown className="w-4 h-4 text-white" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Quick prompts */}
        <div className="px-4 pt-3 border-t border-white/5 flex-shrink-0">
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-2">
            {QUICK_PROMPTS.map(p => (
              <button key={p.label} onClick={() => send(p.text)} disabled={isPending}
                className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/10 bg-white/4 text-white/55 hover:text-white hover:bg-white/10 hover:border-white/20 text-[11px] font-medium transition-all disabled:opacity-40">
                <p.icon className="w-3 h-3" />{p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="px-4 pb-4 pt-2 flex-shrink-0">
          <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <Input ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
                placeholder="Ask about routes, traffic, weather, or POIs…"
                className="h-12 pl-4 pr-12 bg-white/6 border-white/10 text-white placeholder:text-white/30 rounded-xl focus-visible:ring-primary text-sm" />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors">
                <Mic className="w-4 h-4" />
              </button>
            </div>
            <Button type="submit" size="icon" disabled={isPending || !input.trim()}
              className="w-12 h-12 rounded-xl bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 flex-shrink-0">
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <p className="text-[10px] text-white/20 text-center mt-2">AI responses may be inaccurate — verify critical directions independently.</p>
        </div>
      </div>
    </div>
  );
}
