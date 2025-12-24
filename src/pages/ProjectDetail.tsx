import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { language, t } = useLanguage();

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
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
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!id
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border border-foreground border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout>
        <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
          <h1 className="font-display text-2xl font-semibold mb-4">Project Not Found</h1>
          <Link to="/portfolio">
            <Button variant="minimal">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t('portfolio.back')}
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const title = language === 'fr' ? project.title_fr : project.title_en;
  const description = language === 'fr' ? project.description_fr : project.description_en;
  const categoryName = project.categories 
    ? (language === 'fr' ? project.categories.name_fr : project.categories.name_en)
    : null;

  return (
    <Layout>
      {/* Back Link */}
      <div className="container-wide px-6 pt-8">
        <Link 
          to="/portfolio" 
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('portfolio.back')}
        </Link>
      </div>

      {/* Hero Image */}
      <motion.section 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="container-wide px-6 py-12"
      >
        <div className="aspect-[16/9] bg-secondary overflow-hidden">
          {project.image_url ? (
            <img 
              src={project.image_url} 
              alt={title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-9xl font-display font-bold text-muted-foreground/20">
                {title.charAt(0)}
              </span>
            </div>
          )}
        </div>
      </motion.section>

      {/* Project Info */}
      <section className="container-wide px-6 pb-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Content */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-8"
          >
            <h1 className="section-title mb-6">{title}</h1>
            <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
              {description}
            </p>
          </motion.div>

          {/* Sidebar */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-4 space-y-8"
          >
            {/* Category */}
            {categoryName && (
              <div>
                <h4 className="label-text mb-3">Category</h4>
                <p className="font-display font-semibold">{categoryName}</p>
              </div>
            )}

            {/* Technologies */}
            {project.technologies && project.technologies.length > 0 && (
              <div>
                <h4 className="label-text mb-3">{t('portfolio.technologies')}</h4>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech, i) => (
                    <span 
                      key={i}
                      className="px-3 py-1 bg-secondary text-xs uppercase tracking-widest"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Website Link */}
            {project.website_url && (
              <div>
                <a 
                  href={project.website_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <Button variant="minimal" className="w-full justify-center">
                    {t('portfolio.visit')}
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              </div>
            )}
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
