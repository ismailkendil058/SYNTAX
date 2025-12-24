import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { useLanguage } from '@/contexts/LanguageContext';

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: [0.4, 0, 0.2, 1] }
};

export default function Services() {
  const { t } = useLanguage();

  const services = [
    {
      number: '01',
      title: t('services.web.title'),
      description: t('services.web.description'),
      benefits: t('services.web.benefits'),
    },
    {
      number: '02',
      title: t('services.systems.title'),
      description: t('services.systems.description'),
      benefits: t('services.systems.benefits'),
    },
    {
      number: '03',
      title: t('services.software.title'),
      description: t('services.software.description'),
      benefits: t('services.software.benefits'),
    },
    {
      number: '04',
      title: t('services.consulting.title'),
      description: t('services.consulting.description'),
      benefits: t('services.consulting.benefits'),
    },
  ];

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
              {t('services.label')}
            </motion.p>
            <motion.h1 variants={fadeInUp} className="hero-title max-w-3xl">
              {t('services.title')}
            </motion.h1>
          </motion.div>
        </div>
      </section>

      {/* Services List */}
      <section className="pb-section">
        {services.map((service, index) => (
          <motion.div
            key={service.number}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            className="border-t border-border"
          >
            <div className="container-wide py-16 px-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Number */}
                <div className="md:col-span-1">
                  <span className="text-5xl font-display font-bold text-muted-foreground/20">
                    {service.number}
                  </span>
                </div>
                
                {/* Title */}
                <div className="md:col-span-4">
                  <h2 className="font-display text-2xl md:text-3xl font-semibold">
                    {service.title}
                  </h2>
                </div>
                
                {/* Description & Benefits */}
                <div className="md:col-span-7">
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    {service.description}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {service.benefits.split(' • ').map((benefit, i) => (
                      <span 
                        key={i}
                        className="px-3 py-1 bg-secondary text-xs uppercase tracking-widest"
                      >
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Process Section */}
      <section className="py-section px-6 bg-secondary">
        <div className="container-wide">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <p className="label-text mb-4">Our Process</p>
            <h2 className="section-title">How We Work</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Discovery', desc: 'Understanding your goals and requirements' },
              { step: '02', title: 'Strategy', desc: 'Planning the optimal technical approach' },
              { step: '03', title: 'Development', desc: 'Building with precision and care' },
              { step: '04', title: 'Delivery', desc: 'Launch and continued support' },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl font-display font-bold text-muted-foreground/30 mb-4">
                  {item.step}
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
