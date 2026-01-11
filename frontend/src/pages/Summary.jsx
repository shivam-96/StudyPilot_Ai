import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Sparkles,
  Copy,
  Check,
  BookOpen,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDocument } from "../api/documents";
import { useGenerateSummary, useSummary } from "../api/summary";

const Summary = () => {
  const { documentId } = useParams();
  const [easyLanguage, setEasyLanguage] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: document } = useDocument(documentId);
  const { data: summaryData } = useSummary(documentId);
  const generateMutation = useGenerateSummary();

  const handleGenerate = () => {
    generateMutation.mutate({ documentId, easyLanguage });
  };

  const handleCopy = () => {
    if (summaryData?.summary) {
      navigator.clipboard.writeText(summaryData.summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const summary = generateMutation.data?.summary || summaryData?.summary;

  return (
    <div className="max-w-4xl mx-auto">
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
        <div>
          <h1 className="text-3xl font-bold gradient-text mb-1 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-primary-600" />
            Document Summary
          </h1>
          <p className="text-gray-600">{document?.filename}</p>
        </div>
      </motion.div>

      {/* Generator Controls */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="card mb-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Generate Summary
            </h2>
            <p className="text-sm text-gray-600">
              Get an AI-powered overview of your document
            </p>
          </div>
          <label className="flex items-center space-x-3 cursor-pointer group">
            <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700 transition-colors">
              Easy Language
            </span>
            <div className="relative">
              <input
                type="checkbox"
                checked={easyLanguage}
                onChange={(e) => setEasyLanguage(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-14 h-8 bg-gray-200 peer-focus:ring-4 peer-focus:ring-primary-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-primary-500 peer-checked:to-accent-500"></div>
            </div>
          </label>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerate}
          disabled={generateMutation.isPending}
          className="btn-primary w-full flex items-center justify-center space-x-2"
        >
          {generateMutation.isPending ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="w-5 h-5" />
              </motion.div>
              <span>Generating Summary...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Generate Summary</span>
            </>
          )}
        </motion.button>
      </motion.div>

      {/* Summary Display */}
      <AnimatePresence mode="wait">
        {summary ? (
          <motion.div
            key="summary"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold gradient-text">Your Summary</h3>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCopy}
                className="flex items-center space-x-2 px-4 py-2 bg-primary-100 hover:bg-primary-200 text-primary-700 rounded-lg transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span className="text-sm font-medium">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="text-sm font-medium">Copy</span>
                  </>
                )}
              </motion.button>
            </div>

            <div className="prose max-w-none">
              <div className="whitespace-pre-wrap text-gray-700 leading-relaxed bg-gradient-to-br from-primary-50/30 to-accent-50/30 p-6 rounded-xl border border-primary-100">
                {summary}
              </div>
            </div>

            {(generateMutation.data?.easy_language ||
              summaryData?.easy_language) && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mt-4 flex items-center gap-2 text-sm text-accent-700 bg-accent-50 px-4 py-2 rounded-lg border border-accent-200"
              >
                <Sparkles className="w-4 h-4" />
                <span className="font-medium">
                  Generated in easy-to-understand language
                </span>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="text-center py-20"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-24 h-24 bg-gradient-to-br from-primary-100 to-accent-100 rounded-2xl flex items-center justify-center mx-auto mb-6"
            >
              <BookOpen className="w-12 h-12 text-primary-600" />
            </motion.div>
            <h3 className="text-2xl font-bold gradient-text mb-2">
              No summary yet
            </h3>
            <p className="text-gray-600 text-lg">
              Click the button above to generate an AI summary
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error State */}
      {generateMutation.isError && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 card bg-red-50 border-red-200"
        >
          <p className="text-red-600">
            Error:{" "}
            {generateMutation.error?.response?.data?.detail ||
              "Failed to generate summary"}
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default Summary;
