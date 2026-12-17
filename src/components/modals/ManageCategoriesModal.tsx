import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Plus,
  FolderPlus,
  Layers,
  CheckCircle2,
  AlertCircle,
  Hash,
  CornerDownRight,
  Search,
  Trash2,
  Sparkles,
  Upload,
  Image as ImageIcon,
  Pencil,
  Link2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  categoryService,
  CreateCategoryPayload,
  validateCategoryImageUrl,
} from '../../services/categoryService';
import { Category } from '../../types';
import { translateCategoryName } from '../../i18n';
import { useLanguage } from '../../hooks';
import { isEdibleCategoryDescriptor, matchesEdibleSlugOrName, resolveCategoryImageUrl } from '../../utils';

export interface ManageCategoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCategoryCreated?: (category: Category) => void;
  showToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
  initialParentSlug?: string;
}

function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function ManageCategoriesModal({
  isOpen,
  onClose,
  onCategoryCreated,
  showToast,
  initialParentSlug,
}: ManageCategoriesModalProps) {
  const { language } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [isManualSlug, setIsManualSlug] = useState(false);
  const [parentId, setParentId] = useState<string>('');
  const [ordering, setOrdering] = useState<number>(0);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [isEdible, setIsEdible] = useState<boolean>(false);

  // Image Upload & Optional Direct URL State
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageUrlError, setImageUrlError] = useState<string | null>(null);
  const [showImageUrlInput, setShowImageUrlInput] = useState(false);
  const [clearExistingImage, setClearExistingImage] = useState(false);
  const [isDraggingImage, setIsDraggingImage] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Categories list state for reference, editing & deletion
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});

  // Create & cleanup object URL for selected local file
  useEffect(() => {
    if (!selectedImageFile) {
      setFilePreviewUrl(null);
      return;
    }
    const objUrl = URL.createObjectURL(selectedImageFile);
    setFilePreviewUrl(objUrl);
    return () => {
      URL.revokeObjectURL(objUrl);
    };
  }, [selectedImageFile]);

  const resetFormState = (nextOrdering?: number) => {
    setEditingCategory(null);
    setName('');
    setSlug('');
    setIsManualSlug(false);
    setParentId(initialParentSlug || '');
    setOrdering(nextOrdering ?? 0);
    setIsActive(true);
    setIsEdible(false);
    setSelectedImageFile(null);
    setImageUrl('');
    setImageUrlError(null);
    setShowImageUrlInput(false);
    setClearExistingImage(false);
    setIsDraggingImage(false);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Auto-generate slug when name changes unless editing or manually edited
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (!isManualSlug && !editingCategory) {
      const nextSlug = slugifyText(val);
      setSlug(nextSlug);
      setIsEdible(matchesEdibleSlugOrName(nextSlug, val));
    }
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsManualSlug(true);
    setSlug(slugifyText(e.target.value));
  };

  const handleImageFileSelect = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please choose a valid image file (PNG, JPG, WEBP, SVG).');
      return;
    }
    setErrorMessage(null);
    setImageUrlError(null);
    setClearExistingImage(false);
    setSelectedImageFile(file);
  };

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setImageUrl(val);
    setClearExistingImage(false);
    if (val.trim()) {
      setSelectedImageFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setImageUrlError(validateCategoryImageUrl(val));
    } else {
      setImageUrlError(null);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImageFile(null);
    setImageUrl('');
    setImageUrlError(null);
    setClearExistingImage(Boolean(editingCategory));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const startEditingCategory = (cat: Category) => {
    const existingResolved = resolveCategoryImageUrl(cat);
    const isExternalUrl = Boolean(
      existingResolved &&
        /^https?:\/\//i.test(existingResolved) &&
        !existingResolved.includes('/media/categories/')
    );

    setEditingCategory(cat);
    setName(cat.name || '');
    setSlug(cat.slug || '');
    setIsManualSlug(true);
    setParentId(String(cat.parent_id || cat.parent || ''));
    setOrdering(cat.ordering ?? 0);
    setIsActive(cat.is_active !== false);
    setIsEdible(isEdibleCategoryDescriptor(cat));
    setSelectedImageFile(null);
    setClearExistingImage(false);
    setImageUrl(isExternalUrl && existingResolved ? existingResolved : '');
    setImageUrlError(null);
    setShowImageUrlInput(isExternalUrl);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Fetch live categories
  const fetchLiveCategories = async () => {
    try {
      setLoadingList(true);
      const res = await categoryService.getCategories({ bypassCache: true });
      const list = Array.isArray(res?.results) ? res.results : Array.isArray(res) ? res : [];
      setCategories(list);
    } catch (err) {
      console.error('Failed to load categories', err);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchLiveCategories();
      resetFormState(0);
    }
  }, [isOpen, initialParentSlug]);

  // Live thumbnail preview shown in the Category Image field
  const activeImagePreview = useMemo(() => {
    if (filePreviewUrl) return filePreviewUrl;
    if (clearExistingImage) return null;
    if (imageUrl.trim() && !imageUrlError) {
      return resolveCategoryImageUrl({ image_url: imageUrl.trim() });
    }
    if (editingCategory) {
      return resolveCategoryImageUrl(editingCategory);
    }
    return null;
  }, [filePreviewUrl, clearExistingImage, imageUrl, imageUrlError, editingCategory]);

  // Filtered categories for browsing
  const filteredCategories = useMemo(() => {
    if (!searchTerm.trim()) return categories;
    const q = searchTerm.toLowerCase();
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.subcategories?.some((sub) => sub.name.toLowerCase().includes(q) || sub.slug.toLowerCase().includes(q))
    );
  }, [categories, searchTerm]);

  // Handle Form Submission (Create or Update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMessage('Category name is required.');
      return;
    }

    const urlValidationErr =
      !selectedImageFile && imageUrl.trim() ? validateCategoryImageUrl(imageUrl) : null;
    if (urlValidationErr) {
      setImageUrlError(urlValidationErr);
      setErrorMessage(urlValidationErr);
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage(null);

      if (editingCategory) {
        const updatePayload: Partial<CreateCategoryPayload> = {
          ordering: Number(ordering) || 0,
          is_active: isActive,
          is_edible: isEdible,
          category_group: isEdible ? 'fresh_food' : 'retail',
        };

        if (trimmedName !== (editingCategory.name || '').trim()) {
          updatePayload.name = trimmedName;
        }
        const trimmedSlug = slug.trim();
        if (trimmedSlug && trimmedSlug !== editingCategory.slug) {
          updatePayload.slug = trimmedSlug;
        }
        const existingParent = String(editingCategory.parent_id || editingCategory.parent || '');
        const nextParent = parentId.trim();
        if (nextParent !== existingParent) {
          updatePayload.parent_id = nextParent ? nextParent : null;
        }

        if (selectedImageFile) {
          updatePayload.image = selectedImageFile;
        } else if (clearExistingImage) {
          updatePayload.clear_image = true;
          updatePayload.image_url = '';
        } else if (imageUrl.trim()) {
          updatePayload.image_url = imageUrl.trim();
        }

        const res = await categoryService.updateCategory(
          editingCategory.slug || editingCategory.id,
          updatePayload
        );
        if (res.category) {
          if (showToast) {
            showToast(res.message || `Category '${res.category.name}' updated successfully!`, 'success');
          }
          setFailedThumbs((prev) => ({ ...prev, [res.category.id]: false }));
          onCategoryCreated?.(res.category);
        }
        await fetchLiveCategories();
        resetFormState(0);
      } else {
        const payload: CreateCategoryPayload = {
          name: trimmedName,
          slug: slug.trim() || slugifyText(trimmedName),
          parent_id: parentId.trim() ? parentId.trim() : null,
          ordering: Number(ordering) || 0,
          is_active: isActive,
          is_edible: isEdible,
          category_group: isEdible ? 'fresh_food' : 'retail',
        };

        if (selectedImageFile) {
          payload.image = selectedImageFile;
        } else if (imageUrl.trim()) {
          payload.image_url = imageUrl.trim();
        }

        const res = await categoryService.createCategory(payload);
        if (res.success && res.category) {
          if (showToast) {
            showToast(res.message || `Category '${res.category.name}' created successfully!`, 'success');
          }
          onCategoryCreated?.(res.category);
          await fetchLiveCategories();
          resetFormState((Number(ordering) || 0) + 1);
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save category';
      setErrorMessage(msg);
      if (showToast) {
        showToast(msg, 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete
  const handleDeleteCategory = async (cat: Category) => {
    if (deletingId) return;
    if (!window.confirm(`Are you sure you want to delete category "${cat.name}"?`)) {
      return;
    }
    try {
      setDeletingId(cat.id);
      await categoryService.deleteCategory(cat.slug || cat.id);
      setCategories((prev) =>
        prev
          .filter((c) => c.id !== cat.id && c.slug !== cat.slug)
          .map((c) => ({
            ...c,
            subcategories: Array.isArray(c.subcategories)
              ? c.subcategories.filter((sub) => sub.id !== cat.id && sub.slug !== cat.slug)
              : c.subcategories,
          }))
      );
      if (editingCategory && editingCategory.id === cat.id) {
        resetFormState(0);
      }
      if (showToast) {
        showToast(`Category '${cat.name}' removed`, 'info');
      }
      await fetchLiveCategories();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete category';
      if (showToast) showToast(msg, 'error');
    } finally {
      setDeletingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', duration: 0.3 }}
          className="relative w-full max-w-4xl bg-white border border-slate-200/80 rounded-3xl shadow-2xl text-slate-900 overflow-hidden flex flex-col max-h-[92vh] z-10"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-200/80 flex items-center justify-between bg-[#F8FAFC]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-[#059669]">
                <FolderPlus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <span>Manage Categories</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] border border-emerald-200">
                    Live MySQL
                  </span>
                </h2>
                <p className="text-xs text-slate-500">
                  Create, upload images, and organize store categories & subcategories across OyoPasal
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body: 2-Column Responsive Layout */}
          <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
            {/* Left Column: Create / Edit Form */}
            <div className="lg:col-span-6 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-[#059669] text-sm font-bold">
                  {editingCategory ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>
                    {editingCategory ? `Edit Category: ${editingCategory.name}` : 'Create New Category'}
                  </span>
                </div>
                {editingCategory && (
                  <button
                    type="button"
                    onClick={() => resetFormState(0)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {errorMessage && (
                <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Category Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Category Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={handleNameChange}
                    placeholder="e.g. Organic Farm Produce, Sourdough Bakery"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                {/* Slug with Auto-Generation */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Unique URL Slug
                    </label>
                    <span className="text-xs text-slate-500">
                      {editingCategory ? 'Existing Slug' : isManualSlug ? 'Custom Slug' : 'Auto-Generated'}
                    </span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs tabular-nums">
                      /category/
                    </span>
                    <input
                      type="text"
                      value={slug}
                      onChange={handleSlugChange}
                      placeholder="organic-farm-produce"
                      className="w-full pl-22 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900 placeholder-slate-400 text-sm tabular-nums focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Parent Category Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Parent Category
                  </label>
                  <select
                    value={parentId}
                    onChange={(e) => setParentId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="">None — Top-Level Category</option>
                    {categories
                      .filter((cat) => !editingCategory || cat.id !== editingCategory.id)
                      .map((cat) => (
                        <option key={cat.id} value={cat.id || cat.slug}>
                          {translateCategoryName(cat.slug, cat.name, language)}
                        </option>
                      ))}
                  </select>
                  <p className="text-xs text-slate-500 mt-1">
                    Selecting a parent creates a nested subcategory (e.g. Apples under Fruits & Vegetables).
                  </p>
                </div>

                {/* Category Image Upload & Optional Direct URL */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Category Image
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowImageUrlInput((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#059669] hover:text-[#047857] cursor-pointer"
                    >
                      <Link2 className="w-3 h-3" />
                      <span>or paste direct image URL</span>
                      {showImageUrlInput ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      )}
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageFileSelect(e.target.files?.[0] || null)}
                    className="hidden"
                  />

                  {activeImagePreview ? (
                    <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-slate-200 flex items-center gap-3.5">
                      <div className="w-16 h-16 rounded-xl bg-white border border-slate-200/80 overflow-hidden flex items-center justify-center shrink-0">
                        <img
                          src={activeImagePreview}
                          alt={name || 'Category preview'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {selectedImageFile
                            ? selectedImageFile.name
                            : imageUrl.trim()
                            ? 'Direct image URL'
                            : 'Current category image'}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#059669] text-[11px] font-bold cursor-pointer transition-colors"
                          >
                            Replace Image
                          </button>
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-600 hover:text-rose-600 text-[11px] font-semibold cursor-pointer transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => fileInputRef.current?.click()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingImage(true);
                      }}
                      onDragLeave={() => setIsDraggingImage(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDraggingImage(false);
                        handleImageFileSelect(e.dataTransfer.files?.[0] || null);
                      }}
                      className={`p-4 rounded-2xl border-2 border-dashed transition-colors cursor-pointer flex items-center gap-3 ${
                        isDraggingImage
                          ? 'border-[#059669] bg-emerald-50/70'
                          : 'border-slate-200 bg-[#F8FAFC] hover:border-emerald-400 hover:bg-emerald-50/30'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-[#059669] shrink-0">
                        <Upload className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800">
                          Click to upload or drag &amp; drop an image
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          PNG, JPG, WEBP or SVG — stored directly in media/categories
                        </p>
                      </div>
                    </div>
                  )}

                  {showImageUrlInput && (
                    <div className="mt-2.5">
                      <input
                        type="url"
                        value={imageUrl}
                        onChange={handleImageUrlChange}
                        placeholder="https://cdn.example.com/categories/fresh-produce.png"
                        className={`w-full px-3.5 py-2 rounded-xl bg-[#F8FAFC] border text-xs text-slate-900 placeholder-slate-400 focus:outline-none transition-colors ${
                          imageUrlError
                            ? 'border-rose-400 focus:border-rose-500'
                            : 'border-slate-200 focus:border-emerald-500'
                        }`}
                      />
                      {imageUrlError && (
                        <p className="text-[11px] text-rose-600 mt-1">{imageUrlError}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Edible / Fresh Produce Toggle */}
                <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 cursor-pointer">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">
                      Edible / Fresh Produce Category
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Enables express Fresh Food &amp; Farm Produce storefront experience
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isEdible}
                    onChange={(e) => setIsEdible(e.target.checked)}
                    className="w-4 h-4 accent-[#059669] rounded"
                  />
                </label>

                {/* Ordering & Active Toggle Grid */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  {/* Ordering Number */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Display Order
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                        <Hash className="w-3.5 h-3.5" />
                      </span>
                      <input
                        type="number"
                        min="0"
                        value={ordering}
                        onChange={(e) => setOrdering(Number(e.target.value))}
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-emerald-500 tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Active Toggle */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Status
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsActive((prev) => !prev)}
                      className={`w-full py-2.5 px-3.5 rounded-xl border flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-emerald-50 border-emerald-600/80 text-[#059669]'
                          : 'bg-[#F8FAFC] border-slate-200 text-slate-500'
                      }`}
                    >
                      <span>{isActive ? 'Active' : 'Inactive'}</span>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                          isActive ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-600'
                        }`}
                      >
                        {isActive ? '✓' : '✕'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={submitting || !name.trim() || Boolean(imageUrlError && !selectedImageFile)}
                    className="w-full py-3 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Saving to MySQL...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>{editingCategory ? 'Update Category' : 'Save & Publish Category'}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: Existing Categories Browser */}
            <div className="lg:col-span-6 p-6 flex flex-col bg-[#F8FAFC]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                  <Layers className="w-4 h-4 text-[#059669]" />
                  <span>Existing Categories ({categories.length})</span>
                </div>
                {loadingList && (
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <div className="w-3 h-3 border-2 border-slate-500/30 border-t-slate-400 rounded-full animate-spin" />
                    Syncing...
                  </span>
                )}
              </div>

              {/* Search Bar */}
              <div className="relative mb-3">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search existing categories..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-white border border-slate-200/80 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Categories Tree View */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[420px]">
                {filteredCategories.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200/80 rounded-2xl">
                    No categories found matching your query.
                  </div>
                ) : (
                  filteredCategories.map((cat) => {
                    const thumbUrl = !failedThumbs[cat.id] ? resolveCategoryImageUrl(cat) : null;
                    const isBeingEdited = editingCategory?.id === cat.id;

                    return (
                      <div
                        key={cat.id}
                        className={`rounded-xl border p-3 transition-colors ${
                          isBeingEdited
                            ? 'border-[#059669] bg-emerald-50/30'
                            : 'border-slate-200/80 bg-white hover:border-emerald-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-slate-200/80 overflow-hidden flex items-center justify-center shrink-0">
                              {thumbUrl ? (
                                <img
                                  src={thumbUrl}
                                  alt={cat.name}
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setFailedThumbs((prev) => ({ ...prev, [cat.id]: true }))
                                  }
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <ImageIcon className="w-4 h-4 text-slate-400" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-semibold text-slate-900 truncate">
                                  {translateCategoryName(cat.slug, cat.name, language)}
                                </span>
                                <span className="text-xs tabular-nums text-slate-500 shrink-0">
                                  (order: {cat.ordering ?? 0})
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-500 tabular-nums truncate block">
                                /{cat.slug}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditingCategory(cat)}
                              title="Edit category & image"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-[#059669] hover:bg-emerald-50 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              disabled={deletingId === cat.id}
                              title="Delete category"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Nested Subcategories */}
                        {cat.subcategories && cat.subcategories.length > 0 && (
                          <div className="mt-2 pl-4 border-l border-slate-200/80 space-y-1">
                            {cat.subcategories.map((sub) => {
                              const subThumb = !failedThumbs[sub.id]
                                ? resolveCategoryImageUrl(sub)
                                : null;
                              return (
                                <div
                                  key={sub.id}
                                  className="flex items-center justify-between text-xs py-1 text-slate-600 gap-2"
                                >
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <CornerDownRight className="w-3 h-3 text-slate-400 shrink-0" />
                                    <div className="w-5 h-5 rounded-md bg-[#F8FAFC] border border-slate-200/80 overflow-hidden flex items-center justify-center shrink-0">
                                      {subThumb ? (
                                        <img
                                          src={subThumb}
                                          alt={sub.name}
                                          referrerPolicy="no-referrer"
                                          onError={() =>
                                            setFailedThumbs((prev) => ({
                                              ...prev,
                                              [sub.id]: true,
                                            }))
                                          }
                                          className="w-full h-full object-contain"
                                        />
                                      ) : (
                                        <ImageIcon className="w-3 h-3 text-slate-400" />
                                      )}
                                    </div>
                                    <span className="truncate">
                                      {translateCategoryName(sub.slug, sub.name, language)}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <span className="tabular-nums text-slate-500">{sub.slug}</span>
                                    <button
                                      type="button"
                                      onClick={() => startEditingCategory(sub)}
                                      title="Edit subcategory & image"
                                      className="p-1 rounded text-slate-500 hover:text-[#059669] hover:bg-emerald-50 cursor-pointer"
                                    >
                                      <Pencil className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteCategory(sub)}
                                      disabled={deletingId === sub.id}
                                      title="Delete subcategory"
                                      className="p-1 rounded text-slate-500 hover:text-rose-500 hover:bg-rose-50 cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-1.5 text-[#059669]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Real-time Sync Active</span>
                </div>
                <span>Changes reflect live across all portals</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
