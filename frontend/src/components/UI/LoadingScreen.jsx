import { motion } from "framer-motion";
import { Brain, Sparkles, FileText, Zap } from "lucide-react";

const LoadingScreen = ({ message = "Processing your document..." }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-gradient-to-br from-primary-900 via-primary-800 to-accent-900 z-50 flex items-center justify-center"
    >
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-white rounded-full opacity-20"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            animate={{
              y: [null, Math.random() * window.innerHeight],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <div className="relative z-10 text-center">
        {/* Animated icon */}
        <motion.div
          className="mb-8 relative"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
        >
          {/* Outer rotating ring */}
          <motion.div
            className="absolute inset-0 w-32 h-32 mx-auto"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            <div className="w-full h-full border-4 border-white/20 border-t-white/60 rounded-full" />
          </motion.div>

          {/* Middle pulsing ring */}
          <motion.div
            className="absolute inset-4 w-24 h-24 mx-auto"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="w-full h-full border-4 border-accent-400/40 rounded-full" />
          </motion.div>

          {/* Center icon */}
          <motion.div
            className="relative w-32 h-32 mx-auto bg-gradient-to-br from-white to-accent-100 rounded-full flex items-center justify-center shadow-2xl"
            animate={{
              boxShadow: [
                "0 0 20px rgba(168, 85, 247, 0.5)",
                "0 0 60px rgba(168, 85, 247, 0.8)",
                "0 0 20px rgba(168, 85, 247, 0.5)",
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <Brain className="w-16 h-16 text-primary-600" />
            </motion.div>
          </motion.div>

          {/* Orbiting sparkles */}
          {[0, 120, 240].map((rotation, i) => (
            <motion.div
              key={i}
              className="absolute top-1/2 left-1/2"
              style={{
                transformOrigin: "0 0",
              }}
              animate={{
                rotate: rotation + 360,
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear",
                delay: i * 0.4,
              }}
            >
              <Sparkles
                className="w-6 h-6 text-yellow-300"
                style={{ marginLeft: "60px", marginTop: "-12px" }}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Loading text */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-3xl font-bold text-white mb-3">{message}</h2>
          <p className="text-white/70 text-lg mb-6">
            Our AI is working its magic ✨
          </p>
        </motion.div>

        {/* Loading bar */}
        <motion.div
          className="w-64 h-2 bg-white/20 rounded-full mx-auto overflow-hidden"
          initial={{ width: 0 }}
          animate={{ width: 256 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <motion.div
            className="h-full bg-gradient-to-r from-accent-400 via-white to-accent-400 rounded-full"
            animate={{
              x: ["-100%", "100%"],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </motion.div>

        {/* Status icons */}
        <motion.div
          className="flex justify-center gap-8 mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          {[
            { icon: FileText, label: "Reading", delay: 0 },
            { icon: Brain, label: "Analyzing", delay: 0.2 },
            { icon: Zap, label: "Processing", delay: 0.4 },
          ].map((item, i) => (
            <motion.div
              key={i}
              className="flex flex-col items-center"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 + item.delay }}
            >
              <motion.div
                className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mb-2"
                animate={{
                  scale: [1, 1.1, 1],
                  backgroundColor: [
                    "rgba(255,255,255,0.1)",
                    "rgba(255,255,255,0.2)",
                    "rgba(255,255,255,0.1)",
                  ],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: item.delay,
                }}
              >
                <item.icon className="w-6 h-6 text-white" />
              </motion.div>
              <span className="text-white/60 text-sm">{item.label}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default LoadingScreen;
