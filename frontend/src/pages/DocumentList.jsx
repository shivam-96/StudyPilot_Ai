import { Link } from "react-router-dom";
import { FileText, Plus, Sparkles, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { useDocuments, useDeleteDocument } from "../api/documents";
import DocumentCard from "../components/UI/DocumentCard";

const DocumentList = () => {
  const { data: documents, isLoading, error } = useDocuments();
  const deleteMutation = useDeleteDocument();

  const handleDelete = async (documentId) => {
    if (window.confirm("Are you sure you want to delete this document?")) {
      try {
        await deleteMutation.mutateAsync(documentId);
      } catch (error) {
        console.error("Delete error:", error);
        alert("Failed to delete document");
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-20 h-20 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-gray-600 font-medium">
            Loading your study materials...
          </p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card max-w-2xl mx-auto bg-red-50 border-red-200"
      >
        <p className="text-red-600">Error loading documents: {error.message}</p>
      </motion.div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-8 flex items-center justify-between"
      >
        <div>
          <h1 className="text-4xl font-bold gradient-text mb-2 flex items-center gap-3">
            <Sparkles className="w-10 h-10 text-primary-600" />
            My Study Library
          </h1>
          <p className="text-gray-600 text-lg">
            Transform your learning with AI-powered insights
          </p>
        </div>
        <Link to="/upload">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-primary flex items-center space-x-2 shadow-glow"
          >
            <Plus className="w-5 h-5" />
            <span>Upload New</span>
          </motion.button>
        </Link>
      </motion.div>

      {/* Stats Cards */}
      {documents && documents.length > 0 && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4 mb-8"
        >
          <div className="card bg-gradient-to-br from-primary-50 to-accent-50 border-primary-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">
                  Total Documents
                </p>
                <p className="text-3xl font-bold gradient-text">
                  {documents.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
          <div className="card bg-gradient-to-br from-accent-50 to-primary-50 border-accent-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">
                  Ready to Study
                </p>
                <p className="text-3xl font-bold gradient-text">
                  {documents.filter((d) => d.status === "ready").length}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-accent-500 to-primary-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
          <div className="card bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">
                  Total Chunks
                </p>
                <p className="text-3xl font-bold gradient-text">
                  {documents.reduce((sum, d) => sum + (d.chunk_count || 0), 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Documents Grid */}
      {documents && documents.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {documents.map((doc, index) => (
            <motion.div
              key={doc._id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 * index }}
            >
              <DocumentCard document={doc} onDelete={handleDelete} />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center py-20"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-32 h-32 bg-gradient-to-br from-primary-100 to-accent-100 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <FileText className="w-16 h-16 text-primary-600" />
          </motion.div>
          <h3 className="text-2xl font-bold gradient-text mb-3">
            No documents yet
          </h3>
          <p className="text-gray-600 mb-8 text-lg">
            Upload your first study material to begin your AI-powered learning
            journey
          </p>
          <Link to="/upload">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary inline-flex items-center space-x-2 text-lg px-8 py-4"
            >
              <Plus className="w-6 h-6" />
              <span>Upload Document</span>
            </motion.button>
          </Link>
        </motion.div>
      )}
    </div>
  );
};

export default DocumentList;
