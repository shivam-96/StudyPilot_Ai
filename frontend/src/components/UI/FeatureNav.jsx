import { useState } from "react";
import { Link } from "react-router-dom";
import {
  MessageSquare,
  BookOpen,
  Calendar,
  Sparkles,
  Headphones,
  X,
  Plus,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const FeatureNav = ({ documentId }) => {
  const [isOpen, setIsOpen] = useState(false);

  const features = [
    {
      name: "Chat",
      path: `/chat/${documentId}`,
      icon: MessageSquare,
      color: "from-primary-500 to-primary-600",
      description: "Ask questions",
    },
    {
      name: "Summary",
      path: `/summary/${documentId}`,
      icon: BookOpen,
      color: "from-accent-500 to-accent-600",
      description: "Get overview",
    },
    {
      name: "Schedule",
      path: `/schedule/${documentId}`,
      icon: Calendar,
      color: "from-secondary-500 to-secondary-600",
      description: "Plan study",
    },
    {
      name: "Quiz",
      path: `/quiz/${documentId}`,
      icon: Sparkles,
      color: "from-purple-500 to-pink-500",
      description: "Test yourself",
    },
    {
      name: "Podcast",
      path: `/podcast/${documentId}`,
      icon: Headphones,
      color: "from-pink-500 to-purple-500",
      description: "Listen & learn",
    },
  ];

  return (
    <div className="fixed bottom-8 right-8 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="absolute bottom-20 right-0 flex flex-col gap-3"
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.name} to={feature.path}>
                  <motion.button
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 50 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.05, x: -5 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-3 bg-white rounded-full shadow-lg px-4 py-3 hover:shadow-xl transition-all group"
                  >
                    <div
                      className={`w-10 h-10 rounded-full bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-md`}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-left pr-2">
                      <p className="font-semibold text-gray-900 text-sm">
                        {feature.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {feature.description}
                      </p>
                    </div>
                  </motion.button>
                </Link>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main FAB Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-16 h-16 rounded-full shadow-glow-lg flex items-center justify-center transition-all ${
          isOpen
            ? "bg-gray-800"
            : "bg-gradient-to-br from-primary-500 to-accent-500"
        }`}
      >
        <motion.div
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.2 }}
        >
          {isOpen ? (
            <X className="w-7 h-7 text-white" />
          ) : (
            <Plus className="w-7 h-7 text-white" />
          )}
        </motion.div>
      </motion.button>

      {/* Tooltip */}
      {!isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute right-20 top-1/2 -translate-y-1/2 bg-gray-900 text-white text-sm px-3 py-2 rounded-lg shadow-xl whitespace-nowrap pointer-events-none"
        >
          Quick Actions
          <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1 w-2 h-2 bg-gray-900 rotate-45" />
        </motion.div>
      )}
    </div>
  );
};

export default FeatureNav;
