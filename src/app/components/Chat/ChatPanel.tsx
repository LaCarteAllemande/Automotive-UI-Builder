"use client";

import { useState, useMemo } from "react";
import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithToolCalls,
} from "ai";
import { ChatMessages } from "./ChatMessages";
import { ChatInput } from "./ChatInput";
import { useLayoutActions } from "../../contexts/LayoutActionsContext";

export function ChatPanel() {
  const [isOpen, setIsOpen] = useState(true);
  const [input, setInput] = useState("");
  const { placeComponent, removeComponent, moveComponent, getGridState, paletteItems } = useLayoutActions();

  const transport = useMemo(() => new DefaultChatTransport({
    api: "/api/chat",
    body: () => ({
      gridState: getGridState(),
      paletteItems: paletteItems.map(item => ({
        id: item.id,
        label: item.label,
        maxW: item.maxW,
        maxH: item.maxH,
        inUse: item.inUse,
      })),
    }),
  }), [getGridState, paletteItems]);

  const { messages, sendMessage, addToolOutput, setMessages, status } = useChat({
    transport,
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    async onToolCall({ toolCall }) {
      // Check if it's a dynamic tool first for proper type narrowing
      if (toolCall.dynamic) {
        return;
      }

      const input = toolCall.input as Record<string, unknown>;

      switch (toolCall.toolName) {
        case "placeComponent": {
          const success = placeComponent(
            input.componentId as string,
            input.row as number,
            input.col as number
          );
          // No await - avoids potential deadlocks
          addToolOutput({
            tool: "placeComponent",
            toolCallId: toolCall.toolCallId,
            output: {
              success,
              message: success
                ? `Placed ${input.componentId} at row ${input.row}, column ${input.col}`
                : `Failed to place ${input.componentId} at row ${input.row}, column ${input.col}`,
            },
          });
          break;
        }
        case "removeComponent": {
          const success = removeComponent(
            input.row as number,
            input.col as number
          );
          addToolOutput({
            tool: "removeComponent",
            toolCallId: toolCall.toolCallId,
            output: {
              success,
              message: success
                ? `Removed component at row ${input.row}, column ${input.col}`
                : `No component found at row ${input.row}, column ${input.col}`,
            },
          });
          break;
        }
        case "moveComponent": {
          const success = moveComponent(
            input.fromRow as number,
            input.fromCol as number,
            input.toRow as number,
            input.toCol as number
          );
          addToolOutput({
            tool: "moveComponent",
            toolCallId: toolCall.toolCallId,
            output: {
              success,
              message: success
                ? `Moved component from (${input.fromRow}, ${input.fromCol}) to (${input.toRow}, ${input.toCol})`
                : `Failed to move component from (${input.fromRow}, ${input.fromCol}) to (${input.toRow}, ${input.toCol})`,
            },
          });
          break;
        }
      }
    },
  });

  const isLoading = status === "submitted" || status === "streaming";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const message = input;
    setInput("");
    await sendMessage({ text: message });
  };

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(prev => !prev)}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-50 bg-gray-900/80 backdrop-blur-sm border border-cyan-200/20 border-r-0 rounded-l-lg px-2 py-4 transition-all duration-300 hover:bg-gray-800/80"
        style={{ right: isOpen ? "350px" : "0" }}
      >
        <svg
          className={`w-5 h-5 text-cyan-400 transition-transform duration-300 ${isOpen ? "" : "rotate-180"}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Chat panel */}
      <div
        className={`fixed top-0 right-0 h-full w-[350px] bg-gray-900/50 backdrop-blur-sm border-l border-cyan-200/10 flex flex-col z-40 transition-transform duration-500 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-cyan-200/10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              AI Assistant
            </h2>
            <button
              onClick={() => setMessages([])}
              disabled={messages.length === 0 || isLoading}
              className="p-1.5 rounded-md text-gray-400 hover:text-cyan-400 hover:bg-gray-800/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="New chat"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1">Configure your dashboard with natural language</p>
        </div>

        {/* Messages */}
        <ChatMessages messages={messages} isLoading={isLoading} />

        {/* Input */}
        <ChatInput
          input={input}
          setInput={setInput}
          handleSubmit={handleSubmit}
          isLoading={isLoading}
        />
      </div>
    </>
  );
}
