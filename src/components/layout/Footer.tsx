import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border py-16">
      <div className="container-wide">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand */}
          <div>
            <Link to="/" className="font-display text-lg font-bold tracking-tight">
              SYNTAX
            </Link>
            <p className="mt-4 text-sm text-muted-foreground max-w-xs">
              {t('footer.tagline')}
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="label-text mb-4">Navigation</h4>
            <nav className="flex flex-col gap-2">
              <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {t('nav.home')}
              </Link>
              <Link to="/services" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {t('nav.services')}
              </Link>
              <Link to="/portfolio" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {t('nav.portfolio')}
              </Link>
              <Link to="/booking" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {t('nav.booking')}
              </Link>
            </nav>
          </div>

          {/* Contact */}
          <div>
            <h4 className="label-text mb-4">Contact</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <a href="mailto:ismailkendil058@gmail.com" className="hover:text-foreground transition-colors">
                ismailkendil058@gmail.com
              </a>
              <p>Algieres, Algeria</p>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-16 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            © {currentYear} SYNTAX. {t('footer.rights')}
          </p>
          <Link
            to="/admin"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {t('nav.admin')}
          </Link>
        </div>
      </div>
    </footer>
  );
}
