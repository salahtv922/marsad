import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import FilterPanel from './components/FilterPanel';
import ReportDisplay from './components/ReportDisplay';
import { generateSecurityReport } from './services/geminiService';
// FIX: Import `Language` as a value to use it in `useState`, while keeping `Report` as a type-only import.
import { Language, type Report } from './types';

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>(Language.AR);
  const [report, setReport] = useState<Report | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const handleGenerateReport = useCallback(async (
    startDate: string,
    endDate: string, 
    countries: string[], 
    keyThemes: string
  ) => {
    setIsLoading(true);
    setHasSearched(true);
    setReport(null);
    try {
      const result = await generateSecurityReport(startDate, endDate, countries, keyThemes, language);
      setReport(result);
    } catch (error) {
      console.error("Failed to generate report:", error);
      setReport(null);
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <Header language={language} setLanguage={setLanguage} />
      <div className="flex flex-col md:flex-row">
        <FilterPanel 
          language={language} 
          onGenerate={handleGenerateReport} 
          isLoading={isLoading} 
        />
        <main className="flex-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 68px)'}}>
          <ReportDisplay 
            report={report} 
            isLoading={isLoading} 
            language={language}
            hasSearched={hasSearched} 
          />
        </main>
      </div>
    </div>
  );
};

export default App;
