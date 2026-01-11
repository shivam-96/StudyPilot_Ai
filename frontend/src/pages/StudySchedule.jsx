import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Loader2,
  Sparkles,
  Clock,
  Target,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDocument } from "../api/documents";
import { useGenerateSchedule } from "../api/schedule";

const StudySchedule = () => {
  const { documentId } = useParams();
  const [examDate, setExamDate] = useState(null);
  const [difficulty, setDifficulty] = useState("medium");

  const { data: document } = useDocument(documentId);
  const generateScheduleMutation = useGenerateSchedule();

  const handleGenerate = () => {
    if (!examDate) {
      alert("Please select an exam date");
      return;
    }

    generateScheduleMutation.mutate({
      documentId,
      examDate: examDate.toISOString(),
      difficulty,
    });
  };

  const scheduleData = generateScheduleMutation.data?.schedule;

  const difficultyColors = {
    easy: {
      bg: "from-accent-500 to-primary-400",
      text: "text-accent-700",
      badge: "bg-accent-100",
    },
    medium: {
      bg: "from-primary-500 to-primary-600",
      text: "text-primary-700",
      badge: "bg-primary-100",
    },
    hard: {
      bg: "from-primary-600 to-primary-800",
      text: "text-primary-800",
      badge: "bg-primary-200",
    },
  };

  return (
    <div className="max-w-5xl mx-auto">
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
            <CalendarIcon className="w-8 h-8 text-primary-600" />
            Study Schedule
          </h1>
          <p className="text-gray-600">{document?.filename}</p>
        </div>
      </motion.div>

      {/* Generator Form */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="card mb-6"
      >
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary-600" />
          Create Your Study Plan
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Date Picker */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Exam Date
            </label>
            <DatePicker
              selected={examDate}
              onChange={(date) => setExamDate(date)}
              minDate={new Date()}
              dateFormat="MMMM d, yyyy"
              className="input-field w-full"
              placeholderText="Select your exam date"
            />
          </div>

          {/* Difficulty Selector */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Study Intensity
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="input-field w-full"
            >
              <option value="easy">📖 Easy</option>
              <option value="medium">📚 Medium</option>
              <option value="hard">🎓 Hard</option>
            </select>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerate}
          disabled={generateScheduleMutation.isPending}
          className="btn-primary w-full flex items-center justify-center space-x-2 text-lg py-4"
        >
          {generateScheduleMutation.isPending ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="w-6 h-6" />
              </motion.div>
              <span>Creating Your Schedule...</span>
            </>
          ) : (
            <>
              <CalendarIcon className="w-6 h-6" />
              <span>Generate Study Schedule</span>
            </>
          )}
        </motion.button>
      </motion.div>

      {/* Schedule Display */}
      <AnimatePresence mode="wait">
        {scheduleData ? (
          <motion.div
            key="schedule"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {/* Schedule Header */}
            <div className="card mb-6 bg-gradient-to-br from-primary-50 to-accent-50 border-primary-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold gradient-text mb-2">
                    Your Personalized Study Plan
                  </h2>
                  <div className="flex gap-6 text-sm text-gray-600">
                    <span className="flex items-center gap-2">
                      <CalendarIcon className="w-4 h-4 text-primary-600" />
                      Exam:{" "}
                      {new Date(scheduleData.exam_date).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary-600" />
                      {scheduleData.total_days} days
                    </span>
                    <span className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-primary-600" />
                      {scheduleData.difficulty}
                    </span>
                  </div>
                </div>
                <div
                  className={`px-4 py-2 rounded-xl font-semibold ${
                    difficultyColors[scheduleData.difficulty]?.badge
                  } ${difficultyColors[scheduleData.difficulty]?.text}`}
                >
                  {scheduleData.difficulty.toUpperCase()}
                </div>
              </div>
            </div>

            {/* Schedule Days */}
            {scheduleData.schedule && scheduleData.schedule.length > 0 ? (
              <div className="space-y-4">
                {scheduleData.schedule.map((day, index) => (
                  <motion.div
                    key={index}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ x: 5, scale: 1.01 }}
                    className={`card relative overflow-hidden ${
                      day.type === "revision"
                        ? "border-l-4 border-accent-500 bg-gradient-to-r from-accent-50/50 to-white"
                        : day.type === "rest"
                        ? "border-l-4 border-secondary-500 bg-gradient-to-r from-secondary-50/50 to-white"
                        : "border-l-4 border-primary-500 bg-gradient-to-r from-primary-50/50 to-white"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${
                            day.type === "revision"
                              ? "from-accent-500 to-accent-600"
                              : day.type === "rest"
                              ? "from-secondary-500 to-secondary-600"
                              : "from-primary-500 to-primary-600"
                          } flex items-center justify-center shadow-lg`}
                        >
                          <span className="text-white font-bold">
                            {day.day}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 text-lg">
                            Day {day.day}
                            {day.date &&
                              ` • ${new Date(day.date).toLocaleDateString(
                                "en-US",
                                { month: "short", day: "numeric" }
                              )}`}
                          </h3>
                          {day.duration && (
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {day.duration}
                            </p>
                          )}
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          day.type === "revision"
                            ? "bg-accent-100 text-accent-700"
                            : day.type === "rest"
                            ? "bg-secondary-100 text-secondary-700"
                            : "bg-primary-100 text-primary-700"
                        }`}
                      >
                        {day.type || "learning"}
                      </span>
                    </div>

                    {day.topics && day.topics.length > 0 && (
                      <div className="mb-3">
                        <p className="text-sm font-semibold text-gray-700 mb-2">
                          📚 Topics:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {day.topics.map((topic, i) => (
                            <span
                              key={i}
                              className="px-3 py-1 bg-white rounded-lg text-sm text-gray-700 border border-primary-200"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {day.activities && day.activities.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-2">
                          ✓ Activities:
                        </p>
                        <ul className="space-y-1">
                          {day.activities.map((activity, i) => (
                            <li
                              key={i}
                              className="text-sm text-gray-600 flex items-start gap-2"
                            >
                              <span className="text-primary-500 mt-1">•</span>
                              <span>{activity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : scheduleData.raw_response ? (
              <div className="card">
                <div className="prose max-w-none">
                  <div className="whitespace-pre-wrap text-gray-700 bg-gradient-to-br from-primary-50/30 to-accent-50/30 p-6 rounded-xl">
                    {scheduleData.raw_response}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-600 text-center">
                Schedule data unavailable
              </p>
            )}

            {/* Tips */}
            {scheduleData.tips && scheduleData.tips.length > 0 && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="card mt-6 bg-gradient-to-br from-accent-50 to-primary-50 border-accent-200"
              >
                <h3 className="font-bold text-lg gradient-text mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary-600" />
                  Study Tips for Success
                </h3>
                <ul className="space-y-2">
                  {scheduleData.tips.map((tip, i) => (
                    <motion.li
                      key={i}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.4 + i * 0.05 }}
                      className="flex items-start gap-3 text-sm text-gray-700"
                    >
                      <span className="text-primary-600 font-bold mt-0.5">
                        →
                      </span>
                      <span>{tip}</span>
                    </motion.li>
                  ))}
                </ul>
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
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-24 h-24 bg-gradient-to-br from-primary-100 to-accent-100 rounded-2xl flex items-center justify-center mx-auto mb-6"
            >
              <CalendarIcon className="w-12 h-12 text-primary-600" />
            </motion.div>
            <h3 className="text-2xl font-bold gradient-text mb-2">
              Create Your Study Schedule
            </h3>
            <p className="text-gray-600 text-lg">
              Select your exam date and intensity to get started
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error State */}
      {generateScheduleMutation.isError && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 card bg-red-50 border-red-200"
        >
          <p className="text-red-600">
            Error:{" "}
            {generateScheduleMutation.error?.response?.data?.detail ||
              "Failed to generate schedule"}
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default StudySchedule;
