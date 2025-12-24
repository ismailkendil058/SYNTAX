import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'fr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.services': 'Services',
    'nav.portfolio': 'Portfolio',
    'nav.booking': 'Book a Call',
    'nav.admin': 'Admin',
    
    // Hero
    'hero.label': 'Digital Craftsmanship',
    'hero.title.line1': 'We Build',
    'hero.title.line2': 'Digital',
    'hero.title.line3': 'Excellence',
    'hero.description': 'A premium development studio specializing in systems architecture and web applications. We transform complex challenges into elegant solutions.',
    'hero.cta': 'Start a Project',
    'hero.scroll': 'Scroll to explore',
    
    // Services
    'services.label': 'What We Do',
    'services.title': 'Our Expertise',
    'services.web.title': 'Web Development',
    'services.web.description': 'High-performance web applications built with modern technologies. From responsive websites to complex platforms.',
    'services.web.benefits': 'Custom Design • Responsive • SEO Optimized • Fast Loading',
    'services.systems.title': 'Systems Development',
    'services.systems.description': 'Robust backend systems and APIs that scale. We architect solutions that grow with your business.',
    'services.systems.benefits': 'Scalable Architecture • High Availability • Secure • Documented',
    'services.software.title': 'Custom Software',
    'services.software.description': 'Tailored software solutions designed specifically for your unique business requirements and workflows.',
    'services.software.benefits': 'Bespoke Solutions • Integration Ready • Maintainable • Future-Proof',
    'services.consulting.title': 'Technical Consulting',
    'services.consulting.description': 'Strategic guidance on technology decisions, architecture reviews, and digital transformation.',
    'services.consulting.benefits': 'Expert Advice • Clear Roadmaps • Risk Assessment • Best Practices',
    
    // Portfolio
    'portfolio.label': 'Selected Work',
    'portfolio.title': 'Our Projects',
    'portfolio.all': 'All',
    'portfolio.visit': 'Visit Website',
    'portfolio.technologies': 'Technologies',
    'portfolio.back': 'Back to Portfolio',
    
    // Booking
    'booking.label': 'Get in Touch',
    'booking.title': 'Book a Consultation',
    'booking.description': 'Schedule a call to discuss your project. We\'ll explore your requirements and propose the best approach.',
    'booking.name': 'Full Name',
    'booking.email': 'Email Address',
    'booking.service': 'Service Type',
    'booking.date': 'Preferred Date & Time',
    'booking.message': 'Project Description',
    'booking.submit': 'Request Appointment',
    'booking.success': 'Thank you! We\'ll confirm your appointment shortly.',
    'booking.select.service': 'Select a service',
    
    // Footer
    'footer.tagline': 'Building digital excellence, one project at a time.',
    'footer.rights': 'All rights reserved.',
    
    // Admin
    'admin.login': 'Admin Login',
    'admin.email': 'Email',
    'admin.password': 'Password',
    'admin.signin': 'Sign In',
    'admin.signout': 'Sign Out',
    'admin.dashboard': 'Dashboard',
    'admin.projects': 'Projects',
    'admin.categories': 'Categories',
    'admin.appointments': 'Appointments',
    'admin.add': 'Add New',
    'admin.edit': 'Edit',
    'admin.delete': 'Delete',
    'admin.save': 'Save',
    'admin.cancel': 'Cancel',
    'admin.confirm.delete': 'Are you sure you want to delete this?',
    'admin.upload.image': 'Upload Image',
    'admin.featured': 'Featured',
  },
  fr: {
    // Navigation
    'nav.home': 'Accueil',
    'nav.services': 'Services',
    'nav.portfolio': 'Portfolio',
    'nav.booking': 'Réserver',
    'nav.admin': 'Admin',
    
    // Hero
    'hero.label': 'Artisanat Numérique',
    'hero.title.line1': 'Nous Créons',
    'hero.title.line2': "l'Excellence",
    'hero.title.line3': 'Digitale',
    'hero.description': 'Un studio de développement premium spécialisé dans l\'architecture système et les applications web. Nous transformons les défis complexes en solutions élégantes.',
    'hero.cta': 'Démarrer un Projet',
    'hero.scroll': 'Défiler pour explorer',
    
    // Services
    'services.label': 'Nos Métiers',
    'services.title': 'Notre Expertise',
    'services.web.title': 'Développement Web',
    'services.web.description': 'Applications web haute performance construites avec des technologies modernes. Des sites responsives aux plateformes complexes.',
    'services.web.benefits': 'Design Sur Mesure • Responsive • SEO • Performance',
    'services.systems.title': 'Développement Systèmes',
    'services.systems.description': 'Systèmes backend robustes et APIs évolutives. Nous concevons des solutions qui grandissent avec votre entreprise.',
    'services.systems.benefits': 'Architecture Scalable • Haute Disponibilité • Sécurisé • Documenté',
    'services.software.title': 'Logiciels Sur Mesure',
    'services.software.description': 'Solutions logicielles conçues spécifiquement pour vos besoins métiers uniques et vos workflows.',
    'services.software.benefits': 'Solutions Personnalisées • Intégration • Maintenable • Évolutif',
    'services.consulting.title': 'Conseil Technique',
    'services.consulting.description': 'Accompagnement stratégique sur les décisions technologiques, audits d\'architecture et transformation digitale.',
    'services.consulting.benefits': 'Expertise • Feuilles de Route • Évaluation des Risques • Bonnes Pratiques',
    
    // Portfolio
    'portfolio.label': 'Réalisations',
    'portfolio.title': 'Nos Projets',
    'portfolio.all': 'Tous',
    'portfolio.visit': 'Visiter le Site',
    'portfolio.technologies': 'Technologies',
    'portfolio.back': 'Retour au Portfolio',
    
    // Booking
    'booking.label': 'Contact',
    'booking.title': 'Réserver une Consultation',
    'booking.description': 'Planifiez un appel pour discuter de votre projet. Nous explorerons vos besoins et proposerons la meilleure approche.',
    'booking.name': 'Nom Complet',
    'booking.email': 'Adresse Email',
    'booking.service': 'Type de Service',
    'booking.date': 'Date et Heure Souhaitées',
    'booking.message': 'Description du Projet',
    'booking.submit': 'Demander un Rendez-vous',
    'booking.success': 'Merci ! Nous confirmerons votre rendez-vous sous peu.',
    'booking.select.service': 'Sélectionner un service',
    
    // Footer
    'footer.tagline': "Construire l'excellence digitale, projet après projet.",
    'footer.rights': 'Tous droits réservés.',
    
    // Admin
    'admin.login': 'Connexion Admin',
    'admin.email': 'Email',
    'admin.password': 'Mot de passe',
    'admin.signin': 'Se Connecter',
    'admin.signout': 'Se Déconnecter',
    'admin.dashboard': 'Tableau de Bord',
    'admin.projects': 'Projets',
    'admin.categories': 'Catégories',
    'admin.appointments': 'Rendez-vous',
    'admin.add': 'Ajouter',
    'admin.edit': 'Modifier',
    'admin.delete': 'Supprimer',
    'admin.save': 'Enregistrer',
    'admin.cancel': 'Annuler',
    'admin.confirm.delete': 'Êtes-vous sûr de vouloir supprimer ceci ?',
    'admin.upload.image': 'Télécharger une Image',
    'admin.featured': 'À la Une',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
