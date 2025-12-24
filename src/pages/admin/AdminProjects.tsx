import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Plus, Pencil, Trash2, Upload, X, Star } from 'lucide-react';

interface ProjectFormData {
  title_en: string;
  title_fr: string;
  description_en: string;
  description_fr: string;
  category_id: string;
  technologies: string;
  website_url: string;
  featured: boolean;
}

const initialFormData: ProjectFormData = {
  title_en: '',
  title_fr: '',
  description_en: '',
  description_fr: '',
  category_id: '',
  technologies: '',
  website_url: '',
  featured: false,
};

export default function AdminProjects() {
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<string | null>(null);
  const [formData, setFormData] = useState<ProjectFormData>(initialFormData);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase.from('categories').select('*');
      if (error) throw error;
      return data;
    }
  });

  const { data: projects, isLoading } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select(`*, categories (id, name_en, name_fr)`)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('project-images')
      .upload(fileName, file);
    
    if (uploadError) throw uploadError;
    
    const { data: { publicUrl } } = supabase.storage
      .from('project-images')
      .getPublicUrl(fileName);
    
    return publicUrl;
  };

  const createMutation = useMutation({
    mutationFn: async (data: ProjectFormData) => {
      let imageUrl = null;
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }
      
      const { error } = await supabase.from('projects').insert({
        title_en: data.title_en,
        title_fr: data.title_fr,
        description_en: data.description_en,
        description_fr: data.description_fr,
        category_id: data.category_id || null,
        technologies: data.technologies.split(',').map(t => t.trim()).filter(Boolean),
        website_url: data.website_url || null,
        image_url: imageUrl,
        featured: data.featured,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
      toast({ title: 'Project created successfully' });
      resetForm();
    },
    onError: () => {
      toast({ title: 'Error creating project', variant: 'destructive' });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ProjectFormData }) => {
      let imageUrl = undefined;
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }
      
      const updateData: any = {
        title_en: data.title_en,
        title_fr: data.title_fr,
        description_en: data.description_en,
        description_fr: data.description_fr,
        category_id: data.category_id || null,
        technologies: data.technologies.split(',').map(t => t.trim()).filter(Boolean),
        website_url: data.website_url || null,
        featured: data.featured,
      };
      
      if (imageUrl) {
        updateData.image_url = imageUrl;
      }
      
      const { error } = await supabase
        .from('projects')
        .update(updateData)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
      toast({ title: 'Project updated successfully' });
      resetForm();
    },
    onError: () => {
      toast({ title: 'Error updating project', variant: 'destructive' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
      toast({ title: 'Project deleted successfully' });
    },
    onError: () => {
      toast({ title: 'Error deleting project', variant: 'destructive' });
    }
  });

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingProject(null);
    setImageFile(null);
    setImagePreview(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (project: any) => {
    setEditingProject(project.id);
    setFormData({
      title_en: project.title_en,
      title_fr: project.title_fr,
      description_en: project.description_en,
      description_fr: project.description_fr,
      category_id: project.category_id || '',
      technologies: project.technologies?.join(', ') || '',
      website_url: project.website_url || '',
      featured: project.featured || false,
    });
    setImagePreview(project.image_url);
    setIsDialogOpen(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProject) {
      updateMutation.mutate({ id: editingProject, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="section-title">{t('admin.projects')}</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="hero" onClick={() => { resetForm(); setIsDialogOpen(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              {t('admin.add')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display">
                {editingProject ? t('admin.edit') : t('admin.add')} Project
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Image Upload */}
              <div className="space-y-2">
                <label className="label-text">{t('admin.upload.image')}</label>
                <div className="relative">
                  {imagePreview ? (
                    <div className="relative aspect-video bg-secondary">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => { setImageFile(null); setImagePreview(null); }}
                        className="absolute top-2 right-2 p-1 bg-background"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center aspect-video bg-secondary cursor-pointer hover:bg-secondary/80 transition-colors">
                      <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                      <span className="text-sm text-muted-foreground">Click to upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Titles */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="label-text">Title (EN)</label>
                  <Input
                    value={formData.title_en}
                    onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="label-text">Title (FR)</label>
                  <Input
                    value={formData.title_fr}
                    onChange={(e) => setFormData({ ...formData, title_fr: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Descriptions */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="label-text">Description (EN)</label>
                  <Textarea
                    value={formData.description_en}
                    onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                    required
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <label className="label-text">Description (FR)</label>
                  <Textarea
                    value={formData.description_fr}
                    onChange={(e) => setFormData({ ...formData, description_fr: e.target.value })}
                    required
                    rows={4}
                  />
                </div>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <label className="label-text">Category</label>
                <Select
                  value={formData.category_id}
                  onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {language === 'fr' ? cat.name_fr : cat.name_en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Technologies */}
              <div className="space-y-2">
                <label className="label-text">Technologies (comma-separated)</label>
                <Input
                  value={formData.technologies}
                  onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  placeholder="React, TypeScript, Node.js"
                />
              </div>

              {/* Website URL */}
              <div className="space-y-2">
                <label className="label-text">Website URL</label>
                <Input
                  value={formData.website_url}
                  onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                  placeholder="https://example.com"
                />
              </div>

              {/* Featured */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm">{t('admin.featured')}</span>
              </label>

              {/* Actions */}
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

      {/* Projects List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border border-foreground border-t-transparent rounded-full animate-spin" />
        </div>
      ) : projects && projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div key={project.id} className="border border-border group">
              <div className="aspect-video bg-secondary relative overflow-hidden">
                {project.image_url ? (
                  <img src={project.image_url} alt={project.title_en} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-4xl font-display font-bold text-muted-foreground/20">
                      {project.title_en.charAt(0)}
                    </span>
                  </div>
                )}
                {project.featured && (
                  <div className="absolute top-2 left-2 p-1 bg-foreground">
                    <Star className="w-4 h-4 text-background" fill="currentColor" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-display font-semibold mb-1">
                  {language === 'fr' ? project.title_fr : project.title_en}
                </h3>
                {project.categories && (
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-4">
                    {language === 'fr' ? project.categories.name_fr : project.categories.name_en}
                  </p>
                )}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(project)}>
                    <Pencil className="w-3 h-3 mr-1" />
                    {t('admin.edit')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (confirm(t('admin.confirm.delete'))) {
                        deleteMutation.mutate(project.id);
                      }
                    }}
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    {t('admin.delete')}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-center py-12">
          {language === 'fr' ? 'Aucun projet' : 'No projects yet'}
        </p>
      )}
    </AdminLayout>
  );
}
