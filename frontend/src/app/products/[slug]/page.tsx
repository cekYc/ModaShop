'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';

interface Variant {
  id: string;
  sku: string;
  size: string;
  color: string;
  price: number;
  stock: number;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: {
    id: string;
    name: string;
    slug: string;
    parent?: { name: string; slug: string };
  };
  images: { id: string; url: string; alt: string }[];
  variants: Variant[];
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${params.slug}`);
        setProduct(response.data);
        if (response.data.variants.length > 0) {
          setSelectedVariant(response.data.variants[0]);
        }
        if (response.data.images.length > 0) {
          setSelectedImage(response.data.images[0].url);
        }
      } catch (error) {
        console.error('Failed to fetch product:', error);
      } finally {
        setLoading(false);
      }
    };

    if (params.slug) {
      fetchProduct();
    }
  }, [params.slug]);

  const handleAddToCart = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    if (!selectedVariant) {
      setMessage('Lütfen bir varyant seçin');
      return;
    }

    if (selectedVariant.stock < quantity) {
      setMessage('Yetersiz stok');
      return;
    }

    try {
      setAddingToCart(true);
      await addToCart(selectedVariant.id, quantity);
      setMessage('Ürün sepete eklendi!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Bir hata oluştu');
    } finally {
      setAddingToCart(false);
    }
  };

  const sizes = [...new Set(product?.variants.map((v) => v.size).filter(Boolean))];
  const colors = [...new Set(product?.variants.map((v) => v.color).filter(Boolean))];

  const findVariant = (size?: string, color?: string) => {
    return product?.variants.find(
      (v) =>
        (!size || v.size === size) &&
        (!color || v.color === color)
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-28 pb-12">
        <div className="container mx-auto px-4">
          <div className="animate-pulse">
            <div className="grid lg:grid-cols-2 gap-12">
              <div className="space-y-4">
                <div className="aspect-[4/5] bg-secondary-200 rounded-2xl"></div>
                <div className="grid grid-cols-4 gap-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="aspect-square bg-secondary-200 rounded-xl"></div>
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                <div className="h-4 bg-secondary-200 rounded w-1/3"></div>
                <div className="h-10 bg-secondary-200 rounded w-3/4"></div>
                <div className="h-8 bg-secondary-200 rounded w-1/4"></div>
                <div className="h-24 bg-secondary-200 rounded"></div>
                <div className="h-12 bg-secondary-200 rounded w-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-28 pb-12 flex items-center justify-center">
        <div className="text-center">
          <div className="text-7xl mb-6">😕</div>
          <h1 className="text-2xl font-bold text-secondary-900 mb-4">Ürün bulunamadı</h1>
          <Link href="/" className="btn-primary inline-flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-12">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-secondary-500 mb-8">
          <Link href="/" className="hover:text-primary-600 transition-colors">Ana Sayfa</Link>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          {product.category.parent && (
            <>
              <span className="text-secondary-500">{product.category.parent.name}</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </>
          )}
          <Link href={`/categories/${product.category.slug}`} className="hover:text-primary-600 transition-colors">
            {product.category.name}
          </Link>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-secondary-800">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Images */}
          <div className="space-y-4">
            <div className="aspect-[4/5] bg-secondary-100 rounded-2xl overflow-hidden relative group">
              {selectedImage ? (
                <img
                  src={`${process.env.NEXT_PUBLIC_API_URL}${selectedImage}`}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-secondary-300">
                  <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((image) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImage(image.url)}
                    className={`aspect-square bg-secondary-100 rounded-xl overflow-hidden transition-all duration-200 ${
                      selectedImage === image.url 
                        ? 'ring-2 ring-primary-500 ring-offset-2' 
                        : 'hover:ring-2 hover:ring-secondary-300 hover:ring-offset-2'
                    }`}
                  >
                    <img
                      src={`${process.env.NEXT_PUBLIC_API_URL}${image.url}`}
                      alt={image.alt || product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <Link 
                href={`/categories/${product.category.slug}`}
                className="badge-primary mb-3 inline-block"
              >
                {product.category.name}
              </Link>
              <h1 className="text-3xl md:text-4xl font-display font-bold text-secondary-900">
                {product.name}
              </h1>
            </div>

            {selectedVariant && (
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold gradient-text">
                  {Number(selectedVariant.price).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                </span>
              </div>
            )}

            {product.description && (
              <p className="text-secondary-600 leading-relaxed">{product.description}</p>
            )}

            {/* Divider */}
            <div className="border-t border-secondary-200"></div>

            {/* Size Selection */}
            {sizes.length > 0 && (
              <div>
                <label className="block text-sm font-semibold text-secondary-800 mb-3">
                  Beden Seçin
                </label>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => {
                    const variant = findVariant(size as string, selectedVariant?.color);
                    const isAvailable = variant && variant.stock > 0;
                    const isSelected = selectedVariant?.size === size;

                    return (
                      <button
                        key={size}
                        onClick={() => {
                          const newVariant = findVariant(size as string, selectedVariant?.color);
                          if (newVariant) setSelectedVariant(newVariant);
                        }}
                        disabled={!isAvailable}
                        className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                          isSelected
                            ? 'bg-primary-600 text-white shadow-md'
                            : isAvailable
                            ? 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
                            : 'bg-secondary-50 text-secondary-300 cursor-not-allowed line-through'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Color Selection */}
            {colors.length > 0 && (
              <div>
                <label className="block text-sm font-semibold text-secondary-800 mb-3">
                  Renk Seçin
                </label>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => {
                    const variant = findVariant(selectedVariant?.size, color as string);
                    const isAvailable = variant && variant.stock > 0;
                    const isSelected = selectedVariant?.color === color;

                    return (
                      <button
                        key={color}
                        onClick={() => {
                          const newVariant = findVariant(selectedVariant?.size, color as string);
                          if (newVariant) setSelectedVariant(newVariant);
                        }}
                        disabled={!isAvailable}
                        className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                          isSelected
                            ? 'bg-primary-600 text-white shadow-md'
                            : isAvailable
                            ? 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
                            : 'bg-secondary-50 text-secondary-300 cursor-not-allowed line-through'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Stock Info */}
            {selectedVariant && (
              <div className="flex items-center gap-2">
                {selectedVariant.stock > 0 ? (
                  <>
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    <span className="text-sm text-green-600 font-medium">
                      Stokta: {selectedVariant.stock} adet
                    </span>
                  </>
                ) : (
                  <>
                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                    <span className="text-sm text-red-600 font-medium">Stokta yok</span>
                  </>
                )}
              </div>
            )}

            {/* Quantity */}
            <div>
              <label className="block text-sm font-semibold text-secondary-800 mb-3">
                Adet
              </label>
              <div className="inline-flex items-center bg-secondary-100 rounded-xl">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-12 h-12 flex items-center justify-center text-secondary-600 hover:text-secondary-900 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                  </svg>
                </button>
                <span className="w-16 text-center font-semibold text-secondary-800">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(selectedVariant?.stock || 1, q + 1)
                    )
                  }
                  className="w-12 h-12 flex items-center justify-center text-secondary-600 hover:text-secondary-900 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Message */}
            {message && (
              <div
                className={`flex items-center gap-3 p-4 rounded-xl ${
                  message.includes('eklendi')
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {message.includes('eklendi') ? (
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
                {message}
              </div>
            )}

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={
                addingToCart || !selectedVariant || selectedVariant.stock === 0
              }
              className="w-full py-4 px-6 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold rounded-xl 
                       hover:from-primary-700 hover:to-primary-800 disabled:opacity-50 disabled:cursor-not-allowed 
                       transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
            >
              {addingToCart ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Ekleniyor...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Sepete Ekle
                </>
              )}
            </button>

            {/* Additional Info */}
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="flex items-center gap-3 text-secondary-600">
                <div className="w-10 h-10 bg-secondary-100 rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                </div>
                <span className="text-sm">Ücretsiz Kargo</span>
              </div>
              <div className="flex items-center gap-3 text-secondary-600">
                <div className="w-10 h-10 bg-secondary-100 rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <span className="text-sm">Kolay İade</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
