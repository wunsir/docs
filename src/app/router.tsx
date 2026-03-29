import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { ApplicationsPage } from "../pages/ApplicationsPage";
import { ClubDetailPage } from "../pages/ClubDetailPage";
import { HomePage } from "../pages/HomePage";
import { MatchesPage } from "../pages/MatchesPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { PersonaPage } from "../pages/PersonaPage";
import { QuizPage } from "../pages/QuizPage";
import { RecruiterPage } from "../pages/RecruiterPage";
import { RecruiterAccessGate } from "../features/session/RecruiterAccessGate";

export function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/persona" element={<PersonaPage />} />
          <Route path="/matches" element={<MatchesPage />} />
          <Route path="/clubs/:clubId" element={<ClubDetailPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route
            path="/recruiter"
            element={
              <RecruiterAccessGate>
                <RecruiterPage />
              </RecruiterAccessGate>
            }
          />
          <Route path="/home" element={<Navigate replace to="/" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
