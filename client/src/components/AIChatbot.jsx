import { useState, useRef, useEffect } from "react";
import { FiMessageSquare, FiX, FiSend, FiCpu } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const AIChatbot = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "ai",
      content:
        "StockVerse AI ready. Ask about tickers, trading metrics, or your paper portfolio.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (!user) return null;

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    try {
      const { data } = await api.post("/ai/chat", { message: userMsg });
      setMessages((prev) => [...prev, { role: "ai", content: data.response }]);
    } catch (err) {
      const hint =
        err.response?.data?.message ||
        "Unable to reach AI advisor right now. Try again shortly.";
      setMessages((prev) => [...prev, { role: "ai", content: hint }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-[#0b0c0e] hover:bg-[#1f2de6] text-white p-3.5 rounded-full shadow-lg transition-colors z-50"
          aria-label="Open StockVerse AI Assistant"
        >
          <FiMessageSquare size={22} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 max-w-[calc(100vw-2rem)] h-[480px] glass-card flex flex-col z-50 shadow-xl animate-slide-up">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#0b0c0e]/10 bg-[#eef0f3]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-[#1f2de6] text-white rounded flex items-center justify-center">
                <FiCpu size={15} />
              </div>
              <div>
                <h3 className="font-medium text-sm text-[#0b0c0e]">StockVerse AI</h3>
                <p className="text-xs text-[#0f8a54]">Online</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-[#e2e5ea] rounded text-[#5d6470] hover:text-[#0b0c0e] transition"
              aria-label="Close chat"
            >
              <FiX size={17} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 rounded text-sm whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-[#1f2de6] text-white"
                      : "bg-[#eef0f3] text-[#0b0c0e] border border-[#0b0c0e]/8"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#eef0f3] border border-[#0b0c0e]/8 px-3.5 py-2.5 rounded">
                  <div className="flex space-x-1.5">
                    <div className="w-1.5 h-1.5 bg-[#5d6470] rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-[#5d6470] rounded-full animate-bounce [animation-delay:0.1s]" />
                    <div className="w-1.5 h-1.5 bg-[#5d6470] rounded-full animate-bounce [animation-delay:0.2s]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-[#0b0c0e]/10 bg-[#eef0f3]">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask about stocks..."
                className="input-field text-sm py-2"
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="btn-primary px-3.5 disabled:opacity-50"
                aria-label="Send message"
              >
                <FiSend size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AIChatbot;
