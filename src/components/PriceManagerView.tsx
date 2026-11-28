import {
  ArrowLeft,
  Camera,
  Check,
  CloudCheck,
  Download,
  Edit3,
  ImagePlus,
  Inbox,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  BRAND_CONTACT,
  formatNGN,
  formatSilhouetteLabel,
  resolveModePricing,
} from '../data/products';
import {
  CustomProductInput,
  CustomerOrderRecord,
  GenderCategory,
  OrderStatus,
  Product,
  ProductPricing,
  SilhouetteType,
} from '../types/store';

interface DraftFields {
  gender: GenderCategory;
  readyMadeRegular: string;
  readyMadeDiscount: string;
  bespokeRegular: string;
  bespokeDiscount: string;
}

interface ProductFormState {
  name: string;
  gender: GenderCategory;
  silhouette: SilhouetteType;
  leatherFinish: string;
  description: string;
  imageUrl: string;
  availableSizes: number[];
  isNewArrival: boolean;
  supportsBespoke: boolean;
  readyMadeRegular: string;
  readyMadeDiscount: string;
  bespokeRegular: string;
  bespokeDiscount: string;
}

const ALL_EU_SIZES = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47];
const DEFAULT_MEN_SIZES = [40, 41, 42, 43, 44, 45, 46];
const DEFAULT_WOMEN_SIZES = [36, 37, 38, 39, 40, 41, 42];

function createEmptyProductForm(gender: GenderCategory = 'men'): ProductFormState {
  return {
    name: '',
    gender,
    silhouette: 'slides',
    leatherFinish: '',
    description: '',
    imageUrl: '',
    availableSizes: gender === 'men' ? [...DEFAULT_MEN_SIZES] : [...DEFAULT_WOMEN_SIZES],
    isNewArrival: true,
    supportsBespoke: true,
    readyMadeRegular: '',
    readyMadeDiscount: '',
    bespokeRegular: '',
    bespokeDiscount: '',
  };
}

function productToFormState(product: Product): ProductFormState {
  return {
    name: product.name,
    gender: product.gender,
    silhouette: product.silhouette,
    leatherFinish: product.leatherFinish,
    description: product.description,
    imageUrl: product.imageUrl,
    availableSizes: [...product.availableSizes],
    isNewArrival: product.isNewArrival,
    supportsBespoke: product.supportsBespoke,
    readyMadeRegular:
      product.pricing.readyMadeRegularNGN !== null
        ? String(product.pricing.readyMadeRegularNGN)
        : '',
    readyMadeDiscount:
      product.pricing.readyMadeDiscountNGN !== null
        ? String(product.pricing.readyMadeDiscountNGN)
        : '',
    bespokeRegular:
      product.pricing.bespokeRegularNGN !== null
        ? String(product.pricing.bespokeRegularNGN)
        : '',
    bespokeDiscount:
      product.pricing.bespokeDiscountNGN !== null
        ? String(product.pricing.bespokeDiscountNGN)
        : '',
  };
}

function toDraft(product: Product): DraftFields {
  return {
    gender: product.gender,
    readyMadeRegular:
      product.pricing.readyMadeRegularNGN !== null
        ? String(product.pricing.readyMadeRegularNGN)
        : '',
    readyMadeDiscount:
      product.pricing.readyMadeDiscountNGN !== null
        ? String(product.pricing.readyMadeDiscountNGN)
        : '',
    bespokeRegular:
      product.pricing.bespokeRegularNGN !== null
        ? String(product.pricing.bespokeRegularNGN)
        : '',
    bespokeDiscount:
      product.pricing.bespokeDiscountNGN !== null
        ? String(product.pricing.bespokeDiscountNGN)
        : '',
  };
}

function parseNaira(value: string): number | null {
  const cleaned = value.replace(/[^\d]/g, '').trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? Math.min(num, 50000000) : null;
}

