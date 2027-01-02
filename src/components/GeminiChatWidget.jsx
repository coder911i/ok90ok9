import { useState, useRef, useEffect } from "react";
import { GlassButton } from "./ui/GlassButton";
import { GlassInput } from "./ui/GlassInput";

const GeminiSparkIcon = ({ className = "w-6 h-6" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 1.5C12 7.299 16.701 12 22.5 12C16.701 12 12 16.701 12 22.5C12 16.701 7.299 12 1.5 12C7.299 12 12 7.299 12 1.5Z"
      fill="currentColor"
    />
  </svg>
);

const WELCOME_MESSAGE = {
  role: "assistant",
  content:
    "Namaste! 🙏 Main AstroLogical Solutions™ mein aapka hardik swaagat karta hoon.\n\nMain aapka AI Spiritual & Vedic Consultant hoon. Google Gemini AI ki shakti ke saath, main aapko genuine Nepal Rudraksha, certified ratna (gemstones), Kundali dosha, aur orders ke baare mein sahi paramarsh de sakta hoon.\n\nAap neeche diye gaye kisi bhi sawal par tap karke shuru kar sakte hain ya apna prashna sidha type karein:"
};

const STARTER_PROMPTS = [
  {
    icon: "✨",
    label: "Mera shubh Rudraksha kaunsa hai?",
    query: "Mera shubh Rudraksha kaunsa hai aur ise select karne ka sahi Vedic niyam kya hai?"
  },
  {
    icon: "🔮",
    label: "Kundali & Moolank ke anusaar ratna",
    query: "Meri Kundali aur Moolank ke hisaab se shubh ratna (gemstone) kaunsa rahega aur ise kaise dharan karein?"
  },
  {
    icon: "📜",
    label: "Lab certificate & authenticity check",
    query: "Aapke Rudraksha aur gemstones ki lab testing report, X-Ray certificate aur authenticity kaise verify hoti hai?"
  },
  {
    icon: "🚚",
    label: "Insured shipping & delivery time",
    query: "AstroLogical Solutions se order deliver hone mein kitne din lagte hain aur insured packaging kaise hoti hai?"
  }
];

const renderFormattedContent = (content) => {
  if (!content) return null;
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, idx) => {
        if (!line.trim()) {
          return <div key={idx} className="h-1" />;
        }
        const isBullet = /^\s*[-•]\s+/.test(line);
        const cleanLine = isBullet ? line.trim().replace(/^[-•]\s+/, "") : line;
        // Bold tags replacement: **text**
        const parts = cleanLine.split(/(\*\*[^*]+\*\*)/g);
        const formattedParts = parts.map((part, pIdx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={pIdx} className="font-semibold text-inherit">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        });

        if (isBullet) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1">
              <span className="text-[#8B4726] font-bold text-[13px] leading-tight">•</span>
              <span className="flex-1">{formattedParts}</span>
            </div>
          );
        }

        return <p key={idx}>{formattedParts}</p>;
      })}
    </div>
  );
};

const GeminiChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showCallout, setShowCallout] = useState(true);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setShowCallout(false);
    }
  }, [isOpen, messages]);

  const sendQuery = async (queryText) => {
    const text = queryText.trim();
    if (!text || loading) return;

    const newMessages = [...messages, { role: "user", content: text }];
    const apiMessages = newMessages.slice(1).slice(-8);
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const resp = await fetch("/api/v1/gemini-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream, application/json"
        },
        body: JSON.stringify({ messages: apiMessages, stream: true })
      });

      const contentType = resp.headers.get("content-type") || "";
      if (resp.ok && contentType.includes("text/event-stream") && resp.body) {
        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let streamedText = "";
        let streamError = null;
        let assistantAdded = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split("\n\n");
          buffer = events.pop() || "";

          for (const rawEvent of events) {
            const dataLine = rawEvent
              .split("\n")
              .find((l) => l.startsWith("data: "));
            if (!dataLine) continue;
            try {
              const payload = JSON.parse(dataLine.slice(6));
              if (payload.error) {
                streamError = payload.error;
                continue;
              }
              if (payload.delta) {
                streamedText += payload.delta;
                if (!assistantAdded) {
                  assistantAdded = true;
                  setLoading(false);
                }
                setMessages([...newMessages, { role: "assistant", content: streamedText }]);
              }
            } catch {
              // ignore malformed partial frame
            }
          }
        }

        if (streamError && !streamedText) {
          setMessages([
            ...newMessages,
            {
              role: "assistant",
              content: "Abhi server se jawab nahi aa paaya. Thodi der baad dobara try karein ya WhatsApp support se poochhein.\n\nAur kuch?"
            }
          ]);
        } else if (!streamedText) {
          setMessages([
            ...newMessages,
            {
              role: "assistant",
              content: "Jawab milne mein issue aaya. Kripya dobara poochhein.\n\nAur kuch?"
            }
          ]);
        }
        return;
      }

      const data = await resp.json();
      if (data.success && data.reply) {
        setMessages([...newMessages, { role: "assistant", content: data.reply }]);
      } else {
        setMessages([
          ...newMessages,
          {
            role: "assistant",
            content: "Abhi server se sampark mein thodi deri ho rahi hai. WhatsApp support ya Contact page se turant madad mil sakti hai.\n\nAur kuch?"
          }
        ]);
      }
    } catch {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: "Connection error aayi hai. Kripya dobara try karein.\n\nAur kuch?"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    void sendQuery(input);
  };

  const handleResetChat = () => {
    setMessages([WELCOME_MESSAGE]);
  };

  return (
    <div className="fixed bottom-5 right-3.5 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end">
      {/* Floating Prompt Pill Callout on Home Page */}
      {!isOpen && showCallout && (
        <div className="mb-2.5 mr-1 flex items-center gap-1.5 bg-white border border-[#DFCEB0] shadow-[0_10px_28px_-10px_rgba(34,28,24,0.25)] rounded-full px-3.5 py-1.5 text-xs font-title font-medium text-[#221C18] animate-in fade-in slide-in-from-bottom-2 duration-300">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-1.5 cursor-pointer text-left hover:text-[#8B4726] transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-[#1E7B48] animate-pulse" />
            <span>Namaste! Ask AstroBot AI</span>
            <span className="text-[#8B4726] font-bold">✨</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowCallout(false);
            }}
            aria-label="Dismiss callout"
            className="ml-1 text-[#9A9086] hover:text-[#221C18] p-0.5 rounded-full cursor-pointer"
          >
            <span className="material-symbols-outlined text-[13px]">close</span>
          </button>
        </div>
      )}

      {/* Floating Launcher Button */}
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open AstroBot AI Assistant"
          className="relative group w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#221C18] hover:bg-[#8B4726] text-white border-2 border-[#C3A362] shadow-[0_10px_28px_rgba(26,23,21,0.35)] flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
        >
          <GeminiSparkIcon className="w-6 h-6 sm:w-7 sm:h-7 text-[#F5EFE4] group-hover:text-white transition-colors" />
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#1E7B48] ring-2 ring-white" />
        </button>
      ) : (
        /* Chat Window */
        <div className="w-[calc(100vw-24px)] sm:w-[380px] h-[520px] max-h-[80vh] bg-white rounded-2xl border border-[#DFCEB0] shadow-[0_24px_56px_-14px_rgba(24,18,12,0.32)] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="bg-[linear-gradient(135deg,#221C18_0%,#342419_100%)] text-white px-4 py-3 flex items-center justify-between border-b border-[#C3A362]/30">
            <div className="flex items-center gap-2.5">
              <div className="relative w-8 h-8 rounded-full bg-[#8B4726] border border-[#C3A362]/70 flex items-center justify-center text-white shrink-0">
                <GeminiSparkIcon className="w-4 h-4 text-[#F5EFE4]" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#34A853] ring-1.5 ring-[#221C18]" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-title text-[13.5px] font-semibold text-white leading-tight">
                    AstroBot · Vedic AI Guide
                  </h3>
                </div>
                <p className="font-label text-[10px] text-[#D5CEC2] flex items-center gap-1 leading-tight mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#34A853]" />
                  <span>Powered by Google Gemini</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-[#C8BEB0]">
              <button
                type="button"
                onClick={handleResetChat}
                aria-label="Restart chat"
                title="Restart chat"
                className="hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">restart_alt</span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                title="Close chat"
                className="hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-3.5 sm:p-4 overflow-y-auto space-y-3 bg-[#FDFBF5] text-[12.5px] font-body">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 shadow-xs ${
                    m.role === "user"
                      ? "bg-[#221C18] text-white rounded-br-2xs"
                      : "bg-white border border-[#DFCEB0] text-[#221C18] rounded-bl-2xs"
                  }`}
                >
                  {renderFormattedContent(m.content)}
                </div>
              </div>
            ))}

            {/* Quick Starter Question Chips (always handy) */}
            {messages.length <= 3 && (
              <div className="pt-2 flex flex-col gap-1.5">
                <span className="font-label text-[10.5px] uppercase tracking-[0.06em] text-[#8B4726] font-semibold">
                  Poochhein (Quick Questions):
                </span>
                <div className="flex flex-col gap-1.5">
                  {STARTER_PROMPTS.map((item, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      disabled={loading}
                      onClick={() => void sendQuery(item.query)}
                      className="text-left px-3 py-2 rounded-lg border border-[#E8DEC9] bg-white hover:border-[#8B4726] hover:bg-[#FDF9F1] text-[11.5px] font-title font-medium text-[#221C18] transition-all cursor-pointer flex items-center justify-between gap-2 shadow-2xs group disabled:opacity-50"
                    >
                      <span className="flex items-center gap-2">
                        <span className="text-sm shrink-0">{item.icon}</span>
                        <span className="group-hover:text-[#8B4726] transition-colors">{item.label}</span>
                      </span>
                      <span className="material-symbols-outlined text-[14px] text-[#A89D91] group-hover:text-[#8B4726] group-hover:translate-x-0.5 transition-all">
                        arrow_forward
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Thinking Animation */}
            {loading && (
              <div className="flex items-center gap-1.5 bg-white border border-[#DFCEB0] rounded-xl px-3 py-2 text-[#625B54] text-[11.5px] w-fit shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B4726] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B4726] animate-bounce delay-100" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B4726] animate-bounce delay-200" />
                <span className="ml-1 font-medium">Typing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleFormSubmit}
            className="p-2.5 sm:p-3 bg-white border-t border-[#DFCEB0] flex items-center gap-2"
          >
            <GlassInput
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Apna prashna likhein (Ask anything)..."
              disabled={loading}
              className="text-xs h-9 sm:h-10"
              containerClassName="flex-1"
            />
            <GlassButton
              type="submit"
              variant="primary"
              size="sm"
              disabled={loading || !input.trim()}
              className="h-9 sm:h-10 px-3 shrink-0 inline-flex items-center gap-1"
            >
              <span>Send</span>
              <span className="material-symbols-outlined text-[15px]">send</span>
            </GlassButton>
          </form>
        </div>
      )}
    </div>
  );
};

export { GeminiChatWidget };
