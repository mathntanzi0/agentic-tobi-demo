import React, { useState, useEffect, useRef } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { sendToAgent, transferWallet, transferAirtime, purchaseBundle, getBeneficiaries, addBeneficiary, sendSystemConfirmation } from "./api";
import MessageBubble from "./components/MessageBubble";

export default function App() {
  const [messages, setMessages] = useState([
    { id: 1, role: "assistant", text: "Hello! I am Tobi; how can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  /** 
   * Cleans and normalizes text from LLM before rendering.
   * Fixes escaped newlines, quotes, and stray backslashes.
   */
  function normalizeText(raw) {
    if (raw === null || raw === undefined) return "";
    let s = typeof raw === "string" ? raw : JSON.stringify(raw);

    // Trim first to remove useless padding
    s = s.trim();

    // Decode all newline patterns once and for all
    s = s
      .replace(/\\r\\n/g, "\n")
      .replace(/\\\\r\\\\n/g, "\n")
      .replace(/\\\\n/g, "\n")
      .replace(/\\n/g, "\n")
      .replace(/\r\n/g, "\n");

    // Unwrap JSON-style quoted strings like '"text"'
    const unwrap = () => {
      if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
        try {
          const parsed = JSON.parse(s);
          if (typeof parsed === "string") {
            s = parsed;
            return true;
          }
        } catch {
          s = s.slice(1, -1);
          return true;
        }
      }
      return false;
    };
    while (unwrap()) {}

    // Decode escaped quotes and slashes
    s = s.replace(/\\\"/g, '"').replace(/\\'/g, "'").replace(/\\\\/g, "\\");

    // Decode HTML entities if any slipped through
    try {
      const txt = document.createElement("textarea");
      txt.innerHTML = s;
      s = txt.value;
    } catch {}

    // Remove weird control chars (non-printable)
    s = s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

    // Remove redundant surrounding quotes
    s = s.replace(/^[\s"'“”‘’]+/, "").replace(/["'“”‘’]+$/, "");

    // Trim again for safety
    s = s.trim();

    try {
      window.__lastNormalized = s;
    } catch {}
    return s;
  }

  // Render markdown into sanitized HTML, preserving visible spacing for double newlines
  function renderMarkdown(text) {
    const t = text || "";
    // Split on two or more newlines to identify paragraph breaks
    const paragraphs = t.split(/\n{2,}/g);
    // Parse each paragraph with marked (single newlines -> <br> when breaks:true)
    const parts = paragraphs.map((p) => marked.parse(p, { gfm: true, breaks: true }));
    // Join paragraphs with explicit <br><br> to guarantee visible spacing between paragraphs
    const html = parts.join("<br>");
    return DOMPurify.sanitize(html);
  }

  async function sendMessage(text) {
    if (!text.trim()) return;

    const userMsg = { id: Date.now(), role: "user", text };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await sendToAgent(text);
      // If response is an array with output field, use that directly
      if (Array.isArray(response) && response.length > 0 && response[0].output) {
        setMessages((m) => [...m, { 
          id: Date.now() + 1, 
          role: "assistant", 
          text: response[0].output 
        }]);
      } else {
        // Fallback to previous handling
        const rawReply = response?.reply ?? response;
        setMessages((m) => [...m, { 
          id: Date.now() + 1, 
          role: "assistant", 
          text: rawReply 
        }]);
      }
    } catch {
      setMessages((m) => [
        ...m,
        { id: Date.now() + 1, role: "assistant", text: "Sorry, I encountered an error while processing your request." },
      ]);
    } finally {
      setIsTyping(false);
    }
  }

  const handleConfirm = async (payload) => {
    console.log('App.jsx: handleConfirm called with payload:', payload);
    if (!payload || !payload.type) {
      console.error('Invalid payload received:', payload);
      return;
    }

    try {
      setIsTyping(true);
      let response;
      
      switch (payload.type) {
        case 'wallet_transfer':
          if (!payload.receiver || !payload.amount) {
            throw new Error('Missing receiver or amount for wallet transfer');
          }
          response = await transferWallet(payload.receiver, payload.amount);
          break;
          
        case 'airtime_transfer':
          if (!payload.receiver || !payload.amount) {
            throw new Error('Missing receiver or amount for airtime transfer');
          }
          response = await transferAirtime(payload.receiver, payload.amount);
          break;
          
        case 'bundle_purchase': {
          const offerIdentifier = payload.offerId ?? payload.offer_id;
          if (!offerIdentifier) {
            throw new Error('Missing offerId for bundle purchase');
          }
          response = await purchaseBundle({ ...payload, offerId: offerIdentifier });
          break;
        }

        case 'add_beneficiary': {
          if (!payload.beneficiary) {
            throw new Error('Missing beneficiary details');
          }
          response = await addBeneficiary(payload.beneficiary);
          break;
        }
          
        default:
          throw new Error(`Unknown action type: ${payload.type}`);
      }

      console.log('API call successful:', response);
      
      // Add success response with appropriate message
      let successMessage = response.message;
      
      // Handle different response formats
      if (!successMessage) {
        switch (payload.type) {
          case 'add_beneficiary':
            successMessage = `Beneficiary added successfully! You now have ${response.beneficiaries?.length || 0} saved beneficiaries.`;
            break;
          default:
            successMessage = "Operation completed successfully!";
        }
      }
      
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: "assistant",
        text: successMessage
      }]);
    } catch (error) {
      console.error('Transaction error:', error);
      // Add error response
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: "assistant",
        text: error.response?.data?.detail || error.message || "Sorry, something went wrong with the transaction."
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleCancel = () => {
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: "assistant",
      text: "Transaction cancelled by user"
    }]);
    setPendingAction(null);
  };

  function quickAction(action) {
    const actions = {
      "check-balance": "Please check my balance",
      "renew-bundle": "Help me renew my data bundle",
      "report-issue": "I have a network issue",
    };
    if (actions[action]) sendMessage(actions[action]);
  }

  // Allow injection of test messages from browser console
  useEffect(() => {
    window.__simulateAssistant = (text) => {
      const clean = normalizeText(text);
      setMessages((m) => [...m, { id: Date.now(), role: "assistant", text: clean }]);
    };
    return () => {
      delete window.__simulateAssistant;
    };
  }, []);

  return (
  <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex justify-center items-start p-6">
      <div className="max-w-5xl w-full grid lg:grid-cols-2 gap-6">
        {/* Sidebar */}
  <aside className="space-y-6 self-start lg:sticky lg:top-6">
          <header className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg">
              <img src="/tobi-chat-head.77e59a6a.svg" alt="Tobi" width="64" height="64" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold">Agentic-Tobi</h1>
              <p className="text-sm text-slate-500">A Tobi-inspired assistant; agentic-ready demo.</p>
            </div>
          </header>

          <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <h2 className="font-medium">Quick Actions</h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button onClick={() => quickAction("check-balance")} className="p-3 rounded-lg hover:shadow-md border border-slate-100 text-left">
                <div className="text-sm font-semibold">Check balance</div>
                <div className="text-xs text-slate-500">View airtime & data</div>
              </button>
              <button onClick={() => quickAction("renew-bundle")} className="p-3 rounded-lg hover:shadow-md border border-slate-100 text-left">
                <div className="text-sm font-semibold">Renew bundle</div>
                <div className="text-xs text-slate-500">Top up or auto-renew</div>
              </button>
              <button onClick={() => quickAction("report-issue")} className="p-3 rounded-lg hover:shadow-md border border-slate-100 text-left">
                <div className="text-sm font-semibold">Report issue</div>
                <div className="text-xs text-slate-500">Network or billing issue</div>
              </button>
              <a href="#" className="p-3 rounded-lg hover:shadow-md border border-slate-100 text-left">
                <div className="text-sm font-semibold">Find stores</div>
                <div className="text-xs text-slate-500">Nearest Vodacom store</div>
              </a>
            </div>
          </section>

          <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <h2 className="font-medium">Recent topics</h2>
            <ul className="mt-3 space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-indigo-400 mt-2" />
                <div>
                  <div className="font-semibold">Bundle expiry earlier than expected</div>
                  <div className="text-xs text-slate-500">Diagnosis & fixes</div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-green-400 mt-2" />
                <div>
                  <div className="font-semibold">Billing discrepancy</div>
                  <div className="text-xs text-slate-500">Raise a dispute</div>
                </div>
              </li>
            </ul>
          </section>

          <footer className="text-xs text-slate-500">
            Agentic features: Tool-handoff, audit logs; integrate with n8n for orchestration.
          </footer>
        </aside>

        {/* Chat Section */}
        <main className="flex flex-col bg-gradient-to-b from-white to-slate-50 rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <img src="/tobi-chat-head.77e59a6a.svg" alt="Tobi" width="44" height="44" className="w-11 h-11 rounded-xl" />
              <div>
                <div className="font-semibold">Tobi</div>
                <div className="text-xs text-slate-500">Online; agentic mode</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setOpen((o) => !o)} className="px-3 py-1 rounded-full border border-slate-200 text-sm">
                {open ? "Hide" : "Open"}
              </button>
              <div className="text-xs text-slate-400">v0.1 • demo</div>
            </div>
          </div>

          <div className="p-6 flex-1 overflow-auto" style={{ minHeight: 320 }}>
            <div className="space-y-4">
              {messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  role={m.role}
                  text={m.text}
                  onConfirm={handleConfirm}
                  onCancel={handleCancel}
                />
              ))}
              {isTyping && (
                <div className="max-w-xl ml-0">
                  <div className="bg-white border border-slate-100 inline-block rounded-2xl px-4 py-3 shadow-sm">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="px-6 py-4 border-t border-slate-100 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-3"
            >
              <input
                aria-label="Message input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-300"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium">Send</button>
            </form>
            <div className="mt-3 flex gap-3 text-xs text-slate-500">
              <div className="inline-flex items-center gap-2">
                Quick tips: <span className="font-medium text-slate-700">Try: "Why did my bundle end early?"</span>
              </div>
            </div>
          </div>
        </main>
      </div>

      <div className="fixed right-8 bottom-8">
        <button
          onClick={() => setOpen((o) => !o)}
          className="w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transform hover:scale-105 transition-transform"
          aria-label="Toggle Domo chat"
        >
          <img src="/tobi-chat-head.77e59a6a.svg" alt="Tobi" width="56" height="56" className="w-14 h-14 rounded-full" />
        </button>
      </div>
    </div>
  );
}
