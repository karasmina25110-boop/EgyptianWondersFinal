import React, { useState, useEffect } from 'react';
import { dbService } from '@/api/dbService';

import { useLanguage } from '@/components/LanguageContext';
import { fetchRandomEgyptianPlace } from '@/components/WikipediaService';
import { 
  Plus, Trash2, Edit, Eye, Loader2, Star, Globe, 
  Search, Filter, MoreVertical, Check, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const categories = ['archaeological', 'natural', 'historical', 'religious', 'cultural', 'other'];

export default function AdminPlaces() {
  const { t, getLocalizedField } = useLanguage();
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlace, setEditingPlace] = useState(null);
  const [saving, setSaving] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [formData, setFormData] = useState({
    name_ar: '',
    name_en: '',
    name_fr: '',
    description_ar: '',
    description_en: '',
    description_fr: '',
    latitude: '',
    longitude: '',
    image_url: '',
    category: 'other',
    is_featured: false,
  });

  const loadPlaces = async () => {
    setLoading(true);
    const data = await dbService.entities.Place.list('-created_date', 100);
    setPlaces(data);
    setLoading(false);
  };

  useEffect(() => {
    loadPlaces();
  }, []);

  const handleOpenDialog = (place = null) => {
    if (place) {
      setEditingPlace(place);
      setFormData({
        name_ar: place.name_ar || '',
        name_en: place.name_en || '',
        name_fr: place.name_fr || '',
        description_ar: place.description_ar || '',
        description_en: place.description_en || '',
        description_fr: place.description_fr || '',
        latitude: place.latitude || '',
        longitude: place.longitude || '',
        image_url: place.image_url || '',
        category: place.category || 'other',
        is_featured: place.is_featured || false,
      });
    } else {
      setEditingPlace(null);
      setFormData({
        name_ar: '',
        name_en: '',
        name_fr: '',
        description_ar: '',
        description_en: '',
        description_fr: '',
        latitude: '',
        longitude: '',
        image_url: '',
        category: 'other',
        is_featured: false,
      });
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name_ar && !formData.name_en) {
      toast.error('يجب إدخال اسم المكان');
      return;
    }

    setSaving(true);
    const data = {
      ...formData,
      latitude: formData.latitude ? parseFloat(formData.latitude) : null,
      longitude: formData.longitude ? parseFloat(formData.longitude) : null,
      source: 'manual',
    };

    if (editingPlace) {
      await dbService.entities.Place.update(editingPlace.id, data);
      toast.success('تم تحديث المكان');
    } else {
      await dbService.entities.Place.create(data);
      toast.success('تم إضافة المكان');
    }

    setSaving(false);
    setDialogOpen(false);
    loadPlaces();
  };

  const handleDelete = async (place) => {
    if (confirm('هل أنت متأكد من حذف هذا المكان؟')) {
      await dbService.entities.Place.delete(place.id);
      toast.success('تم حذف المكان');
      loadPlaces();
    }
  };

  const handleToggleFeatured = async (place) => {
    await dbService.entities.Place.update(place.id, { is_featured: !place.is_featured });
    loadPlaces();
  };

  const handleFetchFromWikipedia = async () => {
    setFetching(true);
    const result = await fetchRandomEgyptianPlace();
    if (result) {
      toast.success(t('placeAdded'));
      loadPlaces();
    } else {
      toast.error(t('errorFetching'));
    }
    setFetching(false);
  };

  const filteredPlaces = places.filter(place => {
    const matchesSearch = !searchQuery || 
      place.name_ar?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      place.name_en?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || place.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-white dark:bg-stone-800 rounded-2xl border border-amber-100 dark:border-stone-700 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-amber-100 dark:border-stone-700">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex flex-1 gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('search')}
                className="pl-9 rtl:pr-9 rtl:pl-4"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('allPlaces')}</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>{t(cat)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleFetchFromWikipedia}
              disabled={fetching}
              className="border-amber-300"
            >
              {fetching ? (
                <Loader2 className="w-4 h-4 animate-spin ml-2 rtl:mr-2 rtl:ml-0" />
              ) : (
                <Globe className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
              )}
              جلب من ويكيبيديا
            </Button>
            <Button onClick={() => handleOpenDialog()} className="bg-amber-500 hover:bg-amber-600">
              <Plus className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
              {t('addPlace')}
            </Button>
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-stone-50 dark:bg-stone-900">
                <TableHead>{t('name')}</TableHead>
                <TableHead>{t('category')}</TableHead>
                <TableHead>{t('source')}</TableHead>
                <TableHead>{t('views')}</TableHead>
                <TableHead>{t('featured')}</TableHead>
                <TableHead>{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPlaces.map((place) => (
                <TableRow key={place.id} className="hover:bg-amber-50 dark:hover:bg-stone-700">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {place.image_url ? (
                        <img src={place.image_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                          <span>🏛️</span>
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-stone-800 dark:text-stone-200">
                          {getLocalizedField(place, 'name')}
                        </p>
                        <p className="text-xs text-stone-500">
                          {place.name_en}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{t(place.category)}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{t(place.source) || place.source}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1 text-stone-600 dark:text-stone-400">
                      <Eye className="w-4 h-4" />
                      {place.views_count || 0}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleFeatured(place)}
                    >
                      <Star className={`w-4 h-4 ${place.is_featured ? 'fill-amber-500 text-amber-500' : 'text-stone-400'}`} />
                    </Button>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handleOpenDialog(place)}>
                          <Edit className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
                          {t('editPlace')}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDelete(place)}
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
                          {t('deletePlace')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPlace ? t('editPlace') : t('addPlace')}
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>{t('name')} (العربية)</Label>
              <Input
                value={formData.name_ar}
                onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                dir="rtl"
              />
            </div>
            <div className="space-y-2">
              <Label>{t('name')} (English)</Label>
              <Input
                value={formData.name_en}
                onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('name')} (Français)</Label>
              <Input
                value={formData.name_fr}
                onChange={(e) => setFormData({ ...formData, name_fr: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('category')}</Label>
              <Select 
                value={formData.category} 
                onValueChange={(v) => setFormData({ ...formData, category: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{t(cat)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>{t('description')} (العربية)</Label>
              <Textarea
                value={formData.description_ar}
                onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                rows={3}
                dir="rtl"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>{t('description')} (English)</Label>
              <Textarea
                value={formData.description_en}
                onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>{t('description')} (Français)</Label>
              <Textarea
                value={formData.description_fr}
                onChange={(e) => setFormData({ ...formData, description_fr: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('latitude')}</Label>
              <Input
                type="number"
                step="any"
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('longitude')}</Label>
              <Input
                type="number"
                step="any"
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>{t('image')} URL</Label>
              <Input
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <div className="flex items-center gap-2 md:col-span-2">
              <Switch
                checked={formData.is_featured}
                onCheckedChange={(v) => setFormData({ ...formData, is_featured: v })}
              />
              <Label>{t('featured')}</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              {t('cancel')}
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-amber-500 hover:bg-amber-600">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}