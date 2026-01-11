import { Link, useLocation, useNavigate } from "react-router-dom";
import { Plus, FileText, Trash2, Sparkles, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDocuments, useDeleteDocument } from "../../api/documents";
import { useState } from "react";

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: documents } = useDocuments();
  const deleteMutation = useDeleteDocument();
  const [hoveredDoc, setHoveredDoc] = useState(null);

  const isActive = (path) => location.pathname === path;

  const handleDelete = async (e, docId) => {
    e.stopPropagation();
    e.preventDefault();
    if (window.confirm("Delete this document?")) {
      await deleteMutation.mutateAsync(docId);
    }
  };

  return (
    <motion.div
      initial={{ x: -300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-80 bg-gradient-to-b from-primary-900 to-primary-800 h-screen fixed left-0 top-0 flex flex-col text-white shadow-2xl"
    >
      {/* Logo/Brand */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="p-6 border-b border-primary-700/50"
      >
        <div className="flex items-center space-x-3">
          <motion.div
            whileHover={{ rotate: 360, scale: 1.1 }}
            transition={{ duration: 0.6 }}
            className="w-12 h-12 bg-gradient-to-br from-primary-400 to-accent-500 rounded-2xl flex items-center justify-center shadow-glow"
          >
            <Sparkles className="w-7 h-7 text-white" />
          </motion.div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-200 to-accent-300 bg-clip-text text-transparent">
              StudyPilot
            </h1>
            <p className="text-sm text-primary-300">AI Study Companion</p>
          </div>
        </div>
      </motion.div>

      {/* New Document Button */}
      <div className="p-4">
        <Link to="/upload">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-400 hover:to-accent-400 
                     text-white font-semibold px-4 py-3 rounded-xl transition-all duration-300 
                     shadow-lg hover:shadow-glow flex items-center justify-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>New Document</span>
          </motion.button>
        </Link>
      </div>

      {/* Documents List */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="mb-3">
          <p className="text-xs font-semibold text-primary-300 uppercase tracking-wider px-2">
            Your Documents
          </p>
        </div>

        <AnimatePresence>
          {documents && documents.length > 0 ? (
            <div className="space-y-2">
              {documents.map((doc, index) => (
                <motion.div
                  key={doc._id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -20, opacity: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onMouseEnter={() => setHoveredDoc(doc._id)}
                  onMouseLeave={() => setHoveredDoc(null)}
                >
                  <Link
                    to={doc.status === "ready" ? `/chat/${doc._id}` : "/"}
                    className={`block p-3 rounded-xl transition-all duration-200 group relative
                      ${
                        isActive(`/chat/${doc._id}`) ||
                        isActive(`/summary/${doc._id}`) ||
                        isActive(`/schedule/${doc._id}`)
                          ? "bg-gradient-to-r from-primary-600 to-primary-700 shadow-md"
                          : "hover:bg-primary-700/50"
                      }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`p-2 rounded-lg ${
                          doc.status === "ready"
                            ? "bg-primary-500/30"
                            : "bg-accent-500/30"
                        }`}
                      >
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {doc.filename}
                        </p>
                        <p className="text-xs text-primary-200/70">
                          {doc.status === "processing"
                            ? "⏳ Processing..."
                            : doc.status === "failed"
                            ? "❌ Failed"
                            : `✓ ${doc.chunk_count} chunks`}
                        </p>
                      </div>

                      {/* Delete Button */}
                      <AnimatePresence>
                        {hoveredDoc === doc._id && (
                          <motion.button
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            onClick={(e) => handleDelete(e, doc._id)}
                            className="p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 transition-colors"
                          >
                            <Trash2 className="w-4 h-4 text-red-300" />
                          </motion.button>
                        )}
                      </AnimatePresence>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 px-4"
            >
              <FileText className="w-12 h-12 mx-auto mb-3 text-primary-600/50" />
              <p className="text-sm text-primary-300/70">No documents yet</p>
              <p className="text-xs text-primary-400/50 mt-1">
                Upload one to get started!
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="p-4 border-t border-primary-700/50"
      >
        <p className="text-xs text-primary-400 text-center">
          Developed by Shivam Taware
        </p>
      </motion.div>
    </motion.div>
  );
};

export default Sidebar;
