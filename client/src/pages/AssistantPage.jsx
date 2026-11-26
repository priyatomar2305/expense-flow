import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getToken = () =>
  localStorage.getItem("expenseflow_token") ||
  localStorage.getItem("authToken");

const getErrorMessage = (data, fallback) =>
  data?.message || data?.error || fallback;

async function apiRequest(endpoint, body) {
  const token = getToken();

  if (!token) {
    throw new Error("Your session has expired. Please log in again.");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      getErrorMessage(data, "Something went wrong. Please try again."),
    );
  }

  return data;
}

function MarkdownContent({ content }) {
  return (
    <div className="markdown-content min-w-0 break-words text-sm leading-7 text-gray-700">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-3 mt-5 text-xl font-semibold text-gray-900">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-2 mt-5 text-lg font-semibold text-gray-900">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-4 text-base font-semibold text-gray-900">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
          ul: ({ children }) => (
            <ul className="mb-4 ml-5 list-disc space-y-2">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-4 ml-5 list-decimal space-y-2">{children}</ol>
          ),
          li: ({ children }) => <li className="pl-1">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-gray-900">{children}</strong>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-3 border-l-4 border-green-500 pl-4 text-gray-600">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-lg border border-gray-200">
              <table className="w-full min-w-[400px] border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b border-gray-200 bg-gray-50 px-4 py-3 font-semibold text-gray-800">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-gray-100 px-4 py-3">{children}</td>
          ),
          code: ({ children }) => (
            <code className="rounded bg-gray-100 px-1.5 py-1 text-xs text-green-800">
              {children}
            </code>
          ),
        }}
      >
        {content || ""}
      </ReactMarkdown>
    </div>
  );
}

function LoadingIndicator() {
  return (
    <div className="flex items-center gap-3 py-5 text-sm text-gray-500">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-green-600 border-t-transparent" />
      Analyzing your financial data...
    </div>
  );
}

