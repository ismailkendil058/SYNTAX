import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: [0.4, 0, 0.2, 1] }
};

export default function Portfolio() {
  const { language, t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name_en');
      
      if (error) throw error;
      return data;
    }
  });

  const { data: projects } = useQuery({
    queryKey: ['projects', activeCategory],
    queryFn: async () => {
      let query = supabase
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
        .order('created_at', { ascending: false });

      if (activeCategory) {
        query = query.eq('category_id', activeCategory);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    }
  });

  return (
    <Layout>
      {/* Hero */}
      <section className="py-section px-6">
        <div className="container-wide">
          <motion.div
            initial="initial"
            animate="animate"
            variants={{
              animate: { transition: { staggerChildren: 0.1 } }
            }}
          >
            <motion.p variants={fadeInUp} className="label-text mb-4">
              {t('portfolio.label')}
            </motion.p>
            <motion.h1 variants={fadeInUp} className="hero-title max-w-3xl">
              {t('portfolio.title')}
            </motion.h1>
          </motion.div>
        </div>
      </section>

      {/* Filter */}
      <section className="px-6 pb-12">
        <div className="container-wide">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap gap-4"
          >
            <button
              onClick={() => setActiveCategory(null)}
              className={`px-4 py-2 text-xs uppercase tracking-widest transition-colors ${
                activeCategory === null
                  ? 'bg-foreground text-background'
                  : 'bg-secondary text-foreground hover:bg-foreground hover:text-background'
              }`}
            >
              {t('portfolio.all')}
            </button>
            {categories?.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`px-4 py-2 text-xs uppercase tracking-widest transition-colors ${
                  activeCategory === category.id
                    ? 'bg-foreground text-background'
                    : 'bg-secondary text-foreground hover:bg-foreground hover:text-background'
                }`}
              >
                {language === 'fr' ? category.name_fr : category.name_en}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="px-6 pb-section">
        <div className="container-wide">
          {projects && projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.05 }}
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
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-6xl font-display font-bold text-muted-foreground/20">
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
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <p className="text-muted-foreground text-lg">
                {language === 'fr' 
                  ? 'Aucun projet pour le moment. Revenez bientôt !'
                  : 'No projects yet. Check back soon!'
                }
              </p>
            </motion.div>
          )}
        </div>
      </section>
    </Layout>
  );
}
