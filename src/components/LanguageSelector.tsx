import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '../lib/i18n';

interface LanguageSelectorProps {
  compact?: boolean;
}

export function LanguageSelector({ compact = false }: LanguageSelectorProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="relative inline-flex items-center shrink-0">
      <Globe
        className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 pointer-events-none absolute start-2 sm:start-2.5 top-1/2 -translate-y-1/2"
        aria-hidden="true"
      />
      <select
        aria-label={t('nav.languageLabel')}
        value={language}
        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
        className={`ps-7 sm:ps-8 pe-5 sm:pe-6 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-teal-700 cursor-pointer transition-colors hover:border-slate-300 ${
          compact
            ? 'max-w-[104px] sm:max-w-none truncate py-1.5 min-h-[40px] sm:min-h-[38px] text-xs'
            : 'w-full sm:w-auto py-2 min-h-[44px] md:min-h-[38px] text-xs sm:text-sm'
        }`}
      >
        {SUPPORTED_LANGUAGES.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
