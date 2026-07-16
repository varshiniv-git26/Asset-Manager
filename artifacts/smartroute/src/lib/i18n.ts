import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "app.name": "SmartRoute AI",
      "nav.map": "Map",
      "nav.navigate": "Navigate",
      "nav.poi": "Explore POI",
      "nav.weather": "Weather",
      "nav.ai": "AI Assistant",
      "nav.planner": "Trip Planner",
      "nav.routes": "Saved Routes",
      "nav.trips": "Trip History",
      "nav.analytics": "Analytics",
      "nav.fuel": "Fuel Calculator",
      "nav.safety": "Safety Mode",
      "nav.profile": "Profile",
      "nav.settings": "Settings",
      "nav.admin": "Admin",
      "nav.emergency": "SOS Emergency",
      "action.search": "Search destination...",
      "action.login": "Login",
      "action.logout": "Logout",
    }
  },
  ta: {
    translation: {
      "app.name": "ஸ்மார்ட்ரூட் AI",
      "nav.map": "வரைபடம்",
      "nav.navigate": "வழிசெலுத்து",
      "nav.poi": "இடங்களை ஆராய்க",
      "nav.weather": "வானிலை",
      "nav.ai": "AI உதவியாளர்",
      "nav.planner": "பயணத் திட்டம்",
      "nav.routes": "சேமிக்கப்பட்ட வழிகள்",
      "nav.trips": "பயண வரலாறு",
      "nav.analytics": "பகுப்பாய்வு",
      "nav.fuel": "எரிபொருள் கணக்கீடு",
      "nav.safety": "பாதுகாப்பு முறை",
      "nav.profile": "சுயவிவரம்",
      "nav.settings": "அமைப்புகள்",
      "nav.admin": "நிர்வாகி",
      "nav.emergency": "அவசரம் (SOS)",
      "action.search": "இலக்கைத் தேடு...",
      "action.login": "உள்நுழை",
      "action.logout": "வெளியேறு",
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
