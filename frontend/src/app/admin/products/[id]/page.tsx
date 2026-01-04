'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Variant {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  price: number;
  stock: number;
  isActive: boolean;
}

interface ProductImage {
  id: string;
  url: string;
  alt: string;
  order: number;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  isActive: boolean;
  variants: Variant[];
  images: ProductImage[];
}

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    categoryId: '',
    isActive: true,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productRes, categoriesRes] = await Promise.all([
          api.get(`/admin/products/${params.id}`),
          api.get('/admin/categories'),
        ]);

        const prod = productRes.data;
        setProduct(prod);
        setFormData({
          name: prod.name,
          slug: prod.slug,
          description: prod.description || '',
          categoryId: prod.categoryId,
          isActive: prod.isActive,
        });

        const flatCategories: Category[] = [];
        categoriesRes.data.forEach((cat: any) => {
          flatCategories.push(cat);
          if (cat.children) {
            cat.children.forEach((child: any) => {
              flatCategories.push({ ...child, name: `${cat.name} > ${child.name}` });
            });
          }
        });
        setCategories(flatCategories);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        router.push('/admin/products');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchData();
    }
  }, [params.id, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      await api.put(`/admin/products/${params.id}`, formData);
      router.push('/admin/products');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Bir hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateVariant = async (variant: Variant) => {
    try {
      await api.put(`/admin/variants/${variant.id}`, {
        price: variant.price,
        stock: variant.stock,
        isActive: variant.isActive,
      });
      alert('Varyant güncellendi');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Güncelleme başarısız');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const uploadRes = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      await api.post(`/admin/products/${params.id}/images`, {
        url: uploadRes.data.url,
        alt: product?.name,
        order: (product?.images.length || 0) + 1,
      });

      // Refresh product
      const productRes = await api.get(`/admin/products/${params.id}`);
      setProduct(productRes.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Yükleme başarısız');
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!confirm('Bu resmi silmek istediğinizden emin misiniz?')) return;

    try {
      await api.delete(`/admin/images/${imageId}`);
      setProduct({
        ...product!,
        images: product!.images.filter((img) => img.id !== imageId),
      });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Silme başarısız');
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
        <div className="h-64 bg-gray-200 rounded"></div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Ürün Düzenle</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <div className="bg-white rounded-lg shadow p-6 space-y-4">
              <h2 className="text-lg font-semibold">Ürün Bilgileri</h2>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Ürün Adı
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Slug
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({ ...formData, slug: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Kategori
                </label>
                <select
                  required
                  value={formData.categoryId}
                  onChange={(e) =>
                    setFormData({ ...formData, categoryId: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Açıklama
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={4}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                  Aktif
                </label>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  İptal
                </button>
              </div>
            </div>
          </form>

          {/* Variants */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Varyantlar</h2>

            <div className="space-y-4">
              {product.variants.map((variant) => (
                <div key={variant.id} className="p-4 bg-gray-50 rounded">
                  <div className="grid grid-cols-5 gap-4 items-end">
                    <div>
                      <label className="block text-xs font-medium text-gray-500">
                        SKU
                      </label>
                      <div className="mt-1 text-sm">{variant.sku}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500">
                        Beden / Renk
                      </label>
                      <div className="mt-1 text-sm">
                        {[variant.size, variant.color].filter(Boolean).join(' / ') ||
                          '-'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500">
                        Fiyat (₺)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={variant.price}
                        onChange={(e) => {
                          const newVariants = product.variants.map((v) =>
                            v.id === variant.id
                              ? { ...v, price: parseFloat(e.target.value) }
                              : v
                          );
                          setProduct({ ...product, variants: newVariants });
                        }}
                        className="mt-1 block w-full px-2 py-1 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500">
                        Stok
                      </label>
                      <input
                        type="number"
                        value={variant.stock}
                        onChange={(e) => {
                          const newVariants = product.variants.map((v) =>
                            v.id === variant.id
                              ? { ...v, stock: parseInt(e.target.value) }
                              : v
                          );
                          setProduct({ ...product, variants: newVariants });
                        }}
                        className="mt-1 block w-full px-2 py-1 border border-gray-300 rounded text-sm"
                      />
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => handleUpdateVariant(variant)}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Güncelle
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-6 sticky top-4">
            <h2 className="text-lg font-semibold mb-4">Resimler</h2>

            <div className="space-y-4">
              {product.images.map((image) => (
                <div key={image.id} className="relative group">
                  <img
                    src={`${process.env.NEXT_PUBLIC_API_URL}${image.url}`}
                    alt={image.alt}
                    className="w-full h-32 object-cover rounded"
                  />
                  <button
                    onClick={() => handleDeleteImage(image.id)}
                    className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ✕
                  </button>
                </div>
              ))}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-600 hover:border-blue-400 hover:text-blue-600"
              >
                + Resim Ekle
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
