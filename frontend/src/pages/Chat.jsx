import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { Send, Bot, User, ArrowLeft, Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDocument } from "../api/documents";
import { useSendMessage, useChatHistory } from "../api/chat";
import FeatureNav from "../components/UI/FeatureNav";

const Chat = () => {
  const { documentId } = useParams();
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef(null);

  const { data: document } = useDocument(documentId);
  const { data: chatHistory, refetch: refetchHistory } =
    useChatHistory(documentId);
  const sendMessageMutation = useSendMessage();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleSend = async () => {
    if (!message.trim() || sendMessageMutation.isPending) return;

    const userMessage = message;
    const tempId = Date.now();

    // Optimistically add user message to UI immediately
    const optimisticMessage = {
      role: "user",
      content: userMessage,
      timestamp: new Date().toISOString(),
      isOptimistic: true,
      id: tempId,
    };

    // Clear input immediately for better UX
    setMessage("");

    // Temporarily add to chat history
    const updatedHistory = [...(chatHistory || []), optimisticMessage];

    try {
      await sendMessageMutation.mutateAsync({
        documentId,
        message: userMessage,
      });

      // Refetch to get AI response
      await refetchHistory();
    } catch (error) {
      console.error("Send message error:", error);
      // Remove optimistic message on error
      refetchHistory();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-6"
      >
        <Link
          to="/"
          className="inline-flex items-center text-gray-600 hover:text-primary-700 mb-4 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Library
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold gradient-text mb-1 flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-primary-600" />
              AI Tutor Chat
            </h1>
            <p className="text-gray-600">{document?.filename}</p>
          </div>
        </div>
      </motion.div>

      {/* Messages Container */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex-1 card overflow-y-auto mb-4 relative"
      >
        {chatHistory && chatHistory.length > 0 ? (
          <div className="space-y-6 p-2">
            <AnimatePresence mode="popLayout">
              {chatHistory.map((msg, index) => (
                <motion.div
                  key={msg.id || index}
                  initial={{ opacity: 0, y: 30, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 30,
                    delay: index * 0.02,
                  }}
                  layout
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`flex gap-3 max-w-[85%] ${
                      msg.role === "user" ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 400 }}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${
                        msg.role === "user"
                          ? "bg-gradient-to-br from-primary-600 to-accent-600"
                          : "bg-gradient-to-br from-primary-500 to-primary-600"
                      }`}
                    >
                      {msg.role === "user" ? (
                        <User className="w-5 h-5 text-white" />
                      ) : (
                        <Bot className="w-5 h-5 text-white" />
                      )}
                    </motion.div>
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 25,
                      }}
                      className={`px-5 py-3 rounded-2xl shadow-md ${
                        msg.role === "user"
                          ? "bg-gradient-to-br from-primary-600 to-primary-700 text-white"
                          : "bg-white border-2 border-primary-100 text-gray-900"
                      }`}
                    >
                      <p className="whitespace-pre-wrap leading-relaxed">
                        {msg.content}
                      </p>
                      <p
                        className={`text-xs mt-2 ${
                          msg.role === "user"
                            ? "text-primary-200"
                            : "text-gray-400"
                        }`}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </motion.div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {sendMessageMutation.isPending && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="flex gap-3">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-md relative"
                  >
                    <Bot className="w-5 h-5 text-white relative z-10" />
                    <motion.div
                      animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="absolute inset-0 bg-primary-400 rounded-xl"
                    />
                  </motion.div>
                  <div className="px-5 py-4 rounded-2xl bg-white border-2 border-primary-100 shadow-md">
                    <div className="flex gap-1.5">
                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="w-2.5 h-2.5 bg-primary-500 rounded-full"
                      />
                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{
                          duration: 0.6,
                          delay: 0.15,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="w-2.5 h-2.5 bg-primary-500 rounded-full"
                      />
                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{
                          duration: 0.6,
                          delay: 0.3,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="w-2.5 h-2.5 bg-primary-500 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 h-full flex flex-col items-center justify-center"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-20 h-20 bg-gradient-to-br from-primary-400 to-accent-500 rounded-2xl flex items-center justify-center mb-6 shadow-glow"
            >
              <Bot className="w-10 h-10 text-white" />
            </motion.div>
            <h3 className="text-2xl font-bold gradient-text mb-2">
              Start Your Learning Journey
            </h3>
            <p className="text-gray-600 text-lg">
              Ask me anything about your document!
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* Input Area */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="card shadow-glow-lg"
      >
        <div className="flex gap-3">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask a question about your document..."
            className="input-field flex-1 text-lg"
            disabled={sendMessageMutation.isPending}
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSend}
            disabled={!message.trim() || sendMessageMutation.isPending}
            className="btn-primary px-8 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
            <span className="font-semibold">Send</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Feature Navigation FAB */}
      <FeatureNav documentId={documentId} />
    </div>
  );
};

export default Chat;
