import React, { useState } from 'react';
import type { Language } from '../types';
import { UI_TEXT, COUNTRIES } from '../constants';

interface FilterPanelProps {
  language: Language;
  onGenerate: (startDate: string, endDate: string, countries: string[], keyThemes: string) => void;
  isLoading: boolean;
}

const FilterPanel: React.FC<FilterPanelProps> = ({ language, onGenerate, isLoading }) => {
  const text = UI_TEXT[language];
  const today = new Date().toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [selectedCountries, setSelectedCountries] = useState<string[]>(['Mali', 'Niger', 'Burkina Faso']);
  const [keyThemes, setKeyThemes] = useState('terrorist attack, armed clash, IED explosion, bombing, kidnapping, security operations, counter-terrorism, military coup, political instability, protests, border security, smuggling, JNIM, ISGS, Al-Qaeda, Islamic State, humanitarian crisis');

  const handleCountryChange = (countryValue: string) => {
    setSelectedCountries(prev =>
      prev.includes(countryValue)
        ? prev.filter(c => c !== countryValue)
        : [...prev, countryValue]
    );
  };
  
  const setToday = () => {
      const todayStr = new Date().toISOString().split('T')[0];
      setStartDate(todayStr);
      setEndDate(todayStr);
  };
  
  const setThisWeek = () => {
      const todayDate = new Date();
      const todayStr = todayDate.toISOString().split('T')[0];
      const weekAgo = new Date(todayDate.setDate(todayDate.getDate() - 6)).toISOString().split('T')[0];
      setStartDate(weekAgo);
      setEndDate(todayStr);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCountries.length === 0) {
       alert(language === 'ar' ? 'الرجاء اختيار دولة واحدة على الأقل.' : 'Please select at least one country.');
       return;
    }
    if (!startDate || !endDate) {
        alert(language === 'ar' ? 'الرجاء تحديد تاريخ البدء والانتهاء.' : 'Please specify a start and end date.');
        return;
    }
    onGenerate(startDate, endDate, selectedCountries, keyThemes);
  };

  return (
    <aside className="w-full md:w-80 lg:w-96 bg-white dark:bg-gray-800 p-6 shadow-lg">
      <form onSubmit={handleSubmit}>
        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">{text.filters}</h2>
        
        <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{text.dateRange}</label>
            <div className="flex items-center gap-2 mb-2">
                 <button type="button" onClick={setToday} className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-200 dark:text-gray-200 dark:bg-gray-600 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">{text.today}</button>
                 <button type="button" onClick={setThisWeek} className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-200 dark:text-gray-200 dark:bg-gray-600 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">{text.thisWeek}</button>
            </div>
            <div className="space-y-3">
                 <div>
                    <label htmlFor="startDate" className="block text-xs font-medium text-gray-500 dark:text-gray-400">{text.startDate}</label>
                    <input
                        type="date"
                        id="startDate"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        required
                    />
                 </div>
                 <div>
                    <label htmlFor="endDate" className="block text-xs font-medium text-gray-500 dark:text-gray-400">{text.endDate}</label>
                    <input
                        type="date"
                        id="endDate"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        required
                    />
                 </div>
            </div>
        </div>

        <div className="mb-6">
          <h3 className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{text.countries}</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto p-2 border border-gray-300 dark:border-gray-600 rounded-md">
            {COUNTRIES.map(country => (
              <label key={country.value} className="flex items-center space-x-2 rtl:space-x-reverse cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedCountries.includes(country.value)}
                  onChange={() => handleCountryChange(country.value)}
                  className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-gray-700 dark:text-gray-300">{country[language]}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label htmlFor="keyThemes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{text.keyThemes}</label>
          <input
            type="text"
            id="keyThemes"
            value={keyThemes}
            onChange={(e) => setKeyThemes(e.target.value)}
            placeholder={text.keyThemesPlaceholder}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-colors duration-300"
        >
          {isLoading ? `${text.loadingTitle}...` : text.generateReport}
        </button>
      </form>
    </aside>
  );
};

export default FilterPanel;