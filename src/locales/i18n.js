// Translation system
let currentLanguage = 'en';
let translationData = {};

export const initTranslations = (translations) => {
  translationData = translations;
};

export const setLanguage = (lang) => {
  currentLanguage = lang;
};

export const t = (key) => {
  return translationData[currentLanguage]?.[key] || key;
};

export const getLanguage = () => currentLanguage;
