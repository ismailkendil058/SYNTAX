import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Plus, Pencil, Trash2 } from 'lucide-react';

interface CategoryFormData {
  name_en: string;
  name_fr: string;
  slug: string;
}

const initialFormData: CategoryFormData = {
  name_en: '',
  name_fr: '',
  slug: '',
};

export default function AdminCategories() {
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>(initialFormData);

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name_en');
      if (error) throw error;
      return data;
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: CategoryFormData) => {
      const { error } = await supabase.from('categories').insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast({ title: 'Category created successfully' });
      resetForm();
    },
    onError: () => {
      toast({ title: 'Error creating category', variant: 'destructive' });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CategoryFormData }) => {
      const { error } = await supabase
        .from('categories')
        .update(data)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast({ title: 'Category updated successfully' });
      resetForm();
    },
    onError: () => {
      toast({ title: 'Error updating category', variant: 'destructive' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast({ title: 'Category deleted successfully' });
    },
    onError: () => {
      toast({ title: 'Error deleting category', variant: 'destructive' });
    }
  });

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingCategory(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (category: any) => {
    setEditingCategory(category.id);
    setFormData({
      name_en: category.name_en,
      name_fr: category.name_fr,
      slug: category.slug,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="section-title">{t('admin.categories')}</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="hero" onClick={() => { resetForm(); setIsDialogOpen(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              {t('admin.add')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-display">
                {editingCategory ? t('admin.edit') : t('admin.add')} Category
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="label-text">Name (EN)</label>
                <Input
                  value={formData.name_en}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      name_en: e.target.value,
                      slug: !editingCategory ? generateSlug(e.target.value) : formData.slug,
                    });
                  }}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="label-text">Name (FR)</label>
                <Input
                  value={formData.name_fr}
                  onChange={(e) => setFormData({ ...formData, name_fr: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="label-text">Slug</label>
                <Input
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  required
                  placeholder="category-slug"
                />
              </div>

              <div className="flex gap-4">
                <Button type="submit" variant="hero" disabled={createMutation.isPending || updateMutation.isPending}>
                  {t('admin.save')}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  {t('admin.cancel')}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Categories List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border border-foreground border-t-transparent rounded-full animate-spin" />
        </div>
      ) : categories && categories.length > 0 ? (
        <div className="space-y-4">
          {categories.map((category) => (
            <div 
              key={category.id} 
              className="flex items-center justify-between p-6 border border-border"
            >
              <div>
                <h3 className="font-display font-semibold">
                  {language === 'fr' ? category.name_fr : category.name_en}
                </h3>
                <p className="text-xs text-muted-foreground uppercase tracking-widest">
                  /{category.slug}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleEdit(category)}>
                  <Pencil className="w-3 h-3 mr-1" />
                  {t('admin.edit')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (confirm(t('admin.confirm.delete'))) {
                      deleteMutation.mutate(category.id);
                    }
                  }}
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  {t('admin.delete')}
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-center py-12">
          {language === 'fr' ? 'Aucune catégorie' : 'No categories yet'}
        </p>
      )}
    </AdminLayout>
  );
}
