"use client";

import { useState, useRef, useEffect } from "react";
import { ChatMessage } from "@/lib/ai/groq";

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Bonjour 👋 ! Je suis Bienvenu AI, votre conseiller Apple. Comment puis-je vous aider aujourd'hui (choix d'un iPhone, comparaison, reprise) ?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput("");

    const updatedMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: userMsg },
    ];

    setMessages(updatedMessages);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages }),
      });

      const data = await res.json();
      if (data.success && data.reply) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Oups, une erreur s'est produite lors de l'échange avec l'assistant. Veuillez réentreprendre votre question.",
          },
        ]);
      }
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Erreur de connexion avec l'IA. Vérifiez votre réseau.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 9999 }}>
      {/* Fenêtre de Chat */}
      {isOpen && (
        <div
          style={{
            position: "absolute",
            bottom: "70px",
            right: "0",
            width: "360px",
            maxHeight: "520px",
            height: "75vh",
            background: "var(--surface)",
            backdropFilter: "blur(20px)",
            border: "1px solid var(--line)",
            borderRadius: "20px",
            boxShadow: "var(--shadow)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Header Chat */}
          <div
            style={{
              padding: "14px 18px",
              background: "var(--surface-strong)",
              borderBottom: "1px solid var(--line)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, var(--accent), #9333ea)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: "bold",
                }}
              >
                🤖
              </span>
              <div>
                <strong style={{ fontSize: "0.95rem", display: "block" }}>Bienvenu AI</strong>
                <span style={{ fontSize: "0.75rem", color: "#16a34a" }}>● En ligne</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: "none",
                border: "none",
                color: "var(--muted)",
                fontSize: "1.2rem",
                cursor: "pointer",
              }}
              aria-label="Fermer le chat"
            >
              ✕
            </button>
          </div>

          {/* Liste des Messages */}
          <div
            style={{
              flex: 1,
              padding: "14px",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    maxWidth: "82%",
                    padding: "10px 14px",
                    borderRadius: "14px",
                    fontSize: "0.88rem",
                    lineHeight: "1.45",
                    background: msg.role === "user" ? "var(--accent)" : "var(--bg-soft)",
                    color: msg.role === "user" ? "#fff" : "var(--text)",
                    border: msg.role === "assistant" ? "1px solid var(--line)" : "none",
                  }}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <div
                  style={{
                    padding: "8px 14px",
                    borderRadius: "14px",
                    background: "var(--bg-soft)",
                    fontSize: "0.82rem",
                    color: "var(--muted)",
                  }}
                >
                  Bienvenu AI réfléchit...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Saisie Utilisateur */}
          <form
            onSubmit={handleSend}
            style={{
              padding: "12px",
              borderTop: "1px solid var(--line)",
              display: "flex",
              gap: "8px",
              background: "var(--surface)",
            }}
          >
            <input
              type="text"
              placeholder="Posez votre question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: "999px",
                border: "1px solid var(--line)",
                background: "var(--bg)",
                color: "var(--text)",
                fontSize: "0.88rem",
                outline: "none",
              }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                background: "var(--text)",
                color: "var(--bg)",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: loading || !input.trim() ? 0.5 : 1,
              }}
            >
              ➔
            </button>
          </form>
        </div>
      )}

      {/* Bouton de bascule du widget */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: "56px",
          height: "56px",
          borderRadius: "50%",
          background: "linear-gradient(135deg, var(--accent), #9333ea)",
          color: "#fff",
          border: "none",
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.25)",
          cursor: "pointer",
          fontSize: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "transform 0.2s ease",
        }}
        aria-label="Ouvrir l'assistant IA"
      >
        {isOpen ? "✕" : "🤖"}
      </button>
    </div>
  );
}
