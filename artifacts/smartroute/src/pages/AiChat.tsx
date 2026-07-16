import React from 'react';
import { motion } from 'framer-motion';
import { Bot, Send, MapPin, Route as RouteIcon, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAiChat } from '@workspace/api-client-react';

export default function AIAssistant() {
  const [input, setInput] = React.useState('');
  const [messages, setMessages] = React.useState<Array<{role: 'user'|'assistant', content: string}>>([
    {
      role: 'assistant',
      content: 'Hello! I am your SmartRoute AI Assistant. I can help you plan complex trips, optimize your routes for fuel efficiency, or find interesting places along your journey. Where are we heading?'
    }
  ]);

  const { mutate: sendMessage, isPending } = useAiChat();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMsgs = [...messages, { role: 'user' as const, content: input }];
    setMessages(newMsgs);
    setInput('');

    sendMessage({ data: { messages: newMsgs } }, {
      onSuccess: (response) => {
        setMessages([...newMsgs, { role: 'assistant', content: response }]);
      },
      onError: () => {
        setMessages([...newMsgs, { role: 'assistant', content: 'I encountered an error connecting to the intelligence core. Please try again.' }]);
      }
    });
  };

  return (
    <div className="w-full h-full p-4 md:p-8 flex flex-col bg-[#0A0F1C] relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-4xl mx-auto w-full h-full flex flex-col glass-panel rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative z-10">
        {/* Header */}
        <div className="h-20 border-b border-white/5 flex items-center px-8 bg-white/5 backdrop-blur-md">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mr-4 shadow-lg shadow-primary/20">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-white tracking-tight">Copilot</h1>
            <p className="text-xs text-primary font-medium uppercase tracking-wider">AI Navigation Assistant</p>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-none">
          {messages.map((msg, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] rounded-2xl p-5 ${
                msg.role === 'user' 
                  ? 'bg-primary text-white shadow-lg shadow-primary/20 rounded-tr-sm' 
                  : 'bg-white/5 border border-white/10 text-white/90 rounded-tl-sm'
              }`}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-2 text-primary">
                    <Sparkles className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">AI</span>
                  </div>
                )}
                <p className="leading-relaxed text-[15px]">{msg.content}</p>
              </div>
            </motion.div>
          ))}
          {isPending && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-sm p-5 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-100" />
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-200" />
              </div>
            </motion.div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-6 bg-black/40 border-t border-white/5">
          <form onSubmit={handleSend} className="relative flex items-center">
            <Input 
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about routes, weather, or POIs..." 
              className="h-16 pl-6 pr-16 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-2xl focus-visible:ring-primary text-lg"
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={isPending || !input.trim()}
              className="absolute right-2 w-12 h-12 rounded-xl bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20"
            >
              <Send className="w-5 h-5" />
            </Button>
          </form>
          <div className="flex gap-2 mt-4 px-2 overflow-x-auto scrollbar-none pb-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setInput("Plan a scenic route to Yosemite")} className="rounded-full border-white/10 bg-white/5 text-white/60 hover:text-white hover:bg-white/10 whitespace-nowrap">
              <MapPin className="w-3 h-3 mr-2" /> Scenic Route
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setInput("Where are the EV chargers on my route?")} className="rounded-full border-white/10 bg-white/5 text-white/60 hover:text-white hover:bg-white/10 whitespace-nowrap">
              <RouteIcon className="w-3 h-3 mr-2" /> Find EV Chargers
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
