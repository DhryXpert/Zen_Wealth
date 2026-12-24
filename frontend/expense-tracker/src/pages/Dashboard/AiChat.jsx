import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import {
  LuBot,
  LuUser,
  LuSend,
  LuTrash2,
  LuSparkles,
  LuMessageSquare,
  LuCopy,
  LuCheck,
  LuRefreshCw,
} from "react-icons/lu";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const createMessageId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

const INITIAL_GREETING = {
  id: "initial-greeting",
  role: "assistant",
  content:
    "Hello! I'm **Zen Wealth AI**, your personal financial assistant. Ask me about your spending patterns, how to save more, or insights from your recent transactions.",
};

const MAX_SYNC_BATCHES = 20;

const AiChat = () => {
  const [messages, setMessages] = useState([INITIAL_GREETING]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);
  const isSynced = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    if (isSynced.current) return;
    isSynced.current = true;

    let isMounted = true;

    const runSync = async () => {
      setIsSyncing(true);
      try {
        let remaining = 1;
        let batches = 0;
        while (remaining > 0 && batches < MAX_SYNC_BATCHES && isMounted) {
          batches += 1;
          const response = await axiosInstance.post(
            API_PATHS.CHAT.SYNC,
            {},
            { timeout: 30000 },
          );
          remaining = response.data?.remaining ?? 0;
          if ((response.data?.synced ?? 0) === 0) {
            break;
          }
        }
      } catch (error) {
        console.error("Sync error:", error);
      } finally {
        if (isMounted) {
          setIsSyncing(false);
        }
      }
    };

    runSync();

    return () => {
      isMounted = false;
    };
  }, []);

  const sendQuery = useCallback(
    async (rawText, existingMessages) => {
      const trimmed = rawText.trim();
      if (!trimmed || isTyping) return;

      const userMessage = {
        id: createMessageId(),
        role: "user",
        content: trimmed,
      };
      const updatedMessages = [...existingMessages, userMessage];
      setMessages(updatedMessages);
      setInput("");
      setIsTyping(true);

      try {
        const historyToSend = updatedMessages
          .slice(1, -1)
          .filter((msg) => !msg.isError)
          .map(({ role, content }) => ({ role, content }));

        const response = await axiosInstance.post(
          API_PATHS.CHAT.SEND_MESSAGE,
          {
            message: trimmed,
            history: historyToSend,
          },
          { timeout: 30000 },
        );

        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId(),
            role: "assistant",
            content: response.data.reply,
          },
        ]);
      } catch (error) {
        const errorMsg =
          error.code === "ECONNABORTED"
            ? "Response timed out. Please try again."
            : error.response?.data?.message ||
              "Something went wrong. Please try again.";

        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId(),
            role: "assistant",
            content: errorMsg,
            isError: true,
            retryText: trimmed,
          },
        ]);
      } finally {
        setIsTyping(false);
      }
    },
    [isTyping],
  );

  const handleSend = () => {
    sendQuery(input, messages);
  };

  const handleRetry = (failedMsg) => {
    if (!failedMsg?.retryText || isTyping) return;
    const withoutFailed = messages.filter((m) => m.id !== failedMsg.id);
    sendQuery(failedMsg.retryText, withoutFailed);
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2000);
    } catch {
      // Clipboard write unavailable
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: createMessageId(),
        role: "assistant",
        content: "Chat cleared. What else can I help you with?",
      },
    ]);
  };

  const suggestions = [
    "Analyze my spending this month",
    "How can I save more?",
    "Show my biggest expenses",
    "Summarize my income vs expenses",
  ];

  return (
    <DashboardLayout activeMenu="Talk with AI">
      <div className="flex flex-col h-[calc(100vh-61px)] -mx-4 md:-mx-6 bg-[var(--surface-card)]">
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 md:px-8 py-4 border-b border-[var(--border-default)] bg-[var(--surface-card)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center text-primary border border-violet-200 dark:border-violet-500/30 shadow-sm">
                <LuBot size={22} />
              </div>
              <div>
                <h2 className="text-base md:text-lg font-semibold text-[var(--text-main)] leading-none">
                  AI Assistant
                </h2>
                <div className="flex items-center gap-1.5 mt-1">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isSyncing
                        ? "bg-amber-400 animate-pulse"
                        : "bg-emerald-500 animate-pulse"
                    }`}
                  />
                  <span className="text-xs text-[var(--text-muted)] font-medium">
                    {isSyncing
                      ? "Indexing recent transactions..."
                      : "Online & Ready to help"}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={clearChat}
              className="p-2.5 text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all duration-200 cursor-pointer"
              title="Clear Chat"
              aria-label="Clear Chat"
            >
              <LuTrash2 size={20} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-4 py-6 md:p-8 space-y-6 bg-[var(--surface-page)]/40">
            <div className="max-w-4xl mx-auto w-full space-y-6">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  } items-start gap-3`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center text-primary shrink-0 border border-violet-200 dark:border-violet-500/30 shadow-sm">
                      <LuBot size={16} />
                    </div>
                  )}

                  <div
                    className={`group relative max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3.5 text-sm shadow-sm ${
                      msg.role === "user"
                        ? "bg-primary text-white rounded-tr-none"
                        : msg.isError
                          ? "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-500/30 rounded-tl-none"
                          : "bg-[var(--surface-card)] text-[var(--text-secondary)] border border-[var(--border-default)] rounded-tl-none"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </p>
                    ) : (
                      <div className="prose prose-sm dark:prose-invert max-w-none leading-relaxed break-words [&>p]:my-1.5 [&>ul]:my-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:my-2 [&>ol]:list-decimal [&>ol]:pl-5 [&>h1]:text-base [&>h2]:text-sm [&>h3]:text-sm [&_strong]:text-[var(--text-main)] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-[var(--surface-subtle)] [&_table]:w-full [&_table]:border-collapse [&_th]:text-left [&_th]:p-1.5 [&_th]:border-b [&_th]:border-[var(--border-default)] [&_td]:p-1.5 [&_td]:border-b [&_td]:border-[var(--border-default)]">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    )}

                    {msg.role === "assistant" && (
                      <div className="flex items-center gap-2 mt-2 pt-1.5 border-t border-[var(--border-default)]/60">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-primary transition-colors cursor-pointer"
                          aria-label="Copy response"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <LuCheck size={12} className="text-emerald-500" />
                              Copied
                            </>
                          ) : (
                            <>
                              <LuCopy size={12} />
                              Copy
                            </>
                          )}
                        </button>

                        {msg.isError && msg.retryText && (
                          <button
                            type="button"
                            onClick={() => handleRetry(msg)}
                            disabled={isTyping}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 dark:text-red-300 hover:underline cursor-pointer ml-2 disabled:opacity-50"
                          >
                            <LuRefreshCw size={12} />
                            Retry
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div className="w-8 h-8 rounded-full bg-[var(--surface-subtle)] flex items-center justify-center text-[var(--text-muted)] shrink-0 border border-[var(--border-default)] shadow-sm">
                      <LuUser size={16} />
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center text-primary shrink-0 border border-violet-200 dark:border-violet-500/30 shadow-sm">
                    <LuBot size={16} />
                  </div>
                  <div className="bg-[var(--surface-card)] border border-[var(--border-default)] rounded-2xl rounded-tl-none px-5 py-3 shadow-sm flex gap-1.5">
                    <span className="w-1.5 h-1.5 bg-[var(--text-muted)] rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-[var(--text-muted)] rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-[var(--text-muted)] rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="p-4 md:p-6 bg-[var(--surface-card)] border-t border-[var(--border-default)]">
            {messages.length < 3 && (
              <div className="flex flex-wrap gap-2 mb-4 justify-center">
                {suggestions.map((sug) => (
                  <button
                    type="button"
                    key={sug}
                    disabled={isTyping}
                    onClick={() => sendQuery(sug, messages)}
                    className="flex items-center gap-2 px-4 py-2 bg-[var(--surface-muted)] text-[var(--text-secondary)] text-xs font-medium rounded-full border border-[var(--border-default)] hover:border-primary hover:text-primary hover:bg-violet-500/10 transition-all duration-200 cursor-pointer disabled:opacity-50"
                  >
                    <LuSparkles size={12} className="text-primary" />
                    {sug}
                  </button>
                ))}
              </div>
            )}

            <div className="max-w-4xl mx-auto w-full">
              <div className="relative flex items-center gap-3 group">
                <div className="relative flex-1">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-primary transition-colors">
                    <LuMessageSquare size={18} />
                  </div>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Ask me anything about your finances..."
                    disabled={isTyping}
                    className="w-full pl-11 pr-4 py-3.5 bg-[var(--surface-subtle)] border border-[var(--border-default)] rounded-2xl text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-primary focus:ring-4 focus:ring-violet-500/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  aria-label="Send message"
                  className={`p-3.5 rounded-2xl transition-all duration-200 shadow-md ${
                    input.trim() && !isTyping
                      ? "bg-primary text-white hover:bg-violet-600 cursor-pointer"
                      : "bg-[var(--surface-subtle)] text-[var(--text-muted)] cursor-not-allowed"
                  }`}
                >
                  <LuSend size={20} />
                </button>
              </div>
            </div>

            <p className="text-[10px] text-center text-[var(--text-muted)] mt-3 font-medium tracking-wide">
              POWERED BY ZEN WEALTH AI • GROUNDED IN YOUR TRANSACTIONS
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AiChat;
