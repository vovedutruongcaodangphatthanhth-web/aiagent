import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { Send, Loader2, Bot, User, Menu, Mic, MicOff } from "lucide-react";
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from "react-markdown";

interface Message {
  role: "user" | "model";
  text: string;
}

// Ensure you type exactly where the AI variable gets initialized
let ai: GoogleGenAI | null = null;
try {
  ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
} catch (error) {
  console.error("Failed to initialize Gemini API:", error);
}

export default function ChatArea({ 
  sidebarOpen, 
  setSidebarOpen,
  title = "VOV AI",
  greeting = "Xin chào! Tôi là VOV AI. Bạn muốn tôi giúp gì hôm nay? (Viết bài, tạo code, lên lịch, v.v.)",
  systemInstruction = "Bạn là VOV AI, một trợ lý thông minh đa năng với phong cách hiện đại. Hãy trả lời ngắn gọn, súc tích và luôn sẵn sàng hỗ trợ bằng tiếng Việt. Nếu có code, hãy dùng block code.",
  botIcon = "🤖"
}: { 
  sidebarOpen: boolean; 
  setSidebarOpen: (v: boolean) => void;
  title?: string;
  greeting?: string;
  systemInstruction?: string;
  botIcon?: React.ReactNode;
}) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "model", text: greeting }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // We keep a single chat session alive in a ref to keep history
  const chatSessionRef = useRef<any>(null);

  useEffect(() => {
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'vi-VN';

      recognitionRef.current.onstart = () => setIsListening(true);
      recognitionRef.current.onend = () => setIsListening(false);
      recognitionRef.current.onerror = (e: any) => {
        console.error('Speech recognition error', e);
        setIsListening(false);
      };
      
      recognitionRef.current.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setInput(currentTranscript);
      };
    }
  }, []);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setInput(''); 
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.error("Speech recognition could not start", err);
        setIsListening(false);
      }
    }
  };

  useEffect(() => {
    if (ai && !chatSessionRef.current) {
      chatSessionRef.current = ai.chats.create({
        model: "gemini-3.1-pro-preview",
        config: {
          systemInstruction: systemInstruction
        }
      });
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }
    if (!input.trim() || isLoading || !chatSessionRef.current) return;

    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setIsLoading(true);

    try {
      // Create a temporary model message to show streaming
      setMessages(prev => [...prev, { role: "model", text: "" }]);
      
      const streamResponse = await chatSessionRef.current.sendMessageStream({ message: userMsg });
      
      let fullText = "";
      for await (const chunk of streamResponse) {
        fullText += chunk.text || "";
        setMessages(prev => {
          const newMsgs = [...prev];
          newMsgs[newMsgs.length - 1].text = fullText;
          return newMsgs;
        });
      }
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => {
        const newMsgs = [...prev];
        newMsgs[newMsgs.length - 1].text = "Xin lỗi, đã xảy ra lỗi khi kết nối với AI. Vui lòng thử lại.";
        return newMsgs;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full relative" style={{ background: 'radial-gradient(circle at 80% 20%, rgba(124, 58, 237, 0.05) 0%, transparent 40%)' }}>
      {/* Top Header */}
      <header className="flex-shrink-0 h-16 flex items-center px-4 border-b border-brand-border bg-brand-panel sticky top-0 z-10">
        {!sidebarOpen && (
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-2 mr-3 bg-[rgba(255,255,255,0.05)] rounded-[8px] text-brand-muted hover:text-white hover:bg-[rgba(255,255,255,0.1)] hidden md:block"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="flex items-center gap-3">
          <div className="text-[20px] flex items-center justify-center">
            {botIcon}
          </div>
          <div>
            <h1 className="font-[600] text-brand-text">{title}</h1>
            <div className="flex items-center gap-1.5 text-xs text-brand-muted">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Sẵn sàng trực tuyến
            </div>
          </div>
        </div>
      </header>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((msg, idx) => {
            const isUser = msg.role === "user";
            return (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 ${isUser ? 'bg-slate-800 text-slate-300' : 'bg-gradient-to-br from-blue-500/20 to-purple-600/20 text-purple-400 border border-purple-500/20'}`}>
                  {isUser ? <User className="w-4 h-4" /> : <div className="text-[14px]">{botIcon}</div>}
                </div>
                
                <div className={`max-w-[85%] md:max-w-[75%] px-[16px] py-[16px] rounded-[16px] ${
                  isUser 
                    ? 'bg-brand-panel text-brand-text rounded-tr-none border border-brand-border' 
                    : 'bg-brand-panel text-brand-text rounded-tl-none border border-brand-border'
                }`}>
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  ) : (
                    <>
                      {msg.text.length === 0 && isLoading && idx === messages.length - 1 ? (
                        <div className="flex items-center gap-1.5 py-1">
                          <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                          <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                          <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" />
                        </div>
                      ) : (
                        <div className="markdown-body">
                          <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            );
          })}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      {/* Input area */}
      <div className="flex-shrink-0 p-4 md:p-[20px] pb-[40px]">
        <div className="max-w-4xl mx-auto relative group">
          <form 
            onSubmit={handleSend}
            className="relative bg-brand-panel border border-brand-border rounded-[16px] flex items-center p-2 transition-colors shadow-2xl"
          >
            <div className="text-[20px] px-3">{botIcon}</div>
            <button
              type="button"
              onClick={toggleListen}
              className={`flex-shrink-0 p-2 mr-2 rounded-full transition-colors outline-none ${
                isListening ? 'text-red-400 bg-[rgba(248,113,113,0.1)] animate-pulse' : 'text-brand-muted hover:text-white hover:bg-[rgba(255,255,255,0.05)]'
              }`}
              title="Nhập bằng giọng nói"
            >
              {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={isLoading}
              placeholder={`Hỏi ${title} bất cứ điều gì...`}
              className="flex-1 max-h-48 min-h-[44px] bg-[rgba(255,255,255,0.05)] text-brand-text px-[12px] py-[12px] resize-none outline-none placeholder-brand-muted disabled:opacity-50 rounded-[8px] text-[14px] border border-transparent mr-2"
              rows={1}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="flex-shrink-0 px-[24px] py-[10px] bg-grad text-white rounded-[8px] text-[14px] font-[600] disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-all border-none"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin mx-auto" />
              ) : (
                "Dùng thử ngay"
              )}
            </button>
          </form>
          <div className="text-center mt-3 text-xs text-brand-muted font-medium">
            {title} có thể mắc lỗi. Vui lòng kiểm tra lại thông tin quan trọng.
          </div>
        </div>
      </div>
    </div>
  );
}
