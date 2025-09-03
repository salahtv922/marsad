
import React, { useState, useCallback } from 'react';
import type { Report, Language } from '../types';
import { UI_TEXT } from '../constants';
import IncidentCard from './IncidentCard';
import ClipboardIcon from './icons/ClipboardIcon';

interface ReportDisplayProps {
  report: Report | null;
  isLoading: boolean;
  language: Language;
  hasSearched: boolean;
}

const LoadingState: React.FC<{ text: { [key: string]: string } }> = ({ text }) => (
    <div className="text-center p-10">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-500 mx-auto mb-4"></div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{text.loadingTitle}</h2>
        <p className="text-gray-600 dark:text-gray-300 mt-2">{text.loadingMessage}</p>
    </div>
);

const EmptyState: React.FC<{ text: { [key: string]: string }; title: string; message: string }> = ({ text, title, message }) => (
    <div className="text-center p-10 bg-white dark:bg-gray-800 rounded-lg shadow-md">
         <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        </svg>
        <h2 className="mt-2 text-2xl font-bold text-gray-800 dark:text-white">{title}</h2>
        <p className="text-gray-600 dark:text-gray-300 mt-2">{message}</p>
    </div>
);

const ReportDisplay: React.FC<ReportDisplayProps> = ({ report, isLoading, language, hasSearched }) => {
  const text = UI_TEXT[language];
  const [copyStatus, setCopyStatus] = useState(text.copyReport);

  const copyReportToClipboard = useCallback(() => {
    if (!report) return;

    let reportText = `${text.dailyBriefing}\n====================\n${report.dailyBriefing}\n\n`;
    reportText += `${text.incidents}\n====================\n\n`;

    report.incidents.forEach((incident, index) => {
      reportText += `INCIDENT ${index + 1}: ${incident.title}\n`;
      reportText += `--------------------\n`;
      reportText += `${text.category}: ${incident.category}\n`;
      reportText += `${text.location}: ${incident.location}\n`;
      reportText += `${text.date}: ${incident.date}\n`;
      reportText += `${text.impact}: ${incident.impact}\n`;
      reportText += `${text.actors}: ${incident.actors}\n`;
      reportText += `${text.significance}: ${incident.significance}\n\n`;
      reportText += `Summary:\n${incident.summary}\n\n`;
      reportText += `Sources:\n`;
      incident.sources?.forEach(source => {
          reportText += `- ${source.title}: ${source.uri}\n`;
      });
      reportText += `\n\n`;
    });

    navigator.clipboard.writeText(reportText).then(() => {
        setCopyStatus(text.copied);
        setTimeout(() => setCopyStatus(text.copyReport), 2000);
    });
  }, [report, text, language]);


  if (isLoading) {
    return <LoadingState text={text} />;
  }

  if (!hasSearched) {
      return <EmptyState text={text} title={text.welcomeTitle} message={text.welcomeMessage} />;
  }

  if (!report || (!report.dailyBriefing && report.incidents.length === 0)) {
    return <EmptyState text={text} title={text.noResultsTitle} message={text.noResultsMessage} />;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      <div>
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">{text.dailyBriefing}</h2>
            <button
                onClick={copyReportToClipboard}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-700 bg-indigo-100 dark:text-indigo-200 dark:bg-indigo-900/50 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all"
            >
                <ClipboardIcon className="w-5 h-5"/>
                <span>{copyStatus}</span>
            </button>
        </div>
        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
          <p className="text-gray-700 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
            {report.dailyBriefing}
          </p>
        </div>
      </div>

      <div>
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">{text.incidents}</h2>
        <div className="space-y-6">
          {report.incidents.map((incident, index) => (
            <IncidentCard key={index} incident={incident} language={language} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReportDisplay;