import { useState, useRef, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Play,
  Pause,
  Download,
  Volume2,
  Loader2,
  Sparkles,
  Headphones,
  Radio,
  MessageCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDocument } from "../api/documents";
import {
  useGenerateAudio,
  useAudioInfo,
  getAudioStreamUrl,
  getAudioDownloadUrl,
} from "../api/audio";

const VOICES = [
  {
    value: "alloy",
    label: "Alloy",
    description: "Neutral and balanced",
    color: "from-blue-500 to-cyan-500",
  },
  {
    value: "echo",
    label: "Echo",
    description: "Warm and resonant",
    color: "from-orange-500 to-amber-500",
  },
  {
    value: "fable",
    label: "Fable",
    description: "Expressive storytelling",
    color: "from-purple-500 to-pink-500",
  },
  {
    value: "onyx",
    label: "Onyx",
    description: "Deep and authoritative",
    color: "from-gray-700 to-gray-900",
  },
  {
    value: "nova",
    label: "Nova",
    description: "Energetic and bright",
    color: "from-green-500 to-emerald-500",
  },
  {
    value: "shimmer",
    label: "Shimmer",
    description: "Soft and gentle",
    color: "from-pink-400 to-rose-400",
  },
];

const SPEEDS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

// Simulated conversation data - in production, this would come from backend
const CONVERSATION_MESSAGES = [
  {
    speaker: "Alex",
    role: "teacher",
    text: "Hey! Let's dive into the key concepts from this document. Ready to learn?",
  },
  {
    speaker: "Sam",
    role: "student",
    text: "Absolutely! I'm excited. What's the main idea we should focus on?",
  },
  {
    speaker: "Alex",
    role: "teacher",
    text: "Great question! The document covers several important points, but the core concept revolves around...",
  },
  {
    speaker: "Sam",
    role: "student",
    text: "That makes sense! Can you explain that part in more detail?",
  },
  {
    speaker: "Alex",
    role: "teacher",
    text: "Of course! Let me break it down step by step...",
  },
];

