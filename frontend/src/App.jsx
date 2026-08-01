import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Landing from "./pages/Landing.jsx";
import UploadResume from "./pages/UploadResume.jsx";
import AnalysisResult from "./pages/AnalysisResult.jsx";
import RecruiterDashboard from "./pages/RecruiterDashboard.jsx";

export default function App() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/upload" element={<UploadResume />} />
          <Route path="/analysis/:candidateId" element={<AnalysisResult />} />
          <Route path="/recruiter" element={<RecruiterDashboard />} />
        </Routes>
      </main>
    </div>
  );
}
