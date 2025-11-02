import React, { useState } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";

const MessageBubble = ({ role, text, onConfirm, onCancel }) => {
  const isUser = role === "user";
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  let content = "";
  let action = null;
  let actionType = null;

  if (typeof text === "string") {
    try {
      const parsed = JSON.parse(text);
      content = parsed.text || text;
      action = parsed.action || null;
      actionType = parsed.type || null;
    } catch (error) {
      content = text;
    }
  } else if (text && typeof text === "object") {
    content = text.text || String(text);
    action = text.action || null;
    actionType = text.type || null;
  } else {
    content = String(text || "");
  }

  // Render markdown content for assistant messages
  const renderContent = () => {
    if (isUser) {
      return content;
    }
    
    // For assistant messages, render markdown
    try {
      const html = marked.parse(content, { 
        gfm: true, 
        breaks: true 
      });
      return DOMPurify.sanitize(html);
    } catch (error) {
      console.error('Markdown parsing error:', error);
      return content;
    }
  };

  // Validate if all required data is present for the action
  const validateActionPayload = () => {
    if (!action?.payload) return false;
    
    const payload = action.payload;
    const type = payload.type || actionType;
    
    switch (type) {
      case 'wallet_transfer':
      case 'airtime_transfer':
        return payload.receiver && payload.amount && typeof payload.amount === 'number';
      
      case 'bundle_purchase':
        return (payload.offerId || payload.offer_id);
      
      case 'add_beneficiary':
        return payload.beneficiary && payload.beneficiary.msisdn && payload.beneficiary.name;
      
      default:
        return false;
    }
  };

  const isActionValid = validateActionPayload();

  const handleConfirmClick = async () => {
  const payload = action?.payload ? { ...action.payload } : null;
  const mergedPayload = payload ? { ...payload, type: payload.type || actionType } : null;

    if (!mergedPayload?.type) {
      setError("Invalid action payload");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      await onConfirm(mergedPayload);
    } catch (err) {
      console.error('Action error:', err);
      setError(err.message || "Transaction failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: isUser ? "flex-end" : "flex-start",
        marginBottom: "8px",
        maxWidth: "100%"
      }}
    >
      <div
        style={{
          backgroundColor: isUser ? "#007bff" : "#e5e5ea",
          color: isUser ? "white" : "black",
          borderRadius: "12px",
          padding: "10px 14px",
          marginBottom: (action && isActionValid) ? "8px" : "0",
          whiteSpace: isUser ? "pre-wrap" : "normal"
        }}
      >
        {isUser ? (
          content
        ) : (
          <div dangerouslySetInnerHTML={{ __html: renderContent() }} />
        )}
      </div>
      
      {action && isActionValid && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "4px" }}>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={handleConfirmClick}
              disabled={isLoading}
              style={{
                backgroundColor: isLoading ? "#cccccc" : "#28a745",
                color: "white",
                border: "none",
                borderRadius: "6px",
                padding: "6px 12px",
                cursor: isLoading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "4px"
              }}
            >
              {isLoading ? "Processing..." : action.confirm_label}
            </button>
            <button
              onClick={onCancel}
              disabled={isLoading}
              style={{
                backgroundColor: isLoading ? "#cccccc" : "#dc3545",
                color: "white",
                border: "none",
                borderRadius: "6px",
                padding: "6px 12px",
                cursor: isLoading ? "not-allowed" : "pointer"
              }}
            >
              {action.cancel_label}
            </button>
          </div>
          {error && (
            <div style={{
              color: "#dc3545",
              fontSize: "14px",
              marginTop: "4px"
            }}>
              {error}
            </div>
          )}
        </div>
      )}

      {action && !isActionValid && (
        <div style={{
          color: "#dc3545",
          fontSize: "14px",
          marginTop: "4px",
          fontStyle: "italic"
        }}>
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
