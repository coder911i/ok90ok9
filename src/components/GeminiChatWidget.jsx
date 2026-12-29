import { useState, useRef, useEffect } from "react";
import { GlassButton } from "./ui/GlassButton";
import { GlassInput } from "./ui/GlassInput";
const GeminiSparkIcon = ({ className = "w-6 h-6" }) => <svg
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
  </svg>;
const GeminiChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "**Direct answer:** Namaste! I am AstroBot, your spiritual and order support guide for AstroLogical Solutions™.\n\n**Important details:**\n- Ask about certified Rudraksha, gemstones, or malas.\n- Check order status, shipping rates, or return policies.\n\n**Next step:** How can I help you today?"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, messages]);
  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    const newMessages = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const resp = await fetch("/api/v1/gemini-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages })
      });
      const data = await resp.json();
      if (data.success && data.reply) {
        setMessages([...newMessages, { role: "assistant", content: data.reply }]);
      } else {
        setMessages([
          ...newMessages,
          {
            role: "assistant",
            content: `**Direct answer:** I encountered a temporary connection issue.

**Important details:**
- You can reach our support team directly via WhatsApp or our contact form.

**Next step:** Please try sending your message again shortly.`
          }
        ]);
      }
    } catch {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: `**Direct answer:** Unable to reach chat service.

**Important details:**
- Please check your network connection.

**Next step:** Reach out via our Contact page if urgent.`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };
  return <div className="fixed bottom-[64px] right-2.5 sm:right-3 lg:bottom-3 lg:right-3 z-40">
      {!isOpen ? <button
    type="button"
    onClick={() => setIsOpen(true)}
    aria-label="Open AstroBot AI Assistant"
    className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#221C18]/95 hover:bg-[#8B4726] text-white border border-[#C3A362]/50 shadow-[0_8px_22px_rgba(26,23,21,0.32)] flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
  >
          <GeminiSparkIcon className="w-5 h-5 sm:w-6 sm:h-6" />
        </button> : <div className="w-[92vw] sm:w-[372px] h-[490px] max-h-[78vh] bg-white rounded-[8px] border border-[#E8E0D4] shadow-[0_20px_50px_rgba(26,23,21,0.22)] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {
    /* Header */
  }
          <div className="bg-[#221C18] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#8B4726] flex items-center justify-center text-white">
                <GeminiSparkIcon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-title text-sm font-semibold">AstroBot AI Assistant</h3>
                <p className="font-label text-[10px] text-[#C8BEB0]">AstroLogical Solutions™ Support</p>
              </div>
            </div>
            <button
    type="button"
    onClick={() => setIsOpen(false)}
    aria-label="Close chat"
    className="text-[#C8BEB0] hover:text-white p-1 rounded-[4px] transition-colors cursor-pointer"
  >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {
    /* Messages Area */
  }
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-[#FDFBF5] text-xs font-body">
            {messages.map((m, idx) => <div
    key={idx}
    className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
  >
                <div
    className={`max-w-[88%] rounded-[6px] px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${m.role === "user" ? "bg-[#221C18] text-white" : "bg-white border border-[#E8E0D4] text-[#221C18] shadow-xs"}`}
  >
                  {m.content}
                </div>
              </div>)}
            {loading && <div className="flex items-center gap-1.5 text-[#625B54] italic text-[11px] px-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B4726] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B4726] animate-bounce delay-100" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B4726] animate-bounce delay-200" />
                <span className="ml-1">AstroBot is thinking...</span>
              </div>}
            <div ref={messagesEndRef} />
          </div>

          {
    /* Input Form */
  }
          <form onSubmit={handleSend} className="p-3 bg-white border-t border-[#E8E0D4] flex items-center gap-2">
            <GlassInput
    type="text"
    value={input}
    onChange={(e) => setInput(e.target.value)}
    placeholder="Ask about products, orders, or policies..."
    disabled={loading}
    className="text-xs h-10"
    containerClassName="flex-1"
  />
            <GlassButton
    type="submit"
    variant="primary"
    size="sm"
    disabled={loading || !input.trim()}
    className="h-10 px-3.5 shrink-0"
  >
              Send
            </GlassButton>
          </form>
        </div>}
    </div>;
};
export {
  GeminiChatWidget
};
