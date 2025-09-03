
import React from 'react';
import type { Incident, Language } from '../types';
import { UI_TEXT } from '../constants';

interface IncidentCardProps {
  incident: Incident;
  language: Language;
}

const InfoRow: React.FC<{ label: string; value?: string; highlight?: boolean }> = ({ label, value, highlight = false }) => (
  <div className="flex flex-col sm:flex-row">
    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 w-32 flex-shrink-0">{label}</dt>
    <dd className={`mt-1 text-sm sm:mt-0 sm:col-span-2 ${highlight ? 'text-indigo-800 dark:text-indigo-300 font-semibold' : 'text-gray-900 dark:text-gray-100'}`}>{value || 'N/A'}</dd>
  </div>
);


const IncidentCard: React.FC<IncidentCardProps> = ({ incident, language }) => {
  const text = UI_TEXT[language];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-shadow duration-300 hover:shadow-xl">
      <div className="px-4 py-5 sm:px-6 bg-gray-50 dark:bg-gray-700">
        <h3 className="text-lg leading-6 font-bold text-gray-900 dark:text-white">
          {incident.title}
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-300">{incident.category}</p>
      </div>
      <div className="border-t border-gray-200 dark:border-gray-600 px-4 py-5 sm:p-6">
        <dl className="space-y-4">
          <InfoRow label={text.location} value={incident.location} />
          <InfoRow label={text.date} value={incident.date} />
          <InfoRow label={text.impact} value={incident.impact} />
          <InfoRow label={text.actors} value={incident.actors} />
          <InfoRow label={text.significance} value={incident.significance} highlight={true} />
          
          <div className="flex flex-col">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{text.sources}</dt>
              <dd className="text-sm text-gray-900 dark:text-gray-100">
                  <ul className="list-disc list-inside space-y-1">
                      {incident.sources?.map((source, index) => (
                          <li key={index}>
                              <a 
                                href={source.uri} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 underline"
                                title={source.title}
                              >
                                {new URL(source.uri).hostname}
                              </a>
                          </li>
                      ))}
                  </ul>
              </dd>
          </div>

          <div className="pt-4">
            <p className="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">{incident.summary}</p>
          </div>
        </dl>
      </div>
    </div>
  );
};

export default IncidentCard;