export default function AssistantPage() {
  const [activeTab, setActiveTab] = useState("insights");

  const [insights, setInsights] = useState("");
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState("");

  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  const chatEndRef = useRef(null);

  const loadInsights = useCallback(async () => {
    try {
      setInsightsLoading(true);
      setInsightsError("");

      const data = await apiRequest("/ai/insights", {});

      const result =
        data?.insights ?? data?.data?.insights ?? data?.message ?? "";

      if (typeof result !== "string" || !result.trim()) {
        throw new Error("The AI returned an empty insights response.");
      }

      setInsights(result);
    } catch (error) {
      setInsightsError(error.message || "Unable to load spending insights.");
    } finally {
      setInsightsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInsights();
  }, [loadInsights]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, chatLoading]);

  const sendMessage = async (event) => {
    event.preventDefault();

    const userQuestion = question.trim();

    if (!userQuestion || chatLoading) return;

    setChatError("");
    setQuestion("");

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: userQuestion,
      },
    ]);

    try {
      setChatLoading(true);

      const data = await apiRequest("/ai/chat", {
        question: userQuestion,
      });

      const answer =
        data?.answer ??
        data?.response ??
        data?.message ??
        data?.data?.answer ??
        "";

      if (typeof answer !== "string" || !answer.trim()) {
        throw new Error("The AI returned an empty response.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: answer,
        },
      ]);
    } catch (error) {
      setChatError(error.message || "Unable to get an AI response.");
    } finally {
      setChatLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setChatError("");
  };

  const suggestedQuestions = [
    "How much did I spend this month?",
    "Which category has the highest expenses?",
    "How much did I spend on food?",
    "Compare my expenses with last month.",
  ];

  return (
    <div className="min-h-screen bg-[#F7F8F6] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Page Header */}
        <div className="mb-7">
          <div className="mb-2 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF3ED] text-lg">
              ✦
            </span>
            <span className="text-sm font-medium text-[#287A57]">
              ExpenseFlow AI
            </span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-[#202923] sm:text-3xl">
            AI Financial Assistant
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#778078]">
            Understand your spending patterns and get useful answers about your
            personal finances.
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2 border-b border-[#E5E9E5]">
          <button
            type="button"
            onClick={() => setActiveTab("insights")}
            className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
              activeTab === "insights"
                ? "border-[#287A57] text-[#287A57]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Spending Insights
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("chat")}
            className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
              activeTab === "chat"
                ? "border-[#287A57] text-[#287A57]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Finance Chat
          </button>
        </div>

        {/* Spending Insights */}
        {activeTab === "insights" && (
          <section className="rounded-xl border border-[#E5E9E5] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E9E5] px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-semibold text-[#202923]">
                  Your Spending Analysis
                </h2>
                <p className="mt-1 text-xs text-[#778078]">
                  Based on your recorded transactions
                </p>
              </div>

              <button
                type="button"
                onClick={loadInsights}
                disabled={insightsLoading}
                className="rounded-lg border border-[#DCE5DE] px-4 py-2 text-sm font-medium text-[#287A57] transition hover:bg-[#EAF3ED] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {insightsLoading ? "Analyzing..." : "↻ Refresh"}
              </button>
            </div>

            <div className="p-5 sm:p-6">
              {insightsLoading && !insights && <LoadingIndicator />}

              {insightsError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                  <p className="text-sm text-red-700">{insightsError}</p>

                  <button
                    type="button"
                    onClick={loadInsights}
                    className="mt-3 text-sm font-semibold text-red-700 underline"
                  >
                    Try again
                  </button>
                </div>
              )}

              {insights && (
                <>
                  {insightsLoading && (
                    <p className="mb-4 text-xs text-gray-500">
                      Refreshing your analysis...
                    </p>
                  )}

                  <MarkdownContent content={insights} />
                </>
              )}

              {!insightsLoading && !insightsError && !insights && (
                <p className="text-sm text-gray-500">
                  No insights are available yet. Add some transactions and try
                  again.
                </p>
              )}
            </div>
          </section>
        )}

        {/* Finance Chat */}
        {activeTab === "chat" && (
          <section className="overflow-hidden rounded-xl border border-[#E5E9E5] bg-white">
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-[#E5E9E5] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF3ED] text-lg text-[#287A57]">
                  ✦
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-[#202923]">
                    ExpenseFlow Assistant
                  </h2>
                  <p className="mt-1 text-xs text-[#778078]">
                    Ask about your transactions
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={clearChat}
                className="text-xs font-medium text-gray-500 hover:text-red-600"
              >
                Clear chat
              </button>
            </div>

            {/* Chat Messages */}
            <div className="min-h-[350px] max-h-[520px] space-y-5 overflow-y-auto bg-[#FCFDFC] p-4 sm:p-6">
              {messages.length === 0 && (
                <div className="mx-auto max-w-lg py-8 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF3ED] text-2xl text-[#287A57]">
                    ✦
                  </div>

                  <h3 className="text-lg font-semibold text-[#202923]">
                    How can I help with your finances?
                  </h3>

                  <p className="mt-2 text-sm text-[#778078]">
                    Ask questions about your income, expenses or spending
                    patterns.
                  </p>

                  <div className="mt-6 grid gap-2 text-left sm:grid-cols-2">
                    {suggestedQuestions.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setQuestion(item)}
                        className="rounded-lg border border-[#E5E9E5] bg-white p-3 text-sm text-gray-600 transition hover:border-[#287A57] hover:bg-[#EAF3ED]"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-xl px-4 py-3 sm:max-w-[80%] ${
                      message.role === "user"
                        ? "bg-[#287A57] text-white"
                        : "border border-[#E5E9E5] bg-white"
                    }`}
                  >
                    {message.role === "user" ? (
                      <p className="whitespace-pre-wrap text-sm leading-6">
                        {message.content}
                      </p>
                    ) : (
                      <MarkdownContent content={message.content} />
                    )}
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="flex justify-start">
                  <div className="rounded-xl border border-[#E5E9E5] bg-white px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-green-600 border-t-transparent" />
                      Thinking...
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Chat Error */}
            {chatError && (
              <div className="border-t border-red-100 bg-red-50 px-5 py-3">
                <p className="text-sm text-red-700">{chatError}</p>
              </div>
            )}

            {/* Chat Input */}
            <form
              onSubmit={sendMessage}
              className="border-t border-[#E5E9E5] p-4 sm:p-5"
            >
              <div className="flex items-end gap-3">
                <textarea
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      sendMessage(event);
                    }
                  }}
                  rows={1}
                  maxLength={1000}
                  placeholder="Ask something about your finances..."
                  disabled={chatLoading}
                  className="max-h-32 min-h-12 flex-1 resize-y rounded-lg border border-[#E5E9E5] bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#287A57] focus:ring-2 focus:ring-[#287A57]/10 disabled:bg-gray-50"
                />

                <button
                  type="submit"
                  disabled={!question.trim() || chatLoading}
                  className="flex h-12 shrink-0 items-center justify-center rounded-lg bg-[#287A57] px-5 text-sm font-medium text-white transition hover:bg-[#206647] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {chatLoading ? "..." : "Send"}
                </button>
              </div>

              <p className="mt-2 text-xs text-[#778078]">
                Your questions are processed independently. Chat history is not
                saved.
              </p>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}



// import { useEffect, useState } from "react";
// import { Sparkles, Send, RefreshCw, MessageCircle } from "lucide-react";
// import api, { getErrorMessage } from "../lib/api";

// export default function AssistantPage() {
//   const [insights, setInsights] = useState("");
//   const [summary, setSummary] = useState(null);
//   const [loadingInsights, setLoadingInsights] = useState(false);
//   const [question, setQuestion] = useState("");
//   const [answer, setAnswer] = useState("");
//   const [verified, setVerified] = useState(null);
//   const [chatLoading, setChatLoading] = useState(false);
//   const [error, setError] = useState("");
//   async function loadInsights() {
//     setLoadingInsights(true);
//     setError("");
//     try {
//       const { data } = await api.post("/ai/insights");
//       setInsights(data.data.insights);
//       setSummary(data.data.summary);
//     } catch (e) {
//       setError(getErrorMessage(e));
//     } finally {
//       setLoadingInsights(false);
//     }
//   }
//   useEffect(() => {
//     loadInsights();
//   }, []);
//   async function ask(e) {
//     e.preventDefault();
//     if (question.trim().length < 3) return;
//     setChatLoading(true);
//     setError("");
//     setAnswer("");
//     setVerified(null);
//     try {
//       const { data } = await api.post("/ai/chat", { question });
//       setAnswer(data.data.answer);
//       setVerified(data.data.verifiedData);
//       setQuestion("");
//     } catch (e) {
//       setError(getErrorMessage(e));
//     } finally {
//       setChatLoading(false);
//     }
//   }
//   return (
//     <div className="space-y-6">
//       <div>
//         <p className="text-sm text-[#778078]">
//           Personal observations based on your recorded activity
//         </p>
//         <h2 className="mt-1 text-2xl font-semibold">AI Assistant</h2>
//       </div>
//       {error && (
//         <p className="rounded-lg border border-[#f0d7d5] bg-white p-3 text-sm text-[#c45a54]">
//           {error}
//         </p>
//       )}
//       <section className="rounded-xl border border-[#e5e9e5] bg-white p-5 md:p-6">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div className="flex items-center gap-3">
//             <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#eaf3ed] text-[#287a57]">
//               <Sparkles size={20} />
//             </span>
//             <div>
//               <h3 className="font-semibold">Spending insights</h3>
//               <p className="mt-0.5 text-xs text-[#89928b]">
//                 A monthly look at your spending patterns
//               </p>
//             </div>
//           </div>
//           <button
//             onClick={loadInsights}
//             disabled={loadingInsights}
//             className="inline-flex items-center gap-2 rounded-lg border border-[#dfe5df] px-3 py-2 text-sm text-[#526057] disabled:opacity-50"
//           >
//             <RefreshCw
//               size={15}
//               className={loadingInsights ? "animate-spin" : ""}
//             />{" "}
//             Refresh
//           </button>
//         </div>
//         {loadingInsights ? (
//           <p className="py-8 text-sm text-[#89928b]">
//             Reviewing your transactions…
//           </p>
//         ) : (
//           <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-[#526057]">
//             {insights || "Insights will appear here once available."}
//           </div>
//         )}
//         {summary && (
//           <div className="mt-5 grid gap-3 border-t border-[#edf0ed] pt-4 sm:grid-cols-3">
//             <div>
//               <p className="text-xs text-[#89928b]">This month's expenses</p>
//               <p className="mt-1 font-semibold">
//                 ₹{Number(summary.expenseTotal || 0).toLocaleString("en-IN")}
//               </p>
//             </div>
//             <div>
//               <p className="text-xs text-[#89928b]">Transactions</p>
//               <p className="mt-1 font-semibold">{summary.transactionCount}</p>
//             </div>
//             <div>
//               <p className="text-xs text-[#89928b]">Top category</p>
//               <p className="mt-1 font-semibold">
//                 {summary.highestSpendingCategory?.category || "Not enough data"}
//               </p>
//             </div>
//           </div>
//         )}
//       </section>
//       <section className="rounded-xl border border-[#e5e9e5] bg-white p-5 md:p-6">
//         <div className="flex items-center gap-3">
//           <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#eef1ef] text-[#526057]">
//             <MessageCircle size={19} />
//           </span>
//           <div>
//             <h3 className="font-semibold">Ask about your finances</h3>
//             <p className="mt-0.5 text-xs text-[#89928b]">
//               Ask a question about your recorded income or expenses.
//             </p>
//           </div>
//         </div>
//         <div className="mt-5 rounded-lg bg-[#f7f8f6] p-4">
//           <p className="mb-2 text-xs font-semibold text-[#89928b]">
//             TRY ASKING
//           </p>
//           <div className="flex flex-wrap gap-2">
//             {[
//               "How much did I spend this month?",
//               "Which category has the highest expenses?",
//               "How much income did I receive last month?",
//             ].map((q) => (
//               <button
//                 key={q}
//                 onClick={() => setQuestion(q)}
//                 className="rounded-full border border-[#dfe5df] bg-white px-3 py-1.5 text-left text-xs text-[#526057] hover:border-[#287a57]"
//               >
//                 {q}
//               </button>
//             ))}
//           </div>
//         </div>
//         <form onSubmit={ask} className="mt-4 flex gap-2">
//           <input
//             value={question}
//             onChange={(e) => setQuestion(e.target.value)}
//             maxLength="500"
//             placeholder="Ask a question about your money…"
//             className="min-w-0 flex-1 rounded-lg border border-[#dfe5df] px-3 py-3 text-sm outline-none focus:border-[#287a57]"
//           />
//           <button
//             disabled={chatLoading || question.trim().length < 3}
//             className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#287a57] text-white disabled:opacity-50"
//             aria-label="Send question"
//           >
//             {chatLoading ? "…" : <Send size={17} />}
//           </button>
//         </form>
//         {chatLoading && (
//           <p className="mt-4 text-sm text-[#89928b]">
//             Checking your transactions and preparing an answer…
//           </p>
//         )}
//         {answer && (
//           <div className="mt-5 rounded-lg border border-[#e5e9e5] p-4">
//             <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#287a57]">
//               Answer
//             </p>
//             <p className="whitespace-pre-wrap text-sm leading-7 text-[#526057]">
//               {answer}
//             </p>
//             {verified && (
//               <p className="mt-3 border-t border-[#edf0ed] pt-3 text-xs text-[#89928b]">
//                 Based on {verified.matchedTransactionCount} matching records ·{" "}
//                 {verified.period}
//               </p>
//             )}
//           </div>
//         )}
//       </section>
//       <p className="text-xs leading-5 text-[#9aa39c]">
//         AI responses are generated from verified totals calculated by
//         ExpenseFlow. They may be incomplete and should not replace professional
//         financial advice.
//       </p>
//     </div>
//   );
// }