async function compressImageForFirestore(file: File): Promise<{ dataUrl: string; kb: number }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unable to read selected image file.'));
      el.src = objectUrl;
    });

    const maxEdgeSteps = [680, 560, 440, 340];
    const qualitySteps = [0.82, 0.7, 0.56, 0.42];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable for photo compression.');
    }

    for (const maxEdge of maxEdgeSteps) {
      const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      for (const quality of qualitySteps) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= 215000) {
          return {
            dataUrl,
            kb: Math.max(1, Math.round((dataUrl.length * 0.75) / 1024)),
          };
        }
      }
    }

    throw new Error(
      'Photo is still too large after compression. Please choose a smaller image or paste an HTTPS image link.'
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function ProductPriceEditorCard({
  product,
  onEditDetails,
}: {
  product: Product;
  onEditDetails?: (product: Product) => void;
}) {
  const { updateProductPricing, deleteCustomProduct, openProduct } = useStore();
  const [draft, setDraft] = useState<DraftFields>(() => toDraft(product));
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const previewPricing: ProductPricing = {
    readyMadeRegularNGN: parseNaira(draft.readyMadeRegular),
    readyMadeDiscountNGN: parseNaira(draft.readyMadeDiscount),
    bespokeRegularNGN: parseNaira(draft.bespokeRegular),
    bespokeDiscountNGN: parseNaira(draft.bespokeDiscount),
  };

  const rmSummary = resolveModePricing(previewPricing, 'ready-made');
  const bsSummary = resolveModePricing(previewPricing, 'bespoke');

  const rmInvalidDiscount =
    previewPricing.readyMadeDiscountNGN !== null &&
    (previewPricing.readyMadeRegularNGN === null ||
      previewPricing.readyMadeDiscountNGN >= previewPricing.readyMadeRegularNGN);

  const bsInvalidDiscount =
    previewPricing.bespokeDiscountNGN !== null &&
    (previewPricing.bespokeRegularNGN === null ||
      previewPricing.bespokeDiscountNGN >= previewPricing.bespokeRegularNGN);

  const handleSave = async () => {
    if (rmInvalidDiscount || bsInvalidDiscount) {
      setSaveError('Discounted price must be lower than its regular price.');
      return;
    }
    setSaveError(null);
    setSaving(true);
    try {
      await updateProductPricing(product.id, previewPricing, draft.gender);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2200);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save price to Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleClearDiscounts = async () => {
    const nextDraft = {
      ...draft,
      readyMadeDiscount: '',
      bespokeDiscount: '',
    };
    setDraft(nextDraft);
    setSaveError(null);
    setSaving(true);
    try {
      await updateProductPricing(
        product.id,
        {
          readyMadeRegularNGN: parseNaira(nextDraft.readyMadeRegular),
          readyMadeDiscountNGN: null,
          bespokeRegularNGN: parseNaira(nextDraft.bespokeRegular),
          bespokeDiscountNGN: null,
        },
        draft.gender
      );
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2200);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not clear discount.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setSaveError(null);
    try {
      await deleteCustomProduct(product.id);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not delete product.');
      setDeleting(false);
    }
  };

  return (
    <article className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6 space-y-5">
      {/* Top Row: Thumbnail + Title + Category Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => openProduct(product.id)}
            className="shrink-0 cursor-pointer rounded-md overflow-hidden border border-slate-200 focus-visible:outline-2 focus-visible:outline-[#102E70]"
            aria-label={`View ${product.name}`}
          >
            <img
              src={product.imageUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="h-20 w-16 object-cover"
            />
          </button>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              {formatSilhouetteLabel(product.silhouette)}
              {product.isCustom ? (
                <>
                  {' '}
                  <span aria-hidden="true">·</span>{' '}
                  <span className="text-[#96721F]">Added by Admin</span>
                </>
              ) : null}
            </p>
            <h2 className="mt-0.5 font-sans text-base font-semibold text-[#0B1733]">
              {product.name}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{product.leatherFinish}</p>
            {product.categoryNeedsReview && (
              <p className="mt-1 text-[11px] font-medium text-[#96721F]">
                Unisex design — confirm Men or Women category below
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label htmlFor={`cat-${product.id}`} className="text-xs font-medium text-slate-600">
            Category:
          </label>
          <select
            id={`cat-${product.id}`}
            value={draft.gender}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, gender: e.target.value as GenderCategory }))
            }
            className="h-10 px-3 rounded-md border border-slate-300 bg-white text-xs font-semibold text-[#0B1733] focus:outline-none focus:border-[#102E70]"
          >
            <option value="men">Men</option>
            <option value="women">Women</option>
          </select>

          {product.isCustom && onEditDetails && (
            <button
              type="button"
              onClick={() => onEditDetails(product)}
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-md border border-slate-200 hover:border-[#102E70] text-xs font-medium text-[#102E70] cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Details</span>
            </button>
          )}
        </div>
      </div>

      {/* Pricing Inputs: Ready-Made vs Bespoke */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Ready-Made Pricing Block */}
        <div className="p-4 rounded-md bg-[#F7F9FC] border border-slate-200 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#102E70]">
            Ready-Made Pricing (₦)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={`rm-reg-${product.id}`}
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Regular Price (₦)
              </label>
              <input
                id={`rm-reg-${product.id}`}
                type="text"
                inputMode="numeric"
                value={draft.readyMadeRegular}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, readyMadeRegular: e.target.value }))
                }
                placeholder="e.g. 35000"
                className="w-full h-11 px-3 rounded-md bg-white border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#102E70]"
              />
            </div>

            <div>
              <label
                htmlFor={`rm-disc-${product.id}`}
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Discounted Price (₦)
              </label>
              <input
                id={`rm-disc-${product.id}`}
                type="text"
                inputMode="numeric"
                value={draft.readyMadeDiscount}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, readyMadeDiscount: e.target.value }))
                }
                placeholder="Optional"
                className="w-full h-11 px-3 rounded-md bg-white border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#102E70]"
              />
            </div>
          </div>

          {rmInvalidDiscount ? (
            <p className="text-xs text-red-700">
              Discounted price must be lower than regular price to display as an offer.
            </p>
          ) : rmSummary.hasDiscount ? (
            <p className="text-xs font-medium text-[#96721F] tabular-nums">
              Showing offer: {formatNGN(rmSummary.activePrice!)} (Save{' '}
              {formatNGN(rmSummary.savingsAmount)})
            </p>
          ) : (
            <p className="text-xs text-slate-500 tabular-nums">
              Display:{' '}
              {rmSummary.activePrice !== null
                ? formatNGN(rmSummary.activePrice)
                : 'Price on inquiry'}
            </p>
          )}
        </div>

        {/* Bespoke Custom-Made Pricing Block */}
        <div className="p-4 rounded-md bg-[#F7F9FC] border border-slate-200 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#96721F]">
            Bespoke / Custom-Made Pricing (₦)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={`bs-reg-${product.id}`}
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Regular Price (₦)
              </label>
              <input
                id={`bs-reg-${product.id}`}
                type="text"
                inputMode="numeric"
                value={draft.bespokeRegular}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, bespokeRegular: e.target.value }))
                }
                placeholder="e.g. 42000"
                className="w-full h-11 px-3 rounded-md bg-white border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#102E70]"
              />
            </div>

            <div>
              <label
                htmlFor={`bs-disc-${product.id}`}
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Discounted Price (₦)
              </label>
              <input
                id={`bs-disc-${product.id}`}
                type="text"
                inputMode="numeric"
                value={draft.bespokeDiscount}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, bespokeDiscount: e.target.value }))
                }
                placeholder="Optional"
                className="w-full h-11 px-3 rounded-md bg-white border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#102E70]"
              />
            </div>
          </div>

          {bsInvalidDiscount ? (
            <p className="text-xs text-red-700">
              Discounted price must be lower than regular price to display as an offer.
            </p>
          ) : bsSummary.hasDiscount ? (
            <p className="text-xs font-medium text-[#96721F] tabular-nums">
              Showing offer: {formatNGN(bsSummary.activePrice!)} (Save{' '}
              {formatNGN(bsSummary.savingsAmount)})
            </p>
          ) : (
            <p className="text-xs text-slate-500 tabular-nums">
              Display:{' '}
              {bsSummary.activePrice !== null
                ? formatNGN(bsSummary.activePrice)
                : 'Price on inquiry'}
            </p>
          )}
        </div>
      </div>

      {saveError && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {saveError}
        </p>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleClearDiscounts}
            disabled={saving || deleting}
            className="text-xs font-medium text-slate-500 hover:text-[#0B1733] cursor-pointer disabled:opacity-50"
          >
            Clear Discounts
          </button>

          {product.isCustom &&
            (!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                disabled={saving || deleting}
                className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:text-red-800 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete Product</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="px-3 py-1.5 rounded bg-red-700 hover:bg-red-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                  className="px-2.5 py-1.5 rounded border border-slate-200 text-xs text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ))}
        </div>

        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#102E70]">
              <Check className="h-3.5 w-3.5 text-[#96721F]" aria-hidden="true" />
              <span>Published to Store</span>
            </span>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || deleting}
            className="px-5 py-2.5 min-h-[44px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Product Price'}
          </button>
        </div>
      </div>
    </article>
  );
}

