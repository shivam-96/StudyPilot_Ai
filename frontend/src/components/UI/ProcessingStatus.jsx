import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { motion } from "framer-motion";

const ProcessingStatus = ({ status, errorMessage }) => {
  const statusConfig = {
    uploading: {
      icon: Loader2,
      text: "Uploading document...",
      color: "text-primary-600",
      bgColor: "bg-primary-50",
      borderColor: "border-primary-200",
      animate: true,
    },
    processing: {
      icon: Loader2,
      text: "AI is processing your document...",
      color: "text-accent-600",
      bgColor: "bg-accent-50",
      borderColor: "border-accent-200",
      animate: true,
    },
    ready: {
      icon: CheckCircle2,
      text: "Document ready!",
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      animate: false,
    },
    failed: {
      icon: XCircle,
      text: "Processing failed",
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      animate: false,
    },
  };

  const config = statusConfig[status] || statusConfig.processing;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${config.bgColor} border-2 ${config.borderColor} rounded-xl p-4`}
    >
      <div className="flex items-center space-x-3">
        <motion.div
          animate={config.animate ? { rotate: 360 } : {}}
          transition={
            config.animate
              ? { duration: 2, repeat: Infinity, ease: "linear" }
              : {}
          }
        >
          <Icon className={`w-6 h-6 ${config.color}`} />
        </motion.div>
        <div className="flex-1">
          <p className={`font-semibold ${config.color}`}>{config.text}</p>
          {errorMessage && status === "failed" && (
            <p className="text-sm text-red-600 mt-1">{errorMessage}</p>
          )}
        </div>
      </div>

      {config.animate && (
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="mt-3"
        >
          <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
            <motion.div
              className="bg-gradient-to-r from-primary-500 to-accent-500 h-1.5 rounded-full"
              animate={{ x: ["-100%", "100%"] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ProcessingStatus;
