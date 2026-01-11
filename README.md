# 🎓 StudyPilot - AI-Powered Study Companion

<div align="center">

![StudyPilot](https://img.shields.io/badge/StudyPilot-AI%20Study%20Assistant-8B5CF6?style=for-the-badge&logo=graduationcap)
![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.14-3776AB?style=for-the-badge&logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=for-the-badge&logo=fastapi&logoColor=white)

**Transform your documents into interactive learning experiences with AI**

[Features](#-features) • [Tech Stack](#-tech-stack) • [Installation](#-installation) • [Demo](#-demo) • [Architecture](#-architecture)

</div>

---

## 📖 Overview

StudyPilot is an advanced AI-powered study platform that leverages **Retrieval-Augmented Generation (RAG)**, **OpenAI GPT-4**, and modern web technologies to create an intelligent learning companion. Upload your study materials and engage with them through multiple AI-powered features.

### 🎯 Key Highlights

- 🤖 **RAG-Based AI Tutor** - Chat with your documents using context-aware AI
- 🎧 **Multi-Voice TTS Podcast** - Convert summaries to audio with 6 AI voices
- 💬 **Conversational Mode (BETA)** - Watch AI personas discuss your content
- 🎯 **Smart Quiz System** - Auto-generated MCQs with instant feedback
- 📅 **Intelligent Scheduling** - AI-powered study plans
- ✨ **Beautiful Modern UI** - Purple-themed design with smooth animations

---

## ✨ Features

### 1. **AI-Powered Document Chat**

- Upload PDF/DOCX files for instant processing
- RAG implementation using **LangChain** for context-aware responses
- Vector similarity search with cosine similarity
- Real-time chat with message history
- WhatsApp-style typing indicators and animations

### 2. **TTS Podcast Generation**

- **6 Premium AI Voices** (Alloy, Echo, Fable, Onyx, Nova, Shimmer)
- Variable playback speed (0.5x - 2.0x)
- Vinyl record UI with spinning animations
- Download capability for offline listening
- **BETA: Conversational Mode** - Simulated dialogue between teacher & student personas

### 3. **MCQ Quiz System**

- Automatic question generation from documents
- 3 difficulty levels (Easy, Medium, Hard)
- Instant feedback with explanations
- Score tracking and results display
- Animated card-flip interactions

### 4. **Smart Study Scheduler**

- AI-generated personalized study plans
- Configurable exam dates and difficulty
- Day-by-day breakdown with topics
- Progress tracking

### 5. **Intelligent Summaries**

- AI-powered document summarization
- "Easy language" mode for simplified explanations
- One-click copy to clipboard
- Auto-generation if not exists

### 6. **Modern UI/UX**

- Glassmorphism effects and gradients
- Framer Motion animations
- Floating Action Button (FAB) for quick navigation
- Responsive design
- Custom document naming
- Real-time status updates

---

## 🛠️ Tech Stack

### **Backend**

| Technology       | Purpose                                     |
| ---------------- | ------------------------------------------- |
| **FastAPI**      | High-performance async API framework        |
| **Python 3.14**  | Core backend language                       |
| **MongoDB**      | Document database with Motor async driver   |
| **LangChain**    | RAG framework & LLM orchestration           |
| **OpenAI GPT-4** | Language model for chat, summaries, quizzes |
| **OpenAI TTS**   | Text-to-speech audio generation             |
| **Pydantic**     | Data validation & settings management       |
| **scikit-learn** | Cosine similarity for vector search         |

### **Frontend**

| Technology        | Purpose                     |
| ----------------- | --------------------------- |
| **React 18**      | UI library with hooks       |
| **Vite**          | Lightning-fast build tool   |
| **TailwindCSS**   | Utility-first CSS framework |
| **Framer Motion** | Animation library           |
| **React Query**   | Server state management     |
| **React Router**  | Client-side routing         |
| **Axios**         | HTTP client                 |
| **Lucide React**  | Icon library                |

### **AI & NLP**

- **OpenAI GPT-4** - Conversational AI, content generation
- **OpenAI Embeddings** (`text-embedding-3-small`) - Document vectorization
- **LangChain** - RAG pipeline, prompt templates
- **Custom Vector Store** - In-memory similarity search

---

## 🏗️ Architecture

### **RAG Pipeline**

```
Document Upload → Text Extraction → Chunking → Embedding Generation → Vector Storage
                                                                              ↓
User Query → Embedding → Similarity Search → Context Retrieval → LLM → Response
```

### **System Design**

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   React     │ ←──→    │   FastAPI    │ ←──→    │   MongoDB   │
│  Frontend   │  HTTP   │   Backend    │  Async  │   Database  │
└─────────────┘         └──────────────┘         └─────────────┘
                               ↓
                        ┌──────────────┐
                        │  OpenAI API  │
                        │  - GPT-4     │
                        │  - TTS       │
                        │  - Embeddings│
                        └──────────────┘
```

### **Key Technical Implementations**

#### 1. **RAG Service** (`backend/services/rag_service.py`)

```python
# Retrieval-Augmented Generation
- Document chunking (1000 chars, 200 overlap)
- Embedding generation (OpenAI text-embedding-3-small)
- Vector similarity search (cosine similarity)
- Context-aware prompt engineering
- Streaming responses
```

#### 2. **Vector Store** (`backend/database/chromadb_client.py`)

```python
# Custom in-memory vector database
- scikit-learn cosine similarity
- Efficient metadata filtering
- Document-specific retrieval
```

#### 3. **Optimistic UI Updates** (`frontend/src/pages/Chat.jsx`)

```javascript
// Instant message display before server response
- Optimistic rendering
- Error rollback handling
- React Query cache management
```

---

## 🚀 Installation

### **Prerequisites**

- Python 3.14+
- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key

### **Backend Setup**

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create .env file in project root
echo "OPENAI_API_KEY=your_key_here" > ../.env
echo "MONGODB_URI=mongodb://localhost:27017/studypilot" >> ../.env

python main.py
```

### **Frontend Setup**

```bash
cd frontend
npm install
npm run dev
```

### **Environment Variables**

```env
OPENAI_API_KEY=sk-...
MONGODB_URI=mongodb://localhost:27017/studypilot
UPLOAD_FOLDER=uploads
CHROMADB_PATH=chromadb_data
```

---

## 💡 Advanced Features Showcase

### **1. Custom Vector Search Implementation**

Instead of using ChromaDB/Pinecone, implemented a lightweight in-memory vector store using `scikit-learn`:

- **Cosine similarity** for finding relevant document chunks
- **Metadata filtering** for document-specific queries
- **Efficient retrieval** without heavy dependencies

### **2. Async Database Operations**

Used **Motor** (async MongoDB driver) for non-blocking I/O:

```python
await db.documents.find_one({"_id": ObjectId(document_id)})
```

### **3. Streaming LLM Responses**

Implemented real-time streaming for better UX:

```python
async for chunk in llm.stream():
    yield chunk
```

### **4. Optimistic UI Updates**

Modern React patterns for instant feedback:

```javascript
// Show message immediately, update on server confirmation
const optimisticMessage = { ...userMessage, isOptimistic: true };
```

### **5. Advanced Animations**

Framer Motion with spring physics:

```javascript
<motion.div
  initial={{ y: 30, scale: 0.9 }}
  animate={{ y: 0, scale: 1 }}
  transition={{ type: "spring", stiffness: 500 }}
/>
```

---

## 📊 Performance Optimizations

- ✅ **React Query** for intelligent caching and auto-refetch
- ✅ **Lazy loading** with React.lazy and Suspense
- ✅ **Debounced search** for better API usage
- ✅ **Optimistic UI** for instant feedback
- ✅ **Background processing** for document uploads
- ✅ **Efficient vector search** with cosine similarity
- ✅ **Auto-generated summaries** to reduce API calls

---

## 🔒 Security Features

- ✅ CORS configuration
- ✅ Input validation with Pydantic
- ✅ File type restrictions (PDF/DOCX only)
- ✅ Error handling and logging
- ✅ Async operations to prevent blocking
- ✅ Environment variable management

---

## 📝 API Endpoints

### **Documents**

- `POST /api/documents/upload` - Upload document
- `GET /api/documents` - List all documents
- `GET /api/documents/{id}` - Get specific document
- `DELETE /api/documents/{id}` - Delete document
- `PATCH /api/documents/{id}/name` - Update custom name

### **Chat**

- `POST /api/chat/send` - Send message
- `GET /api/chat/history/{document_id}` - Get chat history

### **Features**

- `POST /api/summary/generate` - Generate summary
- `POST /api/schedule/generate` - Create study plan
- `POST /api/mcq/generate` - Generate quiz
- `POST /api/audio/generate` - Generate TTS audio
- `GET /api/audio/stream/{document_id}` - Stream audio

---

## 🎨 Design System

### **Color Palette**

```css
Primary: Purple (#8B5CF6)
Secondary: Teal (#14B8A6)
Accent: Pink (#EC4899)
Success: Emerald (#10B981)
```

### **UI Components**

- Glassmorphic cards
- Gradient buttons
- Animated modals
- Floating Action Button (FAB)
- Custom scrollbars
- Skeleton loaders

---

## 🚧 Future Enhancements (RND in works)

- [ ] YouTube transcript ingestion
- [ ] Learning analytics dashboard
- [ ] Spaced repetition scheduling
- [ ] Multi-user support with authentication
- [ ] Real-time collaboration
- [ ] Mobile app (React Native)
- [ ] Voice input for queries
- [ ] Export to Anki/Notion

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Developer

**Shivam Taware**

Built with ❤️ using FastAPI, React, and OpenAI

---

<div align="center">

### ⭐ Star this repo if you find it helpful!

**Made for developers who love building intelligent applications**

</div>
