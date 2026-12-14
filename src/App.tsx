import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { AppProvider } from './context/AppContext';
import Chatbot from './pages/Chatbot';
import HelpTutorials from './pages/HelpTutorials';
import NewsSentiment from './pages/NewsSentiment';
import Overview from './pages/Overview';
import Settings from './pages/Settings';
import StockAnalysis from './pages/StockAnalysis';
import StockPrediction from './pages/StockPrediction';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/analysis" element={<StockAnalysis />} />
            <Route path="/analysis/:ticker" element={<StockAnalysis />} />
            <Route path="/prediction" element={<StockPrediction />} />
            <Route path="/prediction/:ticker" element={<StockPrediction />} />
            <Route path="/news" element={<NewsSentiment />} />
            <Route path="/chatbot" element={<Chatbot />} />
            <Route path="/help" element={<HelpTutorials />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </AppProvider>
  );
}
