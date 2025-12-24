import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Send, Check } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: [0.4, 0, 0.2, 1] }
};

const bookingSchema = z.object({
  name: z.string().min(2, 'Name is required').max(100),
  email: z.string().email('Invalid email address').max(255),
  service: z.string().min(1, 'Please select a service'),
  date: z.string().min(1, 'Please select a date'),
  time: z.string().min(1, 'Please select a time'),
  message: z.string().max(1000).optional(),
});

export default function Booking() {
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service: '',
    date: '',
    time: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const services = [
    { value: 'web', label: language === 'fr' ? 'Développement Web' : 'Web Development' },
    { value: 'systems', label: language === 'fr' ? 'Développement Systèmes' : 'Systems Development' },
    { value: 'software', label: language === 'fr' ? 'Logiciels Sur Mesure' : 'Custom Software' },
    { value: 'consulting', label: language === 'fr' ? 'Conseil Technique' : 'Technical Consulting' },
  ];

  const timeSlots = [
    '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validate form
    const result = bookingSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const appointmentDate = new Date(`${formData.date}T${formData.time}:00`);
      
      const { error } = await supabase.from('appointments').insert({
        client_name: formData.name,
        client_email: formData.email,
        service_type: formData.service,
        message: formData.message || null,
        appointment_date: appointmentDate.toISOString(),
      });

      if (error) throw error;

      setIsSuccess(true);
      toast({
        title: language === 'fr' ? 'Demande envoyée !' : 'Request sent!',
        description: t('booking.success'),
      });
    } catch (error) {
      toast({
        title: language === 'fr' ? 'Erreur' : 'Error',
        description: language === 'fr' 
          ? 'Une erreur est survenue. Veuillez réessayer.'
          : 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  if (isSuccess) {
    return (
      <Layout>
        <section className="min-h-[80vh] flex items-center justify-center px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-md"
          >
            <div className="w-20 h-20 bg-foreground text-background rounded-full flex items-center justify-center mx-auto mb-8">
              <Check className="w-10 h-10" />
            </div>
            <h1 className="section-title mb-4">
              {language === 'fr' ? 'Merci !' : 'Thank You!'}
            </h1>
            <p className="text-muted-foreground">
              {t('booking.success')}
            </p>
          </motion.div>
        </section>
      </Layout>
    );
  }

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
            className="max-w-2xl"
          >
            <motion.p variants={fadeInUp} className="label-text mb-4">
              {t('booking.label')}
            </motion.p>
            <motion.h1 variants={fadeInUp} className="hero-title mb-6">
              {t('booking.title')}
            </motion.h1>
            <motion.p variants={fadeInUp} className="subtitle">
              {t('booking.description')}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Form */}
      <section className="pb-section px-6">
        <div className="container-wide max-w-2xl">
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onSubmit={handleSubmit}
            className="space-y-8"
          >
            {/* Name */}
            <div className="space-y-2">
              <label className="label-text">{t('booking.name')}</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-14 bg-transparent border-border focus:border-foreground transition-colors"
                placeholder={language === 'fr' ? 'Votre nom' : 'Your name'}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="label-text">{t('booking.email')}</label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="h-14 bg-transparent border-border focus:border-foreground transition-colors"
                placeholder={language === 'fr' ? 'votre@email.com' : 'your@email.com'}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>

            {/* Service */}
            <div className="space-y-2">
              <label className="label-text">{t('booking.service')}</label>
              <Select
                value={formData.service}
                onValueChange={(value) => setFormData({ ...formData, service: value })}
              >
                <SelectTrigger className="h-14 bg-transparent border-border">
                  <SelectValue placeholder={t('booking.select.service')} />
                </SelectTrigger>
                <SelectContent>
                  {services.map((service) => (
                    <SelectItem key={service.value} value={service.value}>
                      {service.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.service && <p className="text-xs text-destructive">{errors.service}</p>}
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="label-text flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Date
                </label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  min={today}
                  className="h-14 bg-transparent border-border focus:border-foreground transition-colors"
                />
                {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
              </div>
              <div className="space-y-2">
                <label className="label-text flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Time
                </label>
                <Select
                  value={formData.time}
                  onValueChange={(value) => setFormData({ ...formData, time: value })}
                >
                  <SelectTrigger className="h-14 bg-transparent border-border">
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.time && <p className="text-xs text-destructive">{errors.time}</p>}
              </div>
            </div>

            {/* Message */}
            <div className="space-y-2">
              <label className="label-text">{t('booking.message')}</label>
              <Textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="min-h-[150px] bg-transparent border-border focus:border-foreground transition-colors resize-none"
                placeholder={language === 'fr' 
                  ? 'Décrivez brièvement votre projet...'
                  : 'Briefly describe your project...'
                }
              />
            </div>

            {/* Submit */}
            <Button 
              type="submit" 
              variant="hero" 
              size="lg"
              disabled={isSubmitting}
              className="w-full md:w-auto"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {t('booking.submit')}
                  <Send className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </motion.form>
        </div>
      </section>
    </Layout>
  );
}
