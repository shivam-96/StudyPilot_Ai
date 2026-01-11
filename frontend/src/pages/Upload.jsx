import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import {
  Upload as UploadIcon,
  FileText,
  CheckCircle,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useUploadDocument } from "../api/documents";
import LoadingScreen from "../components/UI/LoadingScreen";

const Upload = () => {
  const navigate = useNavigate();
  const [showLoading, setShowLoading] = useState(false);
  const uploadMutation = useUploadDocument();

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
    },
    maxFiles: 1,
    onDrop: async (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];

        try {
          setShowLoading(true);
          const result = await uploadMutation.mutateAsync(file);

          // Keep loading screen for 3 seconds to allow processing to complete
          setTimeout(() => {
            setShowLoading(false);
            navigate("/");
          }, 3000);
        } catch (error) {
          console.error("Upload error:", error);
          setShowLoading(false);
        }
      }
    },
  });

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold gradient-text mb-2">
          Upload Document
        </h1>
        <p className="text-gray-600">
          Upload your study materials and let AI transform them into an
          interactive learning experience
        </p>
      </motion.div>

      {/* Upload Area */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        {...getRootProps()}
        className={`border-3 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all duration-300
          ${
            isDragActive
              ? "border-primary-500 bg-primary-50 shadow-glow scale-105"
              : uploadMutation.isError
              ? "border-red-300 bg-red-50"
              : "border-primary-300 hover:border-primary-500 hover:bg-primary-50/30 hover:shadow-lg"
          }`}
      >
        <input {...getInputProps()} />

        <AnimatePresence mode="wait">
          {uploadMutation.isPending ? (
            <motion.div
              key="uploading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-20 h-20 bg-gradient-to-br from-primary-400 to-accent-500 rounded-full flex items-center justify-center mb-4 shadow-glow"
              >
                <UploadIcon className="w-10 h-10 text-white" />
              </motion.div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Uploading...
              </h3>
              <p className="text-gray-600">
                Preparing your document for AI processing
              </p>
            </motion.div>
          ) : uploadMutation.isError ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center"
            >
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-10 h-10 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Upload Failed
              </h3>
              <p className="text-red-600 mb-4">
                {uploadMutation.error?.response?.data?.detail ||
                  "An error occurred"}
              </p>
              <button
                onClick={() => uploadMutation.reset()}
                className="btn-primary"
              >
                Try Again
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center"
            >
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="w-20 h-20 bg-gradient-to-br from-primary-400 to-accent-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg"
              >
                <UploadIcon className="w-10 h-10 text-white" />
              </motion.div>
              <h3 className="text-2xl font-bold gradient-text mb-3">
                {isDragActive
                  ? "Drop it here!"
                  : "Drop your file or click to browse"}
              </h3>
              <p className="text-gray-600 mb-6 text-lg">
                {isDragActive
                  ? "Release to upload"
                  : "Drag & drop or click to select"}
              </p>
              <div className="flex gap-6 text-sm">
                <motion.span
                  whileHover={{ scale: 1.05 }}
                  className="flex items-center bg-primary-100 px-4 py-2 rounded-lg"
                >
                  <FileText className="w-5 h-5 mr-2 text-primary-600" />
                  <span className="font-medium text-primary-700">PDF</span>
                </motion.span>
                <motion.span
                  whileHover={{ scale: 1.05 }}
                  className="flex items-center bg-accent-100 px-4 py-2 rounded-lg"
                >
                  <FileText className="w-5 h-5 mr-2 text-accent-600" />
                  <span className="font-medium text-accent-700">DOCX</span>
                </motion.span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Info Cards */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-12 grid grid-cols-3 gap-6"
      >
        {[
          {
            num: 1,
            title: "Upload",
            desc: "Drop your study material",
            color: "from-primary-500 to-primary-600",
          },
          {
            num: 2,
            title: "AI Processing",
            desc: "We analyze your content",
            color: "from-accent-500 to-primary-500",
          },
          {
            num: 3,
            title: "Interactive Learning",
            desc: "Chat, summarize & plan",
            color: "from-primary-600 to-accent-600",
          },
        ].map((item, index) => (
          <motion.div
            key={index}
            whileHover={{ y: -5, scale: 1.02 }}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 + index * 0.1 }}
            className="card text-center relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary-50 to-accent-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10">
              <div
                className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-2xl mx-auto mb-3 flex items-center justify-center shadow-lg`}
              >
                <span className="text-white font-bold text-xl">{item.num}</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-2">{item.title}</h4>
              <p className="text-sm text-gray-600">{item.desc}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Loading Screen Overlay */}
      <AnimatePresence>
        {showLoading && (
          <LoadingScreen message="Uploading & Processing Document" />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Upload;
