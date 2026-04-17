"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

// Inline URL builder — avoids importing the Node-only Cloudinary SDK in a client component
function getProductImageUrl(publicId: string, opts: { width?: number; height?: number } = {}) {
  const { width = 800, height = 800 } = opts;
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  return `https://res.cloudinary.com/${cloud}/image/upload/c_fill,w_${width},h_${height},q_auto,f_webp/${publicId}`;
}

interface Category {
  id: string;
  name: string;
}

interface ProductInitialData {
  id: string;
  name: string;
  tagline: string;
  description: string;
  howToUse: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  categoryId: string;
  isActive: boolean;
  isFeatured: boolean;
  hydratingScore: number;
  antiAgingScore: number;
  brighteningScore: number;
  acneScore: number;
  darkSpotScore: number;
  sensitivityScore: number;
  hasFragrance: boolean;
  hasRetinol: boolean;
  hasNutOils: boolean;
  hasAcids: boolean;
  primaryImagePublicId?: string | null;
}

interface Props {
  categories: Category[];
  initialData?: ProductInitialData;
}

export default function ProductForm({ categories, initialData }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    tagline: initialData?.tagline ?? "",
    description: initialData?.description ?? "",
    howToUse: initialData?.howToUse ?? "",
    price: initialData?.price ?? 0,
    compareAtPrice: initialData?.compareAtPrice ?? "",
    stock: initialData?.stock ?? 100,
    categoryId: initialData?.categoryId ?? (categories[0]?.id ?? ""),
    isActive: initialData?.isActive ?? true,
    isFeatured: initialData?.isFeatured ?? false,
    hydratingScore: initialData?.hydratingScore ?? 0,
    antiAgingScore: initialData?.antiAgingScore ?? 0,
    brighteningScore: initialData?.brighteningScore ?? 0,
    acneScore: initialData?.acneScore ?? 0,
    darkSpotScore: initialData?.darkSpotScore ?? 0,
    sensitivityScore: initialData?.sensitivityScore ?? 0,
    hasFragrance: initialData?.hasFragrance ?? false,
    hasRetinol: initialData?.hasRetinol ?? false,
    hasNutOils: initialData?.hasNutOils ?? false,
    hasAcids: initialData?.hasAcids ?? false,
    imagePublicId: initialData?.primaryImagePublicId ?? "",
  });

  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!initialData;

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const target = e.target;
    const value =
      target instanceof HTMLInputElement && target.type === "checkbox"
        ? target.checked
        : target.value;
    setForm((prev) => ({ ...prev, [target.name]: value }));
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Upload failed");
      }

      const { publicId } = await res.json();
      setForm((prev) => ({ ...prev, imagePublicId: publicId }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      ...form,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice !== "" ? Number(form.compareAtPrice) : null,
      stock: Number(form.stock),
      hydratingScore: Number(form.hydratingScore),
      antiAgingScore: Number(form.antiAgingScore),
      brighteningScore: Number(form.brighteningScore),
      acneScore: Number(form.acneScore),
      darkSpotScore: Number(form.darkSpotScore),
      sensitivityScore: Number(form.sensitivityScore),
      imagePublicId: form.imagePublicId || undefined,
    };

    try {
      const url = isEditing
        ? `/api/admin/products/${initialData.id}`
        : "/api/admin/products";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to save product");
      }

      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "border border-gray-300 rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:border-[#4A2942]";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";
  const scoreInputClass =
    "border border-gray-300 rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:border-[#4A2942]";

  const currentImageUrl =
    form.imagePublicId
      ? getProductImageUrl(form.imagePublicId, { width: 200, height: 200 })
      : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Basic info */}
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Basic Information</h2>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Name *</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="Product name"
              />
            </div>
            <div>
              <label className={labelClass}>Tagline *</label>
              <input
                type="text"
                name="tagline"
                value={form.tagline}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="Short tagline"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Description *</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={4}
              className={inputClass}
              placeholder="Full product description"
            />
          </div>

          <div>
            <label className={labelClass}>How to Use *</label>
            <textarea
              name="howToUse"
              value={form.howToUse}
              onChange={handleChange}
              required
              rows={3}
              className={inputClass}
              placeholder="Usage instructions"
            />
          </div>
        </div>
      </div>

      {/* Pricing & inventory */}
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Pricing & Inventory</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Price (₹) *</label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Compare At Price (₹)</label>
            <input
              type="number"
              name="compareAtPrice"
              value={form.compareAtPrice}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={inputClass}
              placeholder="Optional"
            />
          </div>
          <div>
            <label className={labelClass}>Stock *</label>
            <input
              type="number"
              name="stock"
              value={form.stock}
              onChange={handleChange}
              required
              min="0"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Category & status */}
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Category & Status</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Category *</label>
            <select
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              required
              className={inputClass}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col justify-end gap-3 pb-0.5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="w-4 h-4 accent-[#4A2942]"
              />
              <span className="text-sm text-gray-700">Active (visible on site)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="isFeatured"
                checked={form.isFeatured}
                onChange={handleChange}
                className="w-4 h-4 accent-[#4A2942]"
              />
              <span className="text-sm text-gray-700">Featured product</span>
            </label>
          </div>
        </div>
      </div>

      {/* Primary image */}
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Primary Image</h2>
        <div className="flex gap-6 items-start">
          {currentImageUrl ? (
            <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-gray-100 shrink-0">
              <Image
                src={currentImageUrl}
                alt="Product image preview"
                fill
                className="object-cover"
                sizes="96px"
              />
            </div>
          ) : (
            <div className="w-24 h-24 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs shrink-0">
              No image
            </div>
          )}
          <div className="flex-1 space-y-3">
            <div>
              <label className={labelClass}>Cloudinary Public ID</label>
              <input
                type="text"
                name="imagePublicId"
                value={form.imagePublicId}
                onChange={handleChange}
                className={inputClass}
                placeholder="yougirl/products/example-image-id"
              />
              <p className="text-xs text-gray-400 mt-1">
                Paste a Cloudinary public ID directly, or upload a file below.
              </p>
            </div>
            <div>
              <label className={labelClass}>Upload file</label>
              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadLoading}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                >
                  {uploadLoading ? "Uploading..." : "Choose file"}
                </button>
                {uploadLoading && (
                  <span className="text-xs text-gray-500">Uploading to Cloudinary...</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Skin scores */}
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-1">Skin Scores (0–10)</h2>
        <p className="text-xs text-gray-500 mb-4">
          Used for quiz recommendations. Higher = better match for that concern.
        </p>
        <div className="grid grid-cols-3 gap-4">
          {(
            [
              { name: "hydratingScore", label: "Hydrating" },
              { name: "antiAgingScore", label: "Anti-Aging" },
              { name: "brighteningScore", label: "Brightening" },
              { name: "acneScore", label: "Acne" },
              { name: "darkSpotScore", label: "Dark Spot" },
              { name: "sensitivityScore", label: "Sensitivity" },
            ] as const
          ).map(({ name, label }) => (
            <div key={name}>
              <label className={labelClass}>{label}</label>
              <input
                type="number"
                name={name}
                value={form[name]}
                onChange={handleChange}
                min="0"
                max="10"
                className={scoreInputClass}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Allergy flags */}
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Allergy Flags</h2>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              { name: "hasFragrance", label: "Contains Fragrance" },
              { name: "hasRetinol", label: "Contains Retinol" },
              { name: "hasNutOils", label: "Contains Nut Oils" },
              { name: "hasAcids", label: "Contains Acids" },
            ] as const
          ).map(({ name, label }) => (
            <label key={name} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name={name}
                checked={form[name]}
                onChange={handleChange}
                className="w-4 h-4 accent-[#4A2942]"
              />
              <span className="text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center gap-4 pb-8">
        <button
          type="submit"
          disabled={loading}
          className="bg-[#4A2942] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#4A2942]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Saving..." : isEditing ? "Update Product" : "Create Product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
