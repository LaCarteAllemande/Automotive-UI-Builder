"use client";

import { useEffect, useRef, useState } from "react";
import { UIMessage } from "@ai-sdk/react";
import ReactMarkdown from "react-markdown";

interface ChatMessagesProps {
  messages: UIMessage[];
  isLoading: boolean;
}

type ToolPartState = "input-streaming" | "input-available" | "output-available" | "output-error";

interface ToolPart {
  type: string;
  toolCallId: string;
  input?: Record<string, unknown>;
  state: ToolPartState;
  output?: { success?: boolean; message?: string } | unknown;
  errorText?: string;
}

interface TextPart {
  type: "text";
  text: string;
}

interface ReasoningPart {
  type: "reasoning";
  text: string;
}

type MessagePart = TextPart | ToolPart | ReasoningPart;

const toolDisplayNames: Record<string, string> = {
  listComponents: "List components",
  viewGrid: "View grid",
  placeComponent: "Place component",
  removeComponent: "Remove component",
  moveComponent: "Move component",
};

function getToolNameFromType(type: string): string {
  // type is like "tool-placeComponent", extract "placeComponent"
  return type.startsWith("tool-") ? type.slice(5) : type;
}

function ToolCallBubble({ toolPart }: { toolPart: ToolPart }) {
  const toolName = getToolNameFromType(toolPart.type);
  const displayName = toolDisplayNames[toolName] || toolName;
  const isComplete = toolPart.state === "output-available";
  const hasError = toolPart.state === "output-error";
  const result = toolPart.output as { success?: boolean; message?: string } | undefined;

  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] rounded-lg px-3 py-2 bg-gray-800/30 border border-cyan-500/20">
        <div className="flex items-center gap-2 text-xs">
          {hasError ? (
            <span className="w-2 h-2 bg-red-400 rounded-full flex-shrink-0" />
          ) : !isComplete ? (
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse flex-shrink-0" />
          ) : result?.success === false ? (
            <span className="w-2 h-2 bg-yellow-400 rounded-full flex-shrink-0" />
          ) : (
            <span className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0" />
          )}
          <span className="text-cyan-300 font-medium">{displayName}</span>
        </div>
        {hasError && toolPart.errorText && (
          <div className="mt-1 text-red-400 text-xs pl-4">
            {toolPart.errorText}
          </div>
        )}
        {isComplete && result?.message && (
          <div className="mt-1 text-gray-400 text-xs pl-4">
            {result.message}
          </div>
        )}
      </div>
    </div>
  );
}

function ReasoningBubble({ text }: { text: string }) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Truncate reasoning for preview
  const previewLength = 100;
  const isLong = text.length > previewLength;
  const previewText = isLong ? text.slice(0, previewLength) + "..." : text;

  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] rounded-lg px-3 py-2 bg-purple-900/20 border border-purple-500/30">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 text-xs text-purple-300 hover:text-purple-200 transition-colors w-full text-left"
        >
          <svg
            className={`w-3 h-3 transition-transform ${isExpanded ? "rotate-90" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="font-medium">Thinking</span>
          {!isExpanded && isLong && (
            <span className="text-purple-400/60 truncate flex-1">{previewText}</span>
          )}
        </button>
        {isExpanded && (
          <div className="mt-2 text-xs text-purple-200/80 pl-5 whitespace-pre-wrap">
            {text}
          </div>
        )}
      </div>
    </div>
  );
}

function TextBubble({ text, role }: { text: string; role: string }) {
  return (
    <div className={`flex ${role === "user" ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-lg px-3 py-2 ${
          role === "user"
            ? "bg-cyan-600/30 text-white"
            : "bg-gray-800/50 text-gray-100"
        }`}
      >
        <div className="text-sm prose prose-sm prose-invert max-w-none prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0 prose-headings:my-2 prose-pre:my-2 prose-pre:bg-gray-900/50 prose-code:text-cyan-300 prose-code:before:content-none prose-code:after:content-none">
          <ReactMarkdown>{text}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

function isToolPart(part: MessagePart): part is ToolPart {
  return part.type.startsWith("tool-");
}

function isTextPart(part: MessagePart): part is TextPart {
  return part.type === "text";
}

function isReasoningPart(part: MessagePart): part is ReasoningPart {
  return part.type === "reasoning";
}

// Group consecutive text parts and render parts in order
function renderMessageParts(message: UIMessage) {
  const elements: React.ReactNode[] = [];
  let currentTextGroup: string[] = [];
  let keyIndex = 0;

  const flushTextGroup = () => {
    if (currentTextGroup.length > 0) {
      const text = currentTextGroup.join("");
      if (text.trim()) {
        elements.push(
          <TextBubble key={`${message.id}-text-${keyIndex++}`} text={text} role={message.role} />
        );
      }
      currentTextGroup = [];
    }
  };

  for (const part of message.parts) {
    if (isTextPart(part as MessagePart)) {
      currentTextGroup.push((part as TextPart).text);
    } else if (isReasoningPart(part as MessagePart)) {
      flushTextGroup();
      const reasoningPart = part as ReasoningPart;
      elements.push(
        <ReasoningBubble key={`${message.id}-reasoning-${keyIndex++}`} text={reasoningPart.text} />
      );
    } else if (isToolPart(part as MessagePart)) {
      flushTextGroup();
      const toolPart = part as unknown as ToolPart;
      elements.push(
        <ToolCallBubble key={`${message.id}-tool-${toolPart.toolCallId}`} toolPart={toolPart} />
      );
    }
  }

  flushTextGroup();

  return elements;
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      {messages.length === 0 && (
        <div className="text-gray-500 text-sm text-center mt-8">
          <p>Ask me to help configure your dashboard.</p>
          <p className="mt-2 text-xs">Try: &quot;Show me the current layout&quot; or &quot;Add the speedometer to the center&quot;</p>
        </div>
      )}

      {messages.map((message) => (
        <div key={message.id} className="space-y-2">
          {renderMessageParts(message)}
        </div>
      ))}

      {isLoading && messages[messages.length - 1]?.role === "user" && (
        <div className="flex justify-start">
          <div className="bg-gray-800/50 rounded-lg px-3 py-2">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}
