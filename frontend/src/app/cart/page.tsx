'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';

export default function CartPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { cart, loading, updateQuantity, removeItem } = useCart();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="container mx-auto px-4 pt-28 pb-12">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-secondary-200 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (loading && !cart) {
    return (
      <div className="container mx-auto px-4 pt-28 pb-12">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-secondary-200 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen pt-28 pb-12 flex items-center justify-center">
        <div className="text-center">
          <div className="text-7xl mb-6">🛒</div>
          <h1 className="text-2xl font-display font-bold text-secondary-900 mb-4">Sepetiniz Boş</h1>
          <p className="text-secondary-500 mb-6">Henüz sepetinize ürün eklemediniz.</p>
          <Link href="/" className="btn-primary inline-flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Alışverişe Başla
          </Link>
        </div>
      </div>
    );
  }

  const shippingCost = cart.total >= 500 ? 0 : 29.90;
  const grandTotal = cart.total + shippingCost;

  return (
    <div className="min-h-screen pt-28 pb-12">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-display font-bold text-secondary-900 mb-8">
          Sepetim <span className="text-primary-600">({cart.itemCount} ürün)</span>
        </h1>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 p-4 card"
              >
                <div className="w-24 h-24 bg-secondary-100 rounded-xl overflow-hidden flex-shrink-0">
                  {item.variant.product.images[0] ? (
                    <img
                      src={`${process.env.NEXT_PUBLIC_API_URL}${item.variant.product.images[0].url}`}
                      alt={item.variant.product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-secondary-400 text-sm">
                      Resim Yok
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <Link
                    href={`/products/${item.variant.product.slug}`}
                    className="font-semibold text-secondary-800 hover:text-primary-600 transition-colors"
                  >
                    {item.variant.product.name}
                  </Link>
                  <p className="text-sm text-secondary-500 mt-1">
                    {[item.variant.size, item.variant.color]
                      .filter(Boolean)
                      .join(' - ')}
                  </p>
                  <p className="font-bold gradient-text mt-2">
                    {Number(item.variant.price).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                  </p>
                </div>

                <div className="flex flex-col items-end justify-between">
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-red-500 hover:text-red-700 text-sm font-medium flex items-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Kaldır
                  </button>

                  <div className="flex items-center bg-secondary-100 rounded-xl">
                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                      className="w-10 h-10 flex items-center justify-center text-secondary-600 hover:text-secondary-900 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                      </svg>
                    </button>
                    <span className="w-10 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                      disabled={item.quantity >= item.variant.stock}
                      className="w-10 h-10 flex items-center justify-center text-secondary-600 hover:text-secondary-900 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="card-gradient p-6 sticky top-28">
              <h2 className="text-xl font-semibold text-secondary-900 mb-6">Sipariş Özeti</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-secondary-500">Ara Toplam</span>
                  <span className="font-medium">{cart.total.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-secondary-500">Kargo</span>
                  <span className="font-medium">
                    {shippingCost === 0 ? (
                      <span className="text-green-600">Ücretsiz</span>
                    ) : (
                      `${shippingCost.toFixed(2)} ₺`
                    )}
                  </span>
                </div>
                {shippingCost > 0 && (
                  <div className="flex items-center gap-2 text-xs text-secondary-500 bg-secondary-100 p-2 rounded-lg">
                    <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    500₺ üzeri siparişlerde kargo ücretsiz!
                  </div>
                )}
              </div>

              <hr className="my-4 border-secondary-200" />

              <div className="flex justify-between items-center mb-6">
                <span className="font-semibold text-secondary-900">Toplam</span>
                <span className="text-2xl font-bold gradient-text">{grandTotal.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
              </div>

              <Link
                href="/checkout"
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                Siparişi Tamamla
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
