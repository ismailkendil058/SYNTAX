import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: [0.4, 0, 0.2, 1] }
};

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function Index() {
  const { language, t } = useLanguage();

  const { data: featuredProjects } = useQuery({
    queryKey: ['featured-projects'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          categories (
            id,
            name_en,
            name_fr,
            slug
          )
        `)
        .eq('featured', true)
        .limit(3);
      
      if (error) throw error;
      return data;
    }
  });

  const services = [
    {
      title: t('services.web.title'),
      description: t('services.web.description'),
    },
    {
      title: t('services.systems.title'),
      description: t('services.systems.description'),
    },
    {
      title: t('services.software.title'),
      description: t('services.software.description'),
    },
  ];

  return (
    <Layout>
      {/* SEO Meta */}
      <title>STUDIO | Premium Development Agency</title>
      <meta name="description" content="A premium development studio specializing in systems architecture and web applications. We transform complex challenges into elegant solutions." />

      {/* Hero Section */}
      <section className="min-h-[90vh] flex flex-col justify-center relative px-6">
        <div className="container-wide">
          <motion.div
            initial="initial"
            animate="animate"
            variants={stagger}
            className="max-w-4xl"
          >
            <motion.p 
              variants={fadeInUp}
              className="label-text mb-8"
            >
              {t('hero.label')}
            </motion.p>
            
            <motion.h1 
              variants={fadeInUp}
              className="hero-title mb-8"
            >
              {t('hero.title.line1')}<br />
              <span className="text-muted-foreground">{t('hero.title.line2')}</span><br />
              {t('hero.title.line3')}
            </motion.h1>
            
            <motion.p 
              variants={fadeInUp}
              className="subtitle max-w-xl mb-12"
            >
              {t('hero.description')}
            </motion.p>
            
            <motion.div variants={fadeInUp}>
              <Link to="/booking">
                <Button variant="hero" size="lg">
                  {t('hero.cta')}
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-12 left-6"
        >
          <div className="flex items-center gap-3 text-muted-foreground">
            <ArrowDown className="w-4 h-4 animate-bounce" />
            <span className="text-xs uppercase tracking-widest">{t('hero.scroll')}</span>
          </div>
        </motion.div>
      </section>

      {/* Horizontal Line */}
      <div className="container-wide">
        <motion.div 
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
          className="h-px bg-border origin-left"
        />
      </div>

      {/* Services Preview */}
      <section className="py-section px-6">
        <div className="container-wide">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-16"
          >
            <p className="label-text mb-4">{t('services.label')}</p>
            <h2 className="section-title">{t('services.title')}</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {services.map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group"
              >
                <div className="mb-4 text-4xl font-display font-bold text-muted-foreground/20">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <h3 className="font-display text-xl font-semibold mb-4">
                  {service.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {service.description}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-16"
          >
            <Link to="/services" className="link-hover text-sm uppercase tracking-widest">
              {t('nav.services')} →
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Horizontal Line */}
      <div className="container-wide">
        <motion.div 
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
          className="h-px bg-border origin-left"
        />
      </div>

      {/* Featured Projects */}
      <section className="py-section px-6">
        <div className="container-wide">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-16"
          >
            <p className="label-text mb-4">{t('portfolio.label')}</p>
            <h2 className="section-title">{t('portfolio.title')}</h2>
          </motion.div>

          {featuredProjects && featuredProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Link to={`/portfolio/${project.id}`} className="group block">
                    <div className="aspect-[4/3] bg-secondary mb-4 overflow-hidden image-reveal">
                      {project.image_url ? (
                        <img 
                          src={project.image_url} 
                          alt={language === 'fr' ? project.title_fr : project.title_en}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <span className="text-4xl font-display font-bold">
                            {(language === 'fr' ? project.title_fr : project.title_en).charAt(0)}
                          </span>
                        </div>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-semibold mb-1 group-hover:text-muted-foreground transition-colors">
                      {language === 'fr' ? project.title_fr : project.title_en}
                    </h3>
                    {project.categories && (
                      <p className="text-xs text-muted-foreground uppercase tracking-widest">
                        {language === 'fr' ? project.categories.name_fr : project.categories.name_en}
                      </p>
                    )}
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="group">
                  <div className="aspect-[4/3] bg-secondary mb-4 flex items-center justify-center">
                    <span className="text-4xl font-display font-bold text-muted-foreground/30">
                      {String(i).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold mb-1 text-muted-foreground">
                    Project {i}
                  </h3>
                  <p className="text-xs text-muted-foreground/50 uppercase tracking-widest">
                    Coming Soon
                  </p>
                </div>
              ))}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-16"
          >
            <Link to="/portfolio" className="link-hover text-sm uppercase tracking-widest">
              {t('nav.portfolio')} →
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-section px-6 bg-secondary">
        <div className="container-wide text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="section-title mb-6">
              {language === 'fr' ? 'Prêt à Commencer ?' : 'Ready to Start?'}
            </h2>
            <p className="subtitle max-w-xl mx-auto mb-10">
              {language === 'fr' 
                ? 'Discutons de votre prochain projet et transformons votre vision en réalité.'
                : "Let's discuss your next project and transform your vision into reality."
              }
            </p>
            <Link to="/booking">
              <Button variant="hero" size="lg">
                {t('hero.cta')}
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