const Podcast = () => {
  const { documentId } = useParams();
  const [selectedVoice, setSelectedVoice] = useState("alloy");
  const [selectedSpeed, setSelectedSpeed] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [conversationMode, setConversationMode] = useState(false);
  const [displayedMessages, setDisplayedMessages] = useState([]);
  const [isConversationPlaying, setIsConversationPlaying] = useState(false);

  const audioRef = useRef(null);
  const messagesEndRef = useRef(null);

  const { data: document } = useDocument(documentId);
  const { data: audioInfo, isLoading: audioLoading } = useAudioInfo(
    documentId,
    selectedVoice,
    selectedSpeed
  );
  const generateMutation = useGenerateAudio();

  const audioUrl = audioInfo
    ? getAudioStreamUrl(documentId, selectedVoice, selectedSpeed)
    : null;

  const selectedVoiceData =
    VOICES.find((v) => v.value === selectedVoice) || VOICES[0];

  // Conversation playback simulation
  useEffect(() => {
    if (
      isConversationPlaying &&
      displayedMessages.length < CONVERSATION_MESSAGES.length
    ) {
      const timer = setTimeout(() => {
        setDisplayedMessages((prev) => [
          ...prev,
          CONVERSATION_MESSAGES[prev.length],
        ]);
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 2000); // Message appears every 2 seconds

      return () => clearTimeout(timer);
    } else if (displayedMessages.length === CONVERSATION_MESSAGES.length) {
      setIsConversationPlaying(false);
    }
  }, [isConversationPlaying, displayedMessages]);

  const startConversation = () => {
    setDisplayedMessages([]);
    setIsConversationPlaying(true);
  };

  const stopConversation = () => {
    setIsConversationPlaying(false);
  };

  // Update audio source when URL changes
  useEffect(() => {
    if (audioRef.current && audioUrl) {
      audioRef.current.src = audioUrl;
      audioRef.current.load();
    }
  }, [audioUrl]);

  // Audio event handlers
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("ended", handleEnded);
    };
  }, []);

  const handleGenerateAudio = async () => {
    try {
      await generateMutation.mutateAsync({
        documentId,
        voice: selectedVoice,
        speed: selectedSpeed,
      });
    } catch (error) {
      console.error("Generate audio error:", error);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audioRef.current.currentTime = percent * duration;
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleDownload = () => {
    const downloadUrl = getAudioDownloadUrl(
      documentId,
      selectedVoice,
      selectedSpeed
    );
    window.open(downloadUrl, "_blank");
  };

  return (
    <div className="max-w-6xl mx-auto">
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
            <h1 className="text-4xl font-bold gradient-text mb-2 flex items-center gap-3">
              <div className="relative">
                <Headphones className="w-10 h-10 text-primary-600" />
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 bg-primary-400 rounded-full opacity-20 blur-xl"
                />
              </div>
              Podcast Studio
            </h1>
            <p className="text-gray-600 text-lg">{document?.filename}</p>
          </div>
        </div>
      </motion.div>

      {/* Mode Toggle */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <div className="card bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Radio className="w-6 h-6 text-purple-600" />
              <div>
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  Podcast Mode
                  <span className="text-xs px-2 py-0.5 bg-primary-500 text-white rounded-full">
                    Standard
                  </span>
                </h3>
                <p className="text-sm text-gray-600">
                  Traditional audio playback
                </p>
              </div>
            </div>
            <button
              onClick={() => setConversationMode(!conversationMode)}
              className="btn-secondary flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Switch to Conversation</span>
              <span className="text-xs px-2 py-0.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full font-bold">
                BETA
              </span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Conversation Mode */}
      {conversationMode ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          {/* Conversation Header */}
          <div className="card bg-gradient-to-br from-purple-500 to-pink-500 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
                  <MessageCircle className="w-7 h-7" />
                  Conversation Mode
                  <span className="text-xs px-3 py-1 bg-white/20 rounded-full">
                    BETA
                  </span>
                </h2>
                <p className="text-purple-100">
                  Watch Alex & Sam discuss your document
                </p>
              </div>
              <button
                onClick={() => setConversationMode(false)}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl transition-all"
              >
                Back to Audio
              </button>
            </div>
          </div>

          {/* Conversation Chat */}
          <div className="card min-h-[500px] max-h-[600px] overflow-y-auto">
            <AnimatePresence>
              {displayedMessages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex gap-4 mb-6 ${
                    msg.role === "teacher" ? "justify-start" : "justify-end"
                  }`}
                >
                  {msg.role === "teacher" && (
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0 shadow-lg"
                    >
                      <span className="text-white font-bold text-lg">👨‍🏫</span>
                    </motion.div>
                  )}
                  <div
                    className={`max-w-[70%] ${
                      msg.role === "student" ? "order-first" : ""
                    }`}
                  >
                    <div
                      className={`px-5 py-4 rounded-2xl shadow-md ${
                        msg.role === "teacher"
                          ? "bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200"
                          : "bg-gradient-to-br from-pink-50 to-rose-50 border-2 border-pink-200"
                      }`}
                    >
                      <p className="font-semibold text-gray-900 mb-1">
                        {msg.speaker}
                      </p>
                      <p className="text-gray-700 leading-relaxed">
                        {msg.text}
                      </p>
                    </div>
                  </div>
                  {msg.role === "student" && (
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center flex-shrink-0 shadow-lg"
                    >
                      <span className="text-white font-bold text-lg">👩‍🎓</span>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {isConversationPlaying &&
              displayedMessages.length < CONVERSATION_MESSAGES.length && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start gap-4 mb-6"
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-lg">👨‍🏫</span>
                  </div>
                  <div className="px-5 py-4 rounded-2xl bg-blue-50 border-2 border-blue-200 shadow-md">
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          animate={{ y: [0, -6, 0] }}
                          transition={{
                            duration: 0.6,
                            delay: i * 0.15,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="w-2.5 h-2.5 bg-blue-500 rounded-full"
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

            <div ref={messagesEndRef} />
          </div>

          {/* Conversation Controls */}
          <div className="card bg-gradient-to-r from-purple-50 to-pink-50">
            <div className="flex items-center justify-center gap-4">
              {!isConversationPlaying ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startConversation}
                  className="btn-primary px-8 py-4 text-lg flex items-center gap-3"
                >
                  <Play className="w-6 h-6" />
                  <span>Start Conversation</span>
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={stopConversation}
                  className="px-8 py-4 bg-red-500 hover:bg-red-600 text-white rounded-xl text-lg font-semibold flex items-center gap-3 shadow-lg"
                >
                  <Pause className="w-6 h-6" />
                  <span>Stop</span>
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      ) : (
        /* Standard Audio Mode */
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          {/* Voice & Speed Selection */}
          {!audioInfo && (
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <Sparkles className="w-7 h-7 text-primary-600" />
                Create Your Podcast
              </h2>

              {/* Voice Selection */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  Choose AI Voice
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {VOICES.map((voice) => (
                    <motion.button
                      key={voice.value}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedVoice(voice.value)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        selectedVoice === voice.value
                          ? `border-primary-500 bg-gradient-to-br ${voice.color} text-white shadow-glow`
                          : "border-gray-200 hover:border-primary-300 bg-white"
                      }`}
                    >
                      <p className="font-bold mb-1">{voice.label}</p>
                      <p
                        className={`text-xs ${
                          selectedVoice === voice.value
                            ? "text-white/80"
                            : "text-gray-500"
                        }`}
                      >
                        {voice.description}
                      </p>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Speed Selection */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  Playback Speed
                </label>
                <div className="flex gap-2">
                  {SPEEDS.map((speed) => (
                    <motion.button
                      key={speed}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedSpeed(speed)}
                      className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                        selectedSpeed === speed
                          ? "bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-glow"
                          : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                      }`}
                    >
                      {speed}x
                    </motion.button>
                  ))}
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleGenerateAudio}
                disabled={generateMutation.isPending}
                className="btn-primary w-full py-4 text-lg flex items-center justify-center space-x-3"
              >
                {generateMutation.isPending ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>Generating Your Podcast...</span>
                  </>
                ) : (
                  <>
                    <Headphones className="w-6 h-6" />
                    <span>Generate Podcast</span>
                  </>
                )}
              </motion.button>

              {generateMutation.isError && (
                <div className="mt-4 card bg-red-50 border-red-200">
                  <p className="text-red-600">
                    {generateMutation.error?.response?.data?.detail ||
                      "Failed to generate audio"}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Audio Player */}
          {audioInfo && (
            <div className="card bg-gradient-to-br from-primary-900 via-purple-900 to-pink-900 text-white shadow-glow-lg">
              {/* Audio Element */}
              <audio ref={audioRef} preload="metadata" />

              {/* Vinyl Record Animation */}
              <div className="flex justify-center mb-8">
                <motion.div
                  animate={{ rotate: isPlaying ? 360 : 0 }}
                  transition={{
                    duration: 3,
                    repeat: isPlaying ? Infinity : 0,
                    ease: "linear",
                  }}
                  className="relative"
                >
                  <div
                    className={`w-48 h-48 rounded-full bg-gradient-to-br ${selectedVoiceData.color} shadow-2xl flex items-center justify-center`}
                  >
                    <div className="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center">
                      <Headphones className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  {isPlaying && (
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="absolute inset-0 bg-white rounded-full opacity-10 blur-2xl"
                    />
                  )}
                </motion.div>
              </div>

              {/* Voice Info */}
              <div className="text-center mb-6">
                <p className="text-sm text-white/60 mb-1">Now Playing</p>
                <h3 className="text-2xl font-bold">
                  {selectedVoiceData.label} Voice
                </h3>
                <p className="text-white/70">{selectedSpeed}x Speed</p>
              </div>

              {/* Progress Bar */}
              <div className="mb-6">
                <div
                  onClick={handleSeek}
                  className="w-full h-3 bg-white/20 rounded-full cursor-pointer overflow-hidden backdrop-blur-sm"
                >
                  <motion.div
                    className="h-full bg-gradient-to-r from-purple-400 to-pink-400"
                    style={{
                      width: `${
                        duration ? (currentTime / duration) * 100 : 0
                      }%`,
                    }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
                <div className="flex justify-between text-sm text-white/70 mt-2">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-6 mb-6">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={togglePlay}
                  className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl hover:shadow-glow transition-all"
                >
                  {isPlaying ? (
                    <Pause
                      className="w-10 h-10 text-primary-600"
                      fill="currentColor"
                    />
                  ) : (
                    <Play
                      className="w-10 h-10 text-primary-600 ml-1"
                      fill="currentColor"
                    />
                  )}
                </motion.button>
              </div>

              {/* Bottom Controls */}
              <div className="flex items-center justify-between pt-6 border-t border-white/20">
                <div className="flex items-center gap-3 flex-1 max-w-xs">
                  <Volume2 className="w-5 h-5 text-white/70" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="flex-1"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleDownload}
                  className="px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl flex items-center gap-2 transition-all"
                >
                  <Download className="w-5 h-5" />
                  <span className="font-semibold">Download</span>
                </motion.button>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default Podcast;
