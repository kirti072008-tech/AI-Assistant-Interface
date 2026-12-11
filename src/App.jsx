import { useState, useRef, useEffect } from "react";
import "./App.css";

function App() {
  const [chats, setChats] = useState([
    {
      id: 1,
      title: "React UI Generation",
      messages: [
        { role: "user", text: "Hi" },
        {
          role: "assistant",
          text: "Hello Kirti! I'm connected to Gemini AI now. Ask me anything!",
        },
      ],
    },
  ]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [question, setQuestion] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  const activeChat = chats.find((c) => c.id === activeChatId);
  const messages = activeChat ? activeChat.messages : [];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const suggestionCards = [
    {
      icon: "✎",
      title: "Write",
      desc: "Draft emails, essays, or creative stories",
      prompts: [
        "Write a daily internship progress update email",
        "Draft a cover letter for a UI/UX Designer role",
        "Write a short Hindi poetry piece on dreams",
      ],
    },
    {
      icon: "</>",
      title: "Coding",
      desc: "Debug code, build features, or learn syntax",
      prompts: [
        "Explain React useState and useEffect with examples",
        "Write a Python function to reverse a linked list",
        "How to fix CORS error in a React + Node app?",
      ],
    },
    {
      icon: "📊",
      title: "Analyze",
      desc: "Summarize text, data, or complex topics",
      prompts: [
        "Compare REST API vs GraphQL in simple points",
        "Summarize key UI/UX heuristics for mobile apps",
        "Analyze pros and cons of Tailwind CSS vs plain CSS",
      ],
    },
    {
      icon: "💡",
      title: "Brainstorm",
      desc: "Generate fresh ideas for your next project",
      prompts: [
        "Give 5 unique final-year B.Tech CSE project ideas",
        "Suggest creative features for an AI workspace app",
        "Brainstorm 5 engaging Instagram Reel hooks for college life",
      ],
    },
  ];

  const fetchGeminiResponse = async (promptText) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      return "API Key missing! Please check your .env file.";
    }

   try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return `API Error: ${data.error?.message || "Something went wrong."}`;
    }

      return (
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        "No response generated."
      );
    } catch (error) {
      return "Network error! Please check your internet connection.";
    }
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setSelectedCategory(null);
    setQuestion("");
    setAttachedFile(null);
  };

  const handleDeleteChat = (e, chatId) => {
    e.stopPropagation();
    setChats((prev) => prev.filter((c) => c.id !== chatId));
    if (activeChatId === chatId) setActiveChatId(null);
  };

  const sendMessage = async (customText = null) => {
    const textToSend = (customText ?? question).trim();
    if (!textToSend && !attachedFile) return;

    const currentFile = attachedFile;
    const fullUserText = currentFile
      ? `[Attached: ${currentFile}] ${textToSend}`
      : textToSend;

    const promptForAI = currentFile
      ? `The user attached a file named "${currentFile}". User request: ${textToSend || "Please analyze this file."}`
      : textToSend;

    let currentId = activeChatId;

    if (!currentId) {
      currentId = Date.now();
      const newChat = {
        id: currentId,
        title: textToSend.slice(0, 22) || "File Analysis",
        messages: [{ role: "user", text: fullUserText }],
      };
      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(currentId);
    } else {
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === currentId
            ? {
                ...chat,
                messages: [...chat.messages, { role: "user", text: fullUserText }],
              }
            : chat
        )
      );
    }

    setSelectedCategory(null);
    setQuestion("");
    setAttachedFile(null);
    setIsTyping(true);

    const aiReply = await fetchGeminiResponse(promptForAI);

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === currentId
          ? {
              ...chat,
              messages: [...chat.messages, { role: "assistant", text: aiReply }],
            }
          : chat
      )
    );
    setIsTyping(false);
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">✦ cehpoint</div>

        <button className="new-chat-btn" onClick={handleNewChat}>
          + New Chat
        </button>

        <p className="side-heading">WORKSPACE</p>
        <div
          className={`side-item ${!showSources ? "active" : ""}`}
          onClick={() => setShowSources(false)}
        >
          ✦ AI Chat
        </div>
        <div
          className={`side-item ${showSources ? "active" : ""}`}
          onClick={() => setShowSources(!showSources)}
        >
          ▤ Sources
        </div>
        <div
          className="side-item"
          onClick={() => fileInputRef.current?.click()}
        >
          ◫ Files
        </div>

        <p className="side-heading" style={{ marginTop: "20px" }}>
          RECENT CHATS
        </p>
        <div className="recent-list">
          {chats.map((chat) => (
            <div
              key={chat.id}
              className={`side-item recent-item ${
                chat.id === activeChatId ? "active" : ""
              }`}
              onClick={() => setActiveChatId(chat.id)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                💬 {chat.title}
              </span>
              <span
                onClick={(e) => handleDeleteChat(e, chat.id)}
                style={{ fontSize: "11px", color: "#64748b", paddingLeft: "6px" }}
                title="Delete chat"
              >
                ✕
              </span>
            </div>
          ))}
        </div>

        <div className="profile">
          <div className="avatar">K</div>
          <div>
            <strong>Kirti Pandey</strong>
            <small>Gemini AI Connected</small>
          </div>
        </div>
      </aside>

      <main className="main">
        <header>
          <div className="header-left">
            <span className="badge">Workspace</span>
            <span>{activeChat ? activeChat.title : "New Chat"}</span>
          </div>

          <div className="header-actions">
            <button
              className="sources-btn"
              onClick={() => setShowSources(!showSources)}
            >
              ▤ Sources
            </button>
            <span className="status">● Gemini Live</span>
          </div>
        </header>

        <section className="chat">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon">✦</div>
              <h1>What can I help you create today?</h1>
              <p>Choose a category below or ask anything powered by Gemini AI.</p>

              <div className="cards-grid">
                {suggestionCards.map((card, idx) => (
                  <div
                    key={idx}
                    className={`starter-card ${
                      selectedCategory?.title === card.title ? "selected" : ""
                    }`}
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory?.title === card.title ? null : card
                      )
                    }
                  >
                    <span className="card-icon">{card.icon}</span>
                    <strong>{card.title}</strong>
                    <p>{card.desc}</p>
                  </div>
                ))}
              </div>

              {selectedCategory && (
                <div className="category-drawer">
                  <div className="drawer-header">
                    <span>
                      {selectedCategory.icon} {selectedCategory.title} Prompts
                    </span>
                    <button onClick={() => setSelectedCategory(null)}>✕</button>
                  </div>
                  <div className="drawer-list">
                    {selectedCategory.prompts.map((item, i) => (
                      <button
                        key={i}
                        className="drawer-prompt-btn"
                        onClick={() => sendMessage(item)}
                      >
                        <span>{item}</span>
                        <span>→</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="messages-container">
              {messages.map((message, index) => (
                <div key={index} className={`message-row ${message.role}`}>
                  <div className={`msg-avatar ${message.role}`}>
                    {message.role === "user" ? "K" : "✦"}
                  </div>
                  <div className="message-content">
                    <strong>
                      {message.role === "user" ? "You" : "Assistant"}
                    </strong>
                    <p style={{ whiteSpace: "pre-line" }}>{message.text}</p>

                    <div className="msg-actions">
                      <button onClick={() => handleCopy(message.text)}>
                        ❐ Copy
                      </button>
                      {message.role === "assistant" && (
                        <>
                          <button
                            onClick={() => {
                              const prevUserMsg = messages[index - 1]?.text;
                              if (prevUserMsg) sendMessage(prevUserMsg);
                            }}
                          >
                            ↻ Regenerate
                          </button>
                          <button onClick={() => setShowSources(true)}>
                            🔍 Search
                          </button>
                          <button>👍</button>
                          <button>👎</button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="message-row assistant">
                  <div className="msg-avatar assistant">✦</div>
                  <div className="message-content">
                    <strong>Assistant</strong>
                    <p className="typing">✦ Gemini is thinking...</p>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}
        </section>

        <div className="input-wrapper">
          {attachedFile && (
            <div className="file-pill">
              📎 {attachedFile}
              <span onClick={() => setAttachedFile(null)}>✕</span>
            </div>
          )}
          <div className="input-box">
            <textarea
              placeholder="Ask Gemini AI anything..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
            />

            <div className="input-toolbar">
              <div className="toolbar-left">
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: "none" }}
                  onChange={(e) => {
                    if (e.target.files[0]) {
                      setAttachedFile(e.target.files[0].name);
                    }
                  }}
                />
                <button
                  className="tool-chip"
                  onClick={() => fileInputRef.current?.click()}
                >
                  + File
                </button>
                <button
                  className="tool-chip"
                  onClick={() => setShowSources(!showSources)}
                >
                  🔍 Search
                </button>
              </div>

              <button className="send-btn" onClick={() => sendMessage()}>
                ↑
              </button>
            </div>
          </div>
          <p className="footer">
            Cehpoint AI can make mistakes. Verify important information.
          </p>
        </div>

        {showSources && (
          <div className="sources-panel">
            <div className="sources-header">
              <h3>▤ Sources</h3>
              <button onClick={() => setShowSources(false)}>✕</button>
            </div>
            <p className="source-description">
              Reference materials and information sources.
            </p>
            <div className="source-card">
              <strong>01. Gemini 2.5 Flash API</strong>
              <p>Live generative AI reasoning and responses.</p>
              <span>Active engine</span>
            </div>
            <div className="source-card">
              <strong>02. Conversation Context</strong>
              <p>Information from your current workspace session.</p>
              <span>Active source</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
