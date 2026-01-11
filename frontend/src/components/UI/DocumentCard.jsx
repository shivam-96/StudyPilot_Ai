import { Link, useNavigate } from "react-router-dom";
import {
  FileText,
  Trash2,
  MessageSquare,
  BookOpen,
  Calendar,
  Sparkles,
  Headphones,
} from "lucide-react";
import { motion } from "framer-motion";
import ProcessingStatus from "./ProcessingStatus";

const DocumentCard = ({ document, onDelete }) => {
  const isReady = document.status === "ready";

  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      className="card hover:shadow-glow transition-all duration-300 relative overflow-hidden group"
    >
      {/* Background gradient effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-100/0 to-accent-100/0 group-hover:from-primary-100/50 group-hover:to-accent-100/50 transition-all duration-300" />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-accent-600 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
              <FileText className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-gray-900 truncate text-lg">
                {document.filename}
              </h3>
              <p className="text-sm text-gray-500">
                {new Date(document.upload_date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onDelete(document._id)}
            className="text-gray-400 hover:text-red-600 transition-colors p-2 rounded-lg hover:bg-red-50"
            title="Delete document"
          >
            <Trash2 className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Actions - show for ready and processing */}
        {(isReady || document.status === "processing") && (
          <>
            <div className="flex gap-2 mb-3">
              <Link to={`/chat/${document._id}`} className="flex-1">
                <motion.button
                  whileHover={isReady ? { scale: 1.02 } : {}}
                  whileTap={isReady ? { scale: 0.98 } : {}}
                  disabled={!isReady}
                  className={`w-full bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white font-semibold py-3 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2 ${
                    !isReady ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Chat</span>
                </motion.button>
              </Link>
              <Link to={`/summary/${document._id}`} className="flex-1">
                <motion.button
                  whileHover={isReady ? { scale: 1.02 } : {}}
                  whileTap={isReady ? { scale: 0.98 } : {}}
                  disabled={!isReady}
                  className={`w-full bg-white hover:bg-accent-50 text-accent-700 font-semibold py-3 rounded-xl transition-all border-2 border-accent-200 hover:border-accent-400 shadow-md flex items-center justify-center space-x-2 ${
                    !isReady ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Summary</span>
                </motion.button>
              </Link>
            </div>

            <div className="flex gap-2 mb-3">
              <Link to={`/schedule/${document._id}`} className="flex-1">
                <motion.button
                  whileHover={isReady ? { scale: 1.02 } : {}}
                  whileTap={isReady ? { scale: 0.98 } : {}}
                  disabled={!isReady}
                  className={`w-full bg-gradient-to-r from-secondary-500 to-accent-500 hover:from-secondary-600 hover:to-accent-600 text-white font-semibold py-3 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2 ${
                    !isReady ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>Schedule</span>
                </motion.button>
              </Link>
              <Link to={`/quiz/${document._id}`} className="flex-1">
                <motion.button
                  whileHover={isReady ? { scale: 1.02 } : {}}
                  whileTap={isReady ? { scale: 0.98 } : {}}
                  disabled={!isReady}
                  className={`w-full bg-gradient-to-r from-accent-500 to-primary-500 hover:from-accent-600 hover:to-primary-600 text-white font-semibold py-3 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2 ${
                    !isReady ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Quiz</span>
                </motion.button>
              </Link>
            </div>

            {/* Podcast Button */}
            <div className="flex gap-2">
              <Link to={`/podcast/${document._id}`} className="flex-1">
                <motion.button
                  whileHover={isReady ? { scale: 1.02 } : {}}
                  whileTap={isReady ? { scale: 0.98 } : {}}
                  disabled={!isReady}
                  className={`w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-3 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2 ${
                    !isReady ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  <Headphones className="w-4 h-4" />
                  <span>Podcast</span>
                </motion.button>
              </Link>
            </div>
          </>
        )}

        {isReady && (
          <div className="mt-4 pt-4 border-t border-primary-100 flex items-center justify-between text-sm">
            <span className="text-gray-600 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary-600" />
              {document.chunk_count} chunks processed
            </span>
            <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-semibold">
              Ready
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default DocumentCard;
