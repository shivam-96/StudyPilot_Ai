import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Sparkles,
  Trophy,
  Loader2,
  Brain,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDocument } from "../api/documents";
import { useGenerateMCQ, useMCQs, useSubmitQuiz } from "../api/mcq";

const Quiz = () => {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState("medium");
  const [numQuestions, setNumQuestions] = useState(10);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);

  const { data: document } = useDocument(documentId);
  const { data: mcqData } = useMCQs(documentId, difficulty);
  const generateMutation = useGenerateMCQ();
  const submitMutation = useSubmitQuiz();

  const handleGenerate = async () => {
    try {
      await generateMutation.mutateAsync({
        documentId,
        numQuestions,
        difficulty,
      });
      setQuizStarted(true);
      setCurrentQuestion(0);
      setSelectedAnswers({});
      setShowResults(false);
    } catch (error) {
      console.error("Generate error:", error);
    }
  };

  const handleSelectAnswer = (answerIndex) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion]: answerIndex,
    });
  };

  const handleNext = () => {
    const totalQuestions = questions.length;
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handleSubmit = async () => {
    const answers = Object.entries(selectedAnswers).map(([qIndex, answer]) => ({
      question_index: parseInt(qIndex),
      selected_answer: answer,
    }));

    try {
      const results = await submitMutation.mutateAsync({
        documentId,
        answers,
      });
      setShowResults(true);
    } catch (error) {
      console.error("Submit error:", error);
    }
  };

  const questions =
    mcqData?.questions || generateMutation.data?.questions || [];
  const currentQ = questions[currentQuestion];
  const results = submitMutation.data;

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
            <Brain className="w-8 h-8 text-primary-600" />
            Quiz Time
          </h1>
          <p className="text-gray-600">{document?.filename}</p>
        </div>
      </motion.div>

      {/* Results View */}
      {showResults && results ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Score Card */}
          <div className="card mb-6 text-center bg-gradient-to-br from-primary-50 to-accent-50">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="mb-4"
            >
              <div className="w-32 h-32 mx-auto bg-gradient-to-br from-primary-500 to-accent-500 rounded-full flex items-center justify-center shadow-glow-lg">
                <Trophy className="w-16 h-16 text-white" />
              </div>
            </motion.div>
            <h2 className="text-4xl font-bold gradient-text mb-2">
              {results.score_percentage}%
            </h2>
            <p className="text-xl text-gray-700 mb-1">
              {results.correct_answers} / {results.total_questions} Correct
            </p>
            <p className="text-gray-600">
              {results.score_percentage >= 80
                ? "🎉 Excellent work!"
                : results.score_percentage >= 60
                ? "👍 Good job!"
                : "💪 Keep practicing!"}
            </p>
          </div>

          {/* Answer Review */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Review Answers
            </h3>
            {results.results.map((result, index) => (
              <motion.div
                key={index}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                className={`card border-l-4 ${
                  result.is_correct
                    ? "border-green-500 bg-green-50/50"
                    : "border-red-500 bg-red-50/50"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-semibold text-gray-900 flex-1">
                    Q{index + 1}: {result.question}
                  </h4>
                  {result.is_correct ? (
                    <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 ml-2" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 ml-2" />
                  )}
                </div>
                <div className="space-y-2 mb-3">
                  <p
                    className={`text-sm ${
                      result.is_correct ? "text-green-700" : "text-red-700"
                    }`}
                  >
                    Your answer:{" "}
                    {
                      questions[result.question_index]?.options[
                        result.selected_answer
                      ]
                    }
                  </p>
                  {!result.is_correct && (
                    <p className="text-sm text-green-700">
                      Correct answer:{" "}
                      {
                        questions[result.question_index]?.options[
                          result.correct_answer
                        ]
                      }
                    </p>
                  )}
                </div>
                <div className="bg-white rounded-lg p-3 border border-primary-200">
                  <p className="text-sm text-gray-700">{result.explanation}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setShowResults(false);
              setQuizStarted(false);
              setCurrentQuestion(0);
              setSelectedAnswers({});
            }}
            className="btn-primary w-full mt-6"
          >
            Take Another Quiz
          </motion.button>
        </motion.div>
      ) : quizStarted && questions.length > 0 ? (
        /* Quiz View */
        <div>
          {/* Progress Bar */}
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">
                Question {currentQuestion + 1} of {questions.length}
              </span>
              <span className="text-sm text-gray-600">
                {Object.keys(selectedAnswers).length} answered
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${((currentQuestion + 1) / questions.length) * 100}%`,
                }}
                className="bg-gradient-to-r from-primary-500 to-accent-500 h-2 rounded-full"
              />
            </div>
          </div>

          {/* Question Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="card mb-6"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                {currentQ?.question}
              </h3>

              <div className="space-y-3">
                {currentQ?.options.map((option, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleSelectAnswer(index)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                      selectedAnswers[currentQuestion] === index
                        ? "border-primary-500 bg-gradient-to-r from-primary-50 to-accent-50 shadow-md"
                        : "border-gray-200 hover:border-primary-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 ${
                          selectedAnswers[currentQuestion] === index
                            ? "border-primary-500 bg-primary-500"
                            : "border-gray-300"
                        }`}
                      >
                        {selectedAnswers[currentQuestion] === index && (
                          <div className="w-2 h-2 bg-white rounded-full" />
                        )}
                      </div>
                      <span className="text-gray-900">{option}</span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex gap-4">
            {currentQuestion < questions.length - 1 ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleNext}
                disabled={selectedAnswers[currentQuestion] === undefined}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next Question →
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={
                  Object.keys(selectedAnswers).length !== questions.length ||
                  submitMutation.isPending
                }
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Trophy className="w-5 h-5" />
                    <span>Submit Quiz</span>
                  </>
                )}
              </motion.button>
            )}
          </div>
        </div>
      ) : (
        /* Setup View */
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <div className="card">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary-600" />
              Generate Quiz
            </h2>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Number of Questions
                </label>
                <select
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                  className="input-field"
                >
                  <option value="5">5 Questions</option>
                  <option value="10">10 Questions</option>
                  <option value="15">15 Questions</option>
                  <option value="20">20 Questions</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="input-field"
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
              disabled={generateMutation.isPending}
              className="btn-primary w-full flex items-center justify-center space-x-2"
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating Questions...</span>
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5" />
                  <span>Generate Quiz</span>
                </>
              )}
            </motion.button>
          </div>

          {generateMutation.isError && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 card bg-red-50 border-red-200"
            >
              <p className="text-red-600">
                Error:{" "}
                {generateMutation.error?.response?.data?.detail ||
                  "Failed to generate quiz"}
              </p>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default Quiz;
