import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LearningProvider } from './store/LearningContext';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { ChapterLearnPage } from './pages/ChapterLearnPage';
import { FlashTrainerPage } from './pages/FlashTrainerPage';
import { MatrixLibraryPage } from './pages/MatrixLibraryPage';
import { PuzzleStudioPage } from './pages/PuzzleStudioPage';
import { SelfCheckPage } from './pages/SelfCheckPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { NotesPage } from './pages/NotesPage';

export const App: React.FC = () => {
  return (
    <LearningProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="learn/:chapterId" element={<ChapterLearnPage />} />
            <Route path="trainer" element={<FlashTrainerPage />} />
            <Route path="matrix" element={<MatrixLibraryPage />} />
            <Route path="puzzle" element={<PuzzleStudioPage />} />
            <Route path="self-check" element={<SelfCheckPage />} />
            <Route path="notes" element={<NotesPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </LearningProvider>
  );
};

export default App;
