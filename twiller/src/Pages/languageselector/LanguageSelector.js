import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import "./LanguageSelector.css";

const LanguageSelector = ({ onOtpVerify }) => {
  const { i18n } = useTranslation();
  const [selectedLang, setSelectedLang] = useState(i18n.language || "en");

  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    setSelectedLang(lang);

    // Optional: trigger OTP flow
    if (lang === "fr") {
      onOtpVerify("email", lang);
    } else if (["hi", "es", "pt", "zh"].includes(lang)) {
      onOtpVerify("phone", lang);
    } else {
      i18n.changeLanguage(lang);
    }
  };

  return (
    <div className="language-selector">
      <select value={selectedLang} onChange={handleLanguageChange}>
        <option value="en">🇺🇸 English</option>
        <option value="fr">🇫🇷 Français</option>
        <option value="es">🇪🇸 Español</option>
        <option value="hi">🇮🇳 हिन्दी</option>
        <option value="pt">🇵🇹 Português</option>
        <option value="zh">🇨🇳 中文</option>
      </select>
    </div>
  );
};

export default LanguageSelector;
