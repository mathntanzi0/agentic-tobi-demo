import React, { useState } from "react";
import MessageBubble from "./MessageBubble";
import { sendToAgent } from "../api";

export default function ChatWindow() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [pendingAction, setPendingAction] = useState(null);

  const handleConfirm = async (payload) => {
    // Here you would handle the actual transaction based on the type
    const response = { type: "info", text: "Transaction completed successfully!", action: null };
    setMessages(prev => [...prev, { sender: "bot", ...response }]);
    setPendingAction(null);
  };

  const handleCancel = () => {
    const response = { type: "info", text: "Transaction cancelled", action: null };
    setMessages(prev => [...prev, { sender: "bot", ...response }]);
    setPendingAction(null);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = input.trim();
    setMessages((prev) => [...prev, { sender: "user", message: userMessage }]);
    setInput("");

    try {
      const response = await sendToAgent(userMessage);
      setMessages((prev) => [...prev, { sender: "bot", message: response }]);
      if (response.type !== "info") {
        setPendingAction(response.action);
      }
    } catch (err) {
      setMessages((prev) => [...prev, { 
        sender: "bot", 
        message: { 
          type: "info", 
          text: "Error contacting agent.",
          action: null 
        } 
      }]);
    }
  };

  return (
    <div
      style={{
        width: "400px",
        height: "600px",
        border: "1px solid #ccc",
        borderRadius: "10px",
        display: "flex",
        flexDirection: "column",
        padding: "10px",
        background: "white"
      }}
    >
      <div style={{ flex: 1, overflowY: "auto" }}>
        {messages.map((m, i) => (
          <MessageBubble
            key={i}
            sender={m.sender}
            message={m.message}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
          />
        ))}
      </div>

      <div style={{ display: "flex", marginTop: "10px" }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          style={{
            flex: 1,
            padding: "8px",
            borderRadius: "6px",
            border: "1px solid #ccc"
          }}
          placeholder="Ask me something..."
        />
        <button
          onClick={sendMessage}
          style={{
            marginLeft: "8px",
            padding: "8px 12px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "6px"
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}