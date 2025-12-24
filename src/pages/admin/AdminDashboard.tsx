import { AdminLayout } from '@/components/admin/AdminLayout';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { FolderOpen, Tag, Calendar, Clock } from 'lucide-react';

export default function AdminDashboard() {
  const { language } = useLanguage();

  const { data: projectCount } = useQuery({
    queryKey: ['projects-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('projects')
        .select('*', { count: 'exact', head: true });
      if (error) throw error;
      return count || 0;
    }
  });

  const { data: categoryCount } = useQuery({
    queryKey: ['categories-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('categories')
        .select('*', { count: 'exact', head: true });
      if (error) throw error;
      return count || 0;
    }
  });

  const { data: pendingAppointments } = useQuery({
    queryKey: ['pending-appointments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('status', 'pending')
        .order('appointment_date', { ascending: true })
        .limit(5);
      if (error) throw error;
      return data;
    }
  });

  const stats = [
    { label: 'Projects', value: projectCount ?? 0, icon: FolderOpen },
    { label: 'Categories', value: categoryCount ?? 0, icon: Tag },
    { label: 'Pending', value: pendingAppointments?.length ?? 0, icon: Calendar },
  ];

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="section-title">
          {language === 'fr' ? 'Tableau de Bord' : 'Dashboard'}
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {stats.map((stat) => (
          <div key={stat.label} className="p-6 border border-border">
            <div className="flex items-center justify-between mb-4">
              <stat.icon className="w-5 h-5 text-muted-foreground" />
              <span className="text-3xl font-display font-bold">{stat.value}</span>
            </div>
            <p className="text-sm text-muted-foreground uppercase tracking-widest">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Appointments */}
      <div>
        <h2 className="font-display text-xl font-semibold mb-6">
          {language === 'fr' ? 'Rendez-vous à venir' : 'Upcoming Appointments'}
        </h2>

        {pendingAppointments && pendingAppointments.length > 0 ? (
          <div className="space-y-4">
            {pendingAppointments.map((appointment) => (
              <div 
                key={appointment.id}
                className="p-6 border border-border flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div>
                  <h3 className="font-semibold">{appointment.client_name}</h3>
                  <p className="text-sm text-muted-foreground">{appointment.client_email}</p>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(appointment.appointment_date).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {new Date(appointment.appointment_date).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">
            {language === 'fr' 
              ? 'Aucun rendez-vous en attente'
              : 'No pending appointments'
            }
          </p>
        )}
      </div>
    </AdminLayout>
  );
}
