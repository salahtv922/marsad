import React from 'react';
// FIX: Import `Language` as a value to access its members, not just a type.
import { Language } from '../types';
import { UI_TEXT } from '../constants';
import LanguageIcon from './icons/LanguageIcon';

interface HeaderProps {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const Header: React.FC<HeaderProps> = ({ language, setLanguage }) => {
  const text = UI_TEXT[language];

  const toggleLanguage = () => {
    // FIX: Use Language enum members to ensure the new value is of type `Language`, not a string literal.
    const newLang = language === Language.EN ? Language.AR : Language.EN;
    setLanguage(newLang);
    document.documentElement.lang = newLang;
    document.documentElement.dir = newLang === Language.AR ? 'rtl' : 'ltr';
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-md p-4 flex justify-between items-center">
      <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-white">
        {text.title}
      </h1>
      <button
        onClick={toggleLanguage}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 dark:text-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        <LanguageIcon className="w-5 h-5" />
        <span>{text.language}</span>
      </button>
    </header>
  );
};

export default Header;