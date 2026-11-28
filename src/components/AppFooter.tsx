import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';

export type PublicPage = 'home' | 'mission' | 'pathways' | 'bpo-partners' | 'cbo-access';

interface AppFooterProps {
  compact?: boolean;
  onNavigate?: (page: PublicPage) => void;
  activePage?: PublicPage;
}

export function AppFooter({ compact = false, onNavigate, activePage }: AppFooterProps) {
  const { t } = useLanguage();

  const footerLinks: Array<{ id: PublicPage; label: string }> = [
    { id: 'home', label: t('nav.overview') },
    { id: 'mission', label: t('nav.mission') },
    { id: 'pathways', label: t('nav.pathways') },
    { id: 'bpo-partners', label: t('nav.bpoPartners') },
    { id: 'cbo-access', label: t('nav.cboAccess') },
  ];

  return (
    <footer className="bg-gradient-to-r from-[#1B3B82] via-[#115E67] to-[#047857] border-t-2 border-emerald-400 text-white">
      <div
        className={`mx-auto px-4 sm:px-6 ${
          compact ? 'max-w-7xl py-4 lg:px-8' : 'max-w-7xl py-5 sm:py-6'
        } flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <BrandLogo size="sm" onDarkBg />
          <span className="font-medium text-emerald-50 tracking-wide">
            {t('footer.tagline')}
          </span>
        </div>

        {onNavigate && (
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {footerLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className={`transition-colors whitespace-nowrap py-1 ${
                  activePage === link.id
                    ? 'text-white font-semibold underline underline-offset-4'
                    : 'text-emerald-100 hover:text-white hover:underline underline-offset-4'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>
        )}

        <span className="text-emerald-100 leading-relaxed">{t('footer.region')}</span>
      </div>
    </footer>
  );
}
