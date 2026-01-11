import { Routes, Route } from "react-router-dom";
import MainLayout from "./components/Layout/MainLayout";
import Upload from "./pages/Upload";
import DocumentList from "./pages/DocumentList";
import Chat from "./pages/Chat";
import Summary from "./pages/Summary";
import StudySchedule from "./pages/StudySchedule";
import Quiz from "./pages/Quiz";
import Podcast from "./pages/Podcast";

function App() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<DocumentList />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/chat/:documentId" element={<Chat />} />
        <Route path="/summary/:documentId" element={<Summary />} />
        <Route path="/schedule/:documentId" element={<StudySchedule />} />
        <Route path="/quiz/:documentId" element={<Quiz />} />
        <Route path="/podcast/:documentId" element={<Podcast />} />
      </Routes>
    </MainLayout>
  );
}

export default App;