function ProductCreatorForm({
  editingProduct,
  onCancelEdit,
  onPublished,
}: {
  editingProduct: Product | null;
  onCancelEdit: () => void;
  onPublished: (createdOrUpdatedName: string, wasEdit: boolean, productId?: string) => void;
}) {
  const { createCustomProduct, updateCustomProduct } = useStore();
  const [form, setForm] = useState<ProductFormState>(() =>
    editingProduct ? productToFormState(editingProduct) : createEmptyProductForm('men')
  );
  const [compressingPhoto, setCompressingPhoto] = useState(false);
  const [photoInfo, setPhotoInfo] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const rmReg = parseNaira(form.readyMadeRegular);
  const rmDisc = parseNaira(form.readyMadeDiscount);
  const bsReg = parseNaira(form.bespokeRegular);
  const bsDisc = parseNaira(form.bespokeDiscount);

  const rmInvalidDiscount = rmDisc !== null && (rmReg === null || rmDisc >= rmReg);
  const bsInvalidDiscount = bsDisc !== null && (bsReg === null || bsDisc >= bsReg);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setPhotoInfo(null);
    setCompressingPhoto(true);
    try {
      const { dataUrl, kb } = await compressImageForFirestore(file);
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
      setPhotoInfo(`Photo ready for storefront · ${kb} KB compressed`);
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Unable to process the selected photo.'
      );
    } finally {
      setCompressingPhoto(false);
    }
  };

  const toggleSize = (size: number) => {
    setForm((prev) => {
      const exists = prev.availableSizes.includes(size);
      if (exists) {
        if (prev.availableSizes.length <= 1) return prev;
        return {
          ...prev,
          availableSizes: prev.availableSizes.filter((s) => s !== size),
        };
      }
      return {
        ...prev,
        availableSizes: [...prev.availableSizes, size].sort((a, b) => a - b).slice(0, 15),
      };
    });
  };

  const handleGenderChange = (nextGender: GenderCategory) => {
    setForm((prev) => {
      if (editingProduct) {
        return { ...prev, gender: nextGender };
      }
      return {
        ...prev,
        gender: nextGender,
        availableSizes:
          nextGender === 'men' ? [...DEFAULT_MEN_SIZES] : [...DEFAULT_WOMEN_SIZES],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (rmInvalidDiscount || bsInvalidDiscount) {
      setFormError('Discounted price must be lower than its regular price.');
      return;
    }

    if (!form.imageUrl.trim()) {
      setFormError('Please attach a product photo from your device or paste an HTTPS photo URL.');
      return;
    }

    const payload: CustomProductInput = {
      name: form.name,
      gender: form.gender,
      silhouette: form.silhouette,
      leatherFinish: form.leatherFinish,
      description: form.description,
      imageUrl: form.imageUrl,
      availableSizes: form.availableSizes,
      isNewArrival: form.isNewArrival,
      supportsBespoke: form.supportsBespoke,
      pricing: {
        readyMadeRegularNGN: rmReg,
        readyMadeDiscountNGN: rmDisc,
        bespokeRegularNGN: bsReg,
        bespokeDiscountNGN: bsDisc,
      },
    };

    setSubmitting(true);
    try {
      if (editingProduct) {
        await updateCustomProduct(editingProduct.id, payload);
        onPublished(form.name.trim(), true, editingProduct.id);
      } else {
        const created = await createCustomProduct(payload);
        setForm(createEmptyProductForm('men'));
        setPhotoInfo(null);
        onPublished(created.name, false, created.id);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-lg p-5 sm:p-8 space-y-7"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#96721F]">
            {editingProduct ? 'Edit Custom Footwear' : 'New Footwear Listing'}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#0B1733]">
            {editingProduct ? `Update ${editingProduct.name}` : 'Add New Product & Attach Price'}
          </h2>
        </div>
        {editingProduct && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="px-4 py-2 min-h-[40px] rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:border-[#102E70] self-start sm:self-auto cursor-pointer"
          >
            Cancel Editing
          </button>
        )}
      </div>

      {/* Top Grid: Photo Upload/Preview + Core Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Photo Column */}
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Product Photograph
          </p>

          <div className="aspect-[4/5] w-full max-w-[300px] rounded-lg border border-slate-200 bg-[#F7F9FC] overflow-hidden flex flex-col items-center justify-center text-center">
            {form.imageUrl ? (
              <img
                src={form.imageUrl}
                alt={form.name || 'New product preview'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="p-6 space-y-2 text-slate-500">
                <ImagePlus className="h-8 w-8 mx-auto text-[#96721F]" aria-hidden="true" />
                <p className="text-xs font-medium text-[#0B1733]">
                  No photo attached yet
                </p>
                <p className="text-[11px] leading-relaxed">
                  Choose a photo from your phone gallery, take a picture, or paste an HTTPS link.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-xs font-semibold cursor-pointer transition-colors">
              <Camera className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
              <span>{compressingPhoto ? 'Optimizing...' : 'Choose / Take Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>

            {form.imageUrl && (
              <button
                type="button"
                onClick={() => {
                  setForm((prev) => ({ ...prev, imageUrl: '' }));
                  setPhotoInfo(null);
                  setPhotoError(null);
                }}
                className="px-3.5 py-2.5 min-h-[44px] rounded-md border border-slate-200 text-xs font-medium text-slate-600 hover:text-red-700 cursor-pointer"
              >
                Remove Photo
              </button>
            )}
          </div>

          {photoInfo && (
            <p className="text-xs font-medium text-[#102E70]">{photoInfo}</p>
          )}
          {photoError && (
            <p role="alert" className="text-xs font-medium text-red-700">
              {photoError}
            </p>
          )}

          <div>
            <label
              htmlFor="new-product-image-url"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Or paste HTTPS image URL
            </label>
            <input
              id="new-product-image-url"
              type="url"
              value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
              onChange={(e) => {
                setPhotoInfo(null);
                setPhotoError(null);
                setForm((prev) => ({ ...prev, imageUrl: e.target.value }));
              }}
              placeholder="https://..."
              className="w-full h-11 px-3 rounded-md bg-white border border-slate-300 text-sm text-[#0B1733] focus:outline-none focus:border-[#102E70]"
            />
          </div>
        </div>

        {/* Details Column */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <label
              htmlFor="new-product-name"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Product Name *
            </label>
            <input
              id="new-product-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Royal Blue Suede Cross Slide"
              className="w-full h-11 px-3.5 rounded-md bg-white border border-slate-300 text-sm text-[#0B1733] focus:outline-none focus:border-[#102E70]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="new-product-gender"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Collection Category *
              </label>
              <select
                id="new-product-gender"
                value={form.gender}
                onChange={(e) => handleGenderChange(e.target.value as GenderCategory)}
                className="w-full h-11 px-3 rounded-md bg-white border border-slate-300 text-sm font-medium text-[#0B1733] focus:outline-none focus:border-[#102E70]"
              >
                <option value="men">Men&apos;s Collection</option>
                <option value="women">Women&apos;s Collection</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="new-product-silhouette"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Footwear Style *
              </label>
              <select
                id="new-product-silhouette"
                value={form.silhouette}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    silhouette: e.target.value as SilhouetteType,
                  }))
                }
                className="w-full h-11 px-3 rounded-md bg-white border border-slate-300 text-sm font-medium text-[#0B1733] focus:outline-none focus:border-[#102E70]"
              >
                <option value="palm-slippers">Palm Slippers</option>
                <option value="slides">Slides</option>
                <option value="sandals">Sandals</option>
                <option value="loafers">Loafers</option>
                <option value="oxfords">Oxfords</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="new-product-finish"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Material &amp; Colour Finish *
            </label>
            <input
              id="new-product-finish"
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={form.leatherFinish}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, leatherFinish: e.target.value }))
              }
              placeholder="e.g. Smooth Cognac Leather & Gold-Tone Clasp"
              className="w-full h-11 px-3.5 rounded-md bg-white border border-slate-300 text-sm text-[#0B1733] focus:outline-none focus:border-[#102E70]"
            />
          </div>

          <div>
            <label
              htmlFor="new-product-description"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Description *
            </label>
            <textarea
              id="new-product-description"
              required
              rows={3}
              minLength={2}
              maxLength={600}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Describe the leather, sole, fit, and craftsmanship..."
              className="w-full p-3.5 rounded-md bg-white border border-slate-300 text-sm text-[#0B1733] focus:outline-none focus:border-[#102E70]"
            />
          </div>

          {/* Available EU Sizes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Available EU Sizes *
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                {form.availableSizes.length} selected
              </span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {ALL_EU_SIZES.map((size) => {
                const selected = form.availableSizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`h-10 rounded-md text-xs font-semibold tabular-nums border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#102E70] border-[#102E70] text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-[#102E70]'
                    }`}
                  >
                    EU {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Flags */}
          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2.5 text-sm text-[#0B1733] cursor-pointer">
              <input
                type="checkbox"
                checked={form.isNewArrival}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, isNewArrival: e.target.checked }))
                }
                className="h-4 w-4 accent-[#102E70] rounded"
              />
              <span>Show in New Arrivals</span>
            </label>

            <label className="inline-flex items-center gap-2.5 text-sm text-[#0B1733] cursor-pointer">
              <input
                type="checkbox"
                checked={form.supportsBespoke}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, supportsBespoke: e.target.checked }))
                }
                className="h-4 w-4 accent-[#102E70] rounded"
              />
              <span>Allow Bespoke Custom-Fit Orders</span>
            </label>
          </div>
        </div>
      </div>

      {/* Pricing Attachment Section */}
      <div className="pt-6 border-t border-slate-200 space-y-4">
        <div>
          <h3 className="font-sans text-sm font-semibold text-[#0B1733]">
            Attach Naira (₦) Pricing
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Leave any field blank to show &ldquo;Price on inquiry&rdquo; for that mode. Discounts
            only display when lower than the regular price.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-4 rounded-md bg-[#F7F9FC] border border-slate-200 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#102E70]">
              Ready-Made Pricing (₦)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="new-rm-reg"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Regular Price (₦)
                </label>
                <input
                  id="new-rm-reg"
                  type="text"
                  inputMode="numeric"
                  value={form.readyMadeRegular}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, readyMadeRegular: e.target.value }))
                  }
                  placeholder="e.g. 35000"
                  className="w-full h-11 px-3 rounded-md bg-white border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#102E70]"
                />
              </div>
              <div>
                <label
                  htmlFor="new-rm-disc"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Discounted Price (₦)
                </label>
                <input
                  id="new-rm-disc"
                  type="text"
                  inputMode="numeric"
                  value={form.readyMadeDiscount}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, readyMadeDiscount: e.target.value }))
                  }
                  placeholder="Optional"
                  className="w-full h-11 px-3 rounded-md bg-white border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#102E70]"
                />
              </div>
            </div>
            {rmInvalidDiscount && (
              <p className="text-xs text-red-700">
                Discounted price must be lower than regular price.
              </p>
            )}
          </div>

          <div className="p-4 rounded-md bg-[#F7F9FC] border border-slate-200 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#96721F]">
              Bespoke / Custom-Made Pricing (₦)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="new-bs-reg"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Regular Price (₦)
                </label>
                <input
                  id="new-bs-reg"
                  type="text"
                  inputMode="numeric"
                  value={form.bespokeRegular}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, bespokeRegular: e.target.value }))
                  }
                  placeholder="e.g. 42000"
                  className="w-full h-11 px-3 rounded-md bg-white border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#102E70]"
                />
              </div>
              <div>
                <label
                  htmlFor="new-bs-disc"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Discounted Price (₦)
                </label>
                <input
                  id="new-bs-disc"
                  type="text"
                  inputMode="numeric"
                  value={form.bespokeDiscount}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, bespokeDiscount: e.target.value }))
                  }
                  placeholder="Optional"
                  className="w-full h-11 px-3 rounded-md bg-white border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#102E70]"
                />
              </div>
            </div>
            {bsInvalidDiscount && (
              <p className="text-xs text-red-700">
                Discounted price must be lower than regular price.
              </p>
            )}
          </div>
        </div>
      </div>

      {formError && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {editingProduct && (
          <button
            type="button"
            onClick={onCancelEdit}
            disabled={submitting}
            className="px-5 py-3 min-h-[46px] rounded-md border border-slate-200 text-sm font-medium text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting || compressingPhoto}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
        >
          <Plus className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
          <span>
            {submitting
              ? 'Publishing...'
              : editingProduct
              ? 'Save Product Changes'
              : 'Publish New Product'}
          </span>
        </button>
      </div>
    </form>
  );
}

const ORDER_STATUS_OPTIONS: Array<{ value: OrderStatus; label: string }> = [
  { value: 'new', label: 'New Order' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'in-production', label: 'In Production' },
  { value: 'completed', label: 'Completed / Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

function formatCustomerWhatsAppUrl(order: CustomerOrderRecord): string | null {
  const digits = order.phone.replace(/[^\d]/g, '');
  if (digits.length < 7) return null;
  let normalized = digits;
  if (digits.startsWith('0') && digits.length === 11) {
    normalized = `234${digits.slice(1)}`;
  } else if (digits.startsWith('2340') && digits.length === 14) {
    normalized = `234${digits.slice(4)}`;
  }
  const msg = [
    `Hello ${order.customerName}, this is ${BRAND_CONTACT.handlerName} from ${BRAND_CONTACT.brandName}.`,
    `We received your order ${order.orderId} (${order.itemCount} ${
      order.itemCount === 1 ? 'pair' : 'pairs'
    }${
      order.subtotalNGN !== null ? `, subtotal ${formatNGN(order.subtotalNGN)}` : ''
    }).`,
    'Let us confirm your delivery details and timeline.',
  ].join(' ');
  return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`;
}

function CustomerOrderCard({ order }: { order: CustomerOrderRecord }) {
  const { updateOrderStatus, deleteOrder } = useStore();
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const customerWaUrl = formatCustomerWhatsAppUrl(order);

  const handleStatusChange = async (nextStatus: OrderStatus) => {
    setActionError(null);
    setUpdatingStatus(true);
    try {
      await updateOrderStatus(order.orderId, nextStatus);
    } catch (err) {
      setActionError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Unable to update order status right now.'
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDeleteOrder = async () => {
    setActionError(null);
    setDeleting(true);
    try {
      await deleteOrder(order.orderId);
    } catch (err) {
      setActionError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Unable to delete order right now.'
      );
      setDeleting(false);
    }
  };

  return (
    <article className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#102E70] tabular-nums">
              {order.orderId}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-slate-500">{order.createdAtLabel}</span>
            {order.status === 'new' && (
              <>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs font-semibold text-[#96721F]">New</span>
              </>
            )}
          </div>
          <h2 className="mt-1 font-sans text-lg font-semibold text-[#0B1733]">
            {order.customerName}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor={`order-status-${order.orderId}`} className="text-xs font-medium text-slate-600">
            Status:
          </label>
          <select
            id={`order-status-${order.orderId}`}
            value={order.status}
            disabled={updatingStatus || deleting}
            onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
            className="h-10 px-3 rounded-md border border-slate-300 bg-white text-xs font-semibold text-[#0B1733] focus:outline-none focus:border-[#102E70] disabled:opacity-60"
          >
            {ORDER_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Customer Contact & Delivery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-md bg-[#F7F9FC] border border-slate-200 text-xs">
        <div className="space-y-1.5">
          <p className="font-semibold uppercase tracking-wider text-[#102E70]">
            Customer Contact
          </p>
          <p className="text-sm font-medium text-[#0B1733] tabular-nums flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-[#96721F] shrink-0" aria-hidden="true" />
            <a href={`tel:${order.phone}`} className="hover:text-[#102E70] underline-offset-2 hover:underline">
              {order.phone}
            </a>
          </p>
          {order.email && <p className="text-slate-600 break-all">{order.email}</p>}
        </div>

        <div className="space-y-1.5">
          <p className="font-semibold uppercase tracking-wider text-[#102E70]">
            Delivery Destination
          </p>
          <p className="text-sm font-medium text-[#0B1733] flex items-start gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#96721F] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{order.locationNote}</span>
          </p>
          <p className="text-slate-600 leading-relaxed">{order.address}</p>
        </div>
      </div>

      {/* Ordered Pairs */}
      <div className="border border-slate-200 rounded-md divide-y divide-slate-100">
        {order.items.map((item, idx) => (
          <div
            key={`${order.orderId}-item-${idx}`}
            className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
          >
            <div>
              <p className="font-semibold text-[#0B1733]">
                {item.productName}{' '}
                <span className="font-normal text-slate-500">× {item.quantity}</span>
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                EU {item.selectedSize} · {item.selectedLeather} ·{' '}
                {item.orderMode === 'bespoke' ? 'Bespoke Custom Fit' : 'Ready-Made'}
              </p>
              {item.bespokeSummary && (
                <p className="text-xs text-[#96721F] mt-0.5">{item.bespokeSummary}</p>
              )}
            </div>
            <span className="font-semibold text-[#0B1733] tabular-nums shrink-0">
              {item.lineTotalNGN !== null ? formatNGN(item.lineTotalNGN) : 'Price on inquiry'}
            </span>
          </div>
        ))}

        <div className="p-3.5 bg-slate-50 flex items-center justify-between text-sm font-semibold">
          <span className="text-slate-700">
            Total ({order.itemCount} {order.itemCount === 1 ? 'pair' : 'pairs'})
          </span>
          <span className="text-[#102E70] tabular-nums">
            {order.subtotalNGN !== null ? formatNGN(order.subtotalNGN) : 'Confirm price with customer'}
          </span>
        </div>
      </div>

      {actionError && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {actionError}
        </p>
      )}

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            disabled={deleting || updatingStatus}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:text-red-800 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete Order</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDeleteOrder}
              disabled={deleting}
              className="px-3 py-1.5 rounded bg-red-700 hover:bg-red-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {deleting ? 'Deleting...' : 'Confirm Delete'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
              className="px-2.5 py-1.5 rounded border border-slate-200 text-xs text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {customerWaUrl && (
            <a
              href={customerWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-xs font-semibold transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
              <span>Message Customer on WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function PriceManagerView() {
  const {
    products,
    customProductCount,
    orders,
    newOrdersCount,
    user,
    authReady,
    isAdminUser,
    cloudSynced,
    authError,
    signInWithGoogle,
    signOutUser,
    navigateTo,
    openProduct,
    resetAllPrices,
    exportCatalogOverrides,
    importCatalogOverrides,
  } = useStore();

  const [adminTab, setAdminTab] = useState<'manage' | 'add' | 'orders'>('manage');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [filter, setFilter] = useState<'all' | 'custom' | 'men' | 'women' | 'review'>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [statusNotice, setStatusNotice] = useState<{
    message: string;
    productId?: string;
  } | null>(null);

  const visibleOrders = orders.filter((order) =>
    orderStatusFilter === 'all' ? true : order.status === orderStatusFilter
  );

  const visibleProducts = products.filter((p) => {
    if (filter === 'custom') return Boolean(p.isCustom);
    if (filter === 'men') return p.gender === 'men';
    if (filter === 'women') return p.gender === 'women';
    if (filter === 'review') return Boolean(p.categoryNeedsReview);
    return true;
  });

  const handleDownloadBackup = () => {
    const data = exportCatalogOverrides();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bella-footwears-prices.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const ok = await importCatalogOverrides(String(reader.result || ''));
      setStatusNotice({
        message: ok ? 'Price configuration imported and published.' : 'Invalid JSON price file.',
      });
      setTimeout(() => setStatusNotice(null), 3500);
    };
    reader.readAsText(file);
  };

  const handleStartEditDetails = (product: Product) => {
    setEditingProduct(product);
    setAdminTab('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProductPublished = (name: string, wasEdit: boolean, productId?: string) => {
    setEditingProduct(null);
    setAdminTab('manage');
    setStatusNotice({
      message: wasEdit
        ? `Updated "${name}" across your live storefront.`
        : `Published "${name}" live to your storefront!`,
      ...(productId ? { productId } : {}),
    });
  };

  return (
    <section className="py-10 sm:py-14 bg-[#F7F9FC] min-h-[80vh]">
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <button
          type="button"
          onClick={() => navigateTo({ view: 'home' })}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-[#102E70] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Storefront</span>
        </button>

        <div className="pb-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#96721F]">
              Store Admin Portal
            </p>
            <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#0B1733]">
              Manage Products &amp; Prices
            </h1>
            <p className="mt-2 text-sm text-slate-600 max-w-2xl">
              Add new footwear pairs with photos, update Naira (₦) Ready-Made or Bespoke prices,
              and manage discounts live across desktop and Android.
            </p>
          </div>

          {user && (
            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right">
                <p className="text-xs font-semibold text-[#0B1733]">{user.email}</p>
                <p className="text-[11px] text-slate-500">
                  {isAdminUser ? 'Verified Store Owner' : 'Not authorized as admin'}
                </p>
              </div>
              <button
                type="button"
                onClick={signOutUser}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md bg-white border border-slate-200 hover:border-[#102E70] text-xs font-medium text-[#0B1733] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Auth Gate: Owner Sign-In or Permission Status */}
        {!authReady ? (
          <div className="p-8 rounded-lg bg-white border border-slate-200 text-center text-sm text-slate-600">
            Checking store administrator session...
          </div>
        ) : !user ? (
          <div className="p-8 sm:p-10 rounded-lg bg-white border border-slate-200 max-w-xl space-y-5">
            <div className="flex items-center gap-3 text-[#102E70]">
              <Lock className="h-5 w-5 text-[#96721F]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold text-[#0B1733]">
                Store Owner Sign-In Required
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your products and prices are stored securely in Firebase Firestore so all shoppers
              see updates immediately. Sign in with your verified Google account to add products or
              edit prices from your phone or computer.
            </p>
            {authError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {authError}
              </p>
            )}
            <button
              type="button"
              onClick={signInWithGoogle}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Sign in with Google</span>
            </button>
          </div>
        ) : !isAdminUser ? (
          <div className="p-8 rounded-lg bg-white border border-red-200 max-w-xl space-y-4">
            <div className="flex items-center gap-2.5 text-red-700">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold">
                Administrator Access Required
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              You are signed in as <strong className="text-[#0B1733]">{user.email}</strong>, which
              does not have permission to manage BELLA FOOTWEARS products or prices. Please sign out
              and sign in with the store owner Google account.
            </p>
            <button
              type="button"
              onClick={signOutUser}
              className="px-5 py-2.5 min-h-[44px] rounded-md bg-[#102E70] text-white text-sm font-medium cursor-pointer"
            >
              Switch Google Account
            </button>
          </div>
        ) : (
          <>
            {/* Live Sync Confirmation Banner */}
            <div className="p-4 rounded-lg bg-[#F5F7FC] border border-[#102E70]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CloudCheck className="h-5 w-5 text-[#102E70] shrink-0" aria-hidden="true" />
                <p className="text-xs sm:text-sm text-slate-700">
                  <strong className="text-[#0B1733]">
                    {cloudSynced ? 'Connected to Firebase Firestore.' : 'Syncing with Firestore...'}
                  </strong>{' '}
                  New products, price updates, and incoming customer orders sync live.
                </p>
              </div>
              {newOrdersCount > 0 && adminTab !== 'orders' && (
                <button
                  type="button"
                  onClick={() => setAdminTab('orders')}
                  className="px-3.5 py-2 min-h-[38px] rounded-md bg-[#102E70] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View {newOrdersCount} New {newOrdersCount === 1 ? 'Order' : 'Orders'}
                </button>
              )}
            </div>

            {/* Primary Admin Mode Tabs */}
            <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setAdminTab('orders');
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  adminTab === 'orders'
                    ? 'bg-[#102E70] text-white'
                    : 'text-slate-600 hover:text-[#102E70]'
                }`}
              >
                <Inbox className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
                <span>
                  Customer Orders ({orders.length})
                  {newOrdersCount > 0 ? ` · ${newOrdersCount} new` : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setAdminTab('manage');
                }}
                className={`px-4 py-2.5 min-h-[42px] rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  adminTab === 'manage'
                    ? 'bg-[#102E70] text-white'
                    : 'text-slate-600 hover:text-[#102E70]'
                }`}
              >
                Manage Prices &amp; Products ({products.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setAdminTab('add');
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  adminTab === 'add'
                    ? 'bg-[#102E70] text-white'
                    : 'text-slate-600 hover:text-[#102E70]'
                }`}
              >
                <Plus className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
                <span>{editingProduct ? 'Edit Product Details' : 'Add New Product'}</span>
              </button>
            </div>

            {statusNotice && (
              <div className="p-4 rounded-lg bg-white border border-[#C59B38]/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#102E70]">
                  <Check className="h-4 w-4 text-[#96721F]" aria-hidden="true" />
                  <span>{statusNotice.message}</span>
                </div>
                {statusNotice.productId && (
                  <button
                    type="button"
                    onClick={() => openProduct(statusNotice.productId!)}
                    className="px-3.5 py-1.5 rounded border border-[#102E70] text-xs font-semibold text-[#102E70] hover:bg-[#F5F7FC] cursor-pointer"
                  >
                    View on Storefront
                  </button>
                )}
              </div>
            )}

            {adminTab === 'orders' ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-lg">
                    {[
                      { id: 'all', label: `All (${orders.length})` },
                      {
                        id: 'new',
                        label: `New (${orders.filter((o) => o.status === 'new').length})`,
                      },
                      { id: 'confirmed', label: 'Confirmed' },
                      { id: 'in-production', label: 'In Production' },
                      { id: 'completed', label: 'Completed' },
                    ].map((tab) => {
                      const active = orderStatusFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setOrderStatusFilter(tab.id as typeof orderStatusFilter)}
                          className={`px-3.5 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#102E70] text-white'
                              : 'text-slate-600 hover:text-[#102E70]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {visibleOrders.length > 0 ? (
                  <div className="space-y-4">
                    {visibleOrders.map((order) => (
                      <CustomerOrderCard key={order.orderId} order={order} />
                    ))}
                  </div>
                ) : (
                  <div className="p-10 rounded-lg bg-white border border-slate-200 text-center space-y-2">
                    <p className="font-display text-2xl font-semibold text-[#0B1733]">
                      {orders.length === 0
                        ? 'No Customer Orders Yet'
                        : 'No Orders Match This Status'}
                    </p>
                    <p className="text-sm text-slate-600 max-w-md mx-auto">
                      {orders.length === 0
                        ? 'Whenever a customer submits an order at checkout, it will appear here immediately with their phone number, address, sizes, and bespoke notes.'
                        : 'Select "All" above to view orders in other stages.'}
                    </p>
                  </div>
                )}
              </div>
            ) : adminTab === 'add' ? (
              <ProductCreatorForm
                key={editingProduct ? editingProduct.id : 'new-product-form'}
                editingProduct={editingProduct}
                onCancelEdit={() => {
                  setEditingProduct(null);
                  setAdminTab('manage');
                }}
                onPublished={handleProductPublished}
              />
            ) : (
              <>
                {/* Filter & Backup Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-lg">
                    {[
                      { id: 'all', label: `All (${products.length})` },
                      { id: 'custom', label: `Added (${customProductCount})` },
                      { id: 'men', label: 'Men' },
                      { id: 'women', label: 'Women' },
                      { id: 'review', label: 'Needs Review' },
                    ].map((tab) => {
                      const active = filter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setFilter(tab.id as typeof filter)}
                          className={`px-3.5 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#102E70] text-white'
                              : 'text-slate-600 hover:text-[#102E70]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadBackup}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md bg-white border border-slate-200 hover:border-[#102E70] text-xs font-medium text-[#0B1733] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Export JSON</span>
                    </button>

                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md bg-white border border-slate-200 hover:border-[#102E70] text-xs font-medium text-[#0B1733] cursor-pointer">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Import JSON</span>
                      <input
                        type="file"
                        accept="application/json"
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={async () => {
                        await resetAllPrices();
                        setStatusNotice({
                          message: 'All price overrides cleared from Firestore.',
                        });
                        setTimeout(() => setStatusNotice(null), 2500);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md bg-white border border-slate-200 hover:border-red-300 text-xs font-medium text-slate-600 hover:text-red-700 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset Prices</span>
                    </button>
                  </div>
                </div>

                {/* Product Price Editor List */}
                {visibleProducts.length > 0 ? (
                  <div className="space-y-4">
                    {visibleProducts.map((product) => (
                      <ProductPriceEditorCard
                        key={`${product.id}-${JSON.stringify(product.pricing)}-${product.gender}-${product.name}`}
                        product={product}
                        onEditDetails={handleStartEditDetails}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="p-10 rounded-lg bg-white border border-slate-200 text-center space-y-4">
                    <p className="font-display text-2xl font-semibold text-[#0B1733]">
                      No Products in This Filter Yet
                    </p>
                    <p className="text-sm text-slate-600">
                      {filter === 'custom'
                        ? 'You have not added any new custom footwear listings yet.'
                        : 'No products match the selected filter.'}
                    </p>
                    {filter === 'custom' && (
                      <button
                        type="button"
                        onClick={() => setAdminTab('add')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-md bg-[#102E70] text-white text-sm font-semibold cursor-pointer"
                      >
                        <Plus className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
                        <span>Add Your First New Product</span>
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
