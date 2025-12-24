import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Calendar, Clock, Mail, User, MessageSquare, Trash2 } from 'lucide-react';

export default function AdminAppointments() {
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['admin-appointments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .order('appointment_date', { ascending: true });
      if (error) throw error;
      return data;
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-appointments'] });
      toast({ title: 'Status updated' });
    },
    onError: () => {
      toast({ title: 'Error updating status', variant: 'destructive' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('appointments').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-appointments'] });
      toast({ title: 'Appointment deleted' });
    },
    onError: () => {
      toast({ title: 'Error deleting appointment', variant: 'destructive' });
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-foreground text-background';
      case 'cancelled':
        return 'bg-muted text-muted-foreground';
      default:
        return 'bg-secondary text-foreground';
    }
  };

  const serviceLabels: Record<string, { en: string; fr: string }> = {
    web: { en: 'Web Development', fr: 'Développement Web' },
    systems: { en: 'Systems Development', fr: 'Développement Systèmes' },
    software: { en: 'Custom Software', fr: 'Logiciels Sur Mesure' },
    consulting: { en: 'Technical Consulting', fr: 'Conseil Technique' },
  };

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="section-title">{t('admin.appointments')}</h1>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border border-foreground border-t-transparent rounded-full animate-spin" />
        </div>
      ) : appointments && appointments.length > 0 ? (
        <div className="space-y-6">
          {appointments.map((appointment) => (
            <div key={appointment.id} className="border border-border p-6">
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 text-xs uppercase tracking-widest ${getStatusColor(appointment.status || 'pending')}`}>
                    {appointment.status}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {serviceLabels[appointment.service_type]?.[language] || appointment.service_type}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={appointment.status || 'pending'}
                    onValueChange={(value) => updateStatusMutation.mutate({ id: appointment.id, status: value })}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      if (confirm(t('admin.confirm.delete'))) {
                        deleteMutation.mutate(appointment.id);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="flex items-start gap-3">
                  <User className="w-4 h-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Client</p>
                    <p className="font-medium">{appointment.client_name}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Email</p>
                    <a href={`mailto:${appointment.client_email}`} className="font-medium hover:underline">
                      {appointment.client_email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Date</p>
                    <p className="font-medium">
                      {new Date(appointment.appointment_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Time</p>
                    <p className="font-medium">
                      {new Date(appointment.appointment_date).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Message */}
              {appointment.message && (
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="flex items-start gap-3">
                    <MessageSquare className="w-4 h-4 text-muted-foreground mt-1" />
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Message</p>
                      <p className="text-sm text-muted-foreground whitespace-pre-line">{appointment.message}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-center py-12">
          {language === 'fr' ? 'Aucun rendez-vous' : 'No appointments yet'}
        </p>
      )}
    </AdminLayout>
  );
}
