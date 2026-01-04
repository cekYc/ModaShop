import Link from 'next/link';
import { api } from '@/lib/api';

// Force dynamic rendering (no static cache)
export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  _count?: { products: number };
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  images: { url: string; alt: string }[];
  variants: { price: number; stock: number }[];
  category?: Category;
}

async function getCategories() {
  try {
    const res = await api.get('/categories');
    return res.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

async function getProducts() {
  try {
    const res = await api.get('/products?limit=8');
    return res.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    return { products: [], pagination: {} };
  }
}

// Category icons mapping
const categoryIcons: { [key: string]: string } = {
  'erkek': '👔',
  'kadin': '👗',
  'cocuk': '🧒',
  'aksesuar': '👜',
  'ayakkabi': '👟',
  'spor': '🏃',
  'default': '🛍️',
};

const getCategoryIcon = (slug: string) => {
  const key = Object.keys(categoryIcons).find(k => slug.toLowerCase().includes(k));
  return categoryIcons[key || 'default'];
};

// Gradient colors for categories
const categoryGradients = [
  'from-violet-500 to-purple-600',
  'from-blue-500 to-cyan-500',
  'from-pink-500 to-rose-500',
  'from-amber-500 to-orange-500',
  'from-emerald-500 to-teal-500',
  'from-indigo-500 to-blue-500',
];

export default async function HomePage() {
  const [categories, { products }] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 sm:pt-32 sm:pb-24 overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-200 dark:bg-primary-900/30 rounded-full filter blur-3xl opacity-30 animate-pulse-slow"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-200 dark:bg-accent-900/30 rounded-full filter blur-3xl opacity-30 animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
        </div>

        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 rounded-full text-sm font-medium mb-6 animate-fade-in">
              <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></span>
              Yeni Sezon Koleksiyonu
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-secondary-900 dark:text-white mb-6 animate-slide-up">
              Tarzını <span className="gradient-text">Keşfet</span>,<br />
              Farkını Yarat
            </h1>
            <p className="text-lg sm:text-xl text-secondary-500 dark:text-secondary-400 mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              En trend giyim ürünleri, uygun fiyatlarla ve hızlı teslimat ile kapınızda.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link href="#products" className="btn-primary inline-flex items-center justify-center gap-2">
                Alışverişe Başla
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link href="/categories" className="btn-secondary inline-flex items-center justify-center gap-2">
                Kategorileri Gör
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 sm:gap-8 max-w-2xl mx-auto mt-16">
            {[
              { value: '500+', label: 'Ürün' },
              { value: '50K+', label: 'Müşteri' },
              { value: '4.9', label: 'Puan' },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-2xl sm:text-3xl font-display font-bold gradient-text">{stat.value}</div>
                <div className="text-sm text-secondary-500 dark:text-secondary-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 sm:py-20 bg-white dark:bg-secondary-900">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <div>
              <h2 className="section-title">Kategoriler</h2>
              <p className="section-subtitle">İstediğiniz kategoride alışveriş yapın</p>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-semibold group"
            >
              Tümünü Gör
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {categories.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {categories.slice(0, 6).map((category: Category, index: number) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="group relative overflow-hidden rounded-2xl aspect-square"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${categoryGradients[index % categoryGradients.length]} opacity-90 group-hover:opacity-100 transition-opacity`}></div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-4">
                    <span className="text-4xl sm:text-5xl mb-3 group-hover:scale-110 transition-transform">
                      {getCategoryIcon(category.slug)}
                    </span>
                    <h3 className="font-semibold text-lg text-center">{category.name}</h3>
                    {category._count && (
                      <span className="text-sm opacity-80">{category._count.products} ürün</span>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors"></div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📦</div>
              <p className="text-secondary-500 dark:text-secondary-400">Henüz kategori eklenmemiş.</p>
            </div>
          )}
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-16 sm:py-20 bg-secondary-50 dark:bg-secondary-800/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <div>
              <h2 className="section-title">Öne Çıkan Ürünler</h2>
              <p className="section-subtitle">En çok tercih edilen ürünlerimiz</p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-semibold group"
            >
              Tüm Ürünler
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product: Product, index: number) => {
                const minPrice = product.variants.length > 0
                  ? Math.min(...product.variants.map((v) => Number(v.price)))
                  : 0;
                const hasStock = product.variants.some((v) => v.stock > 0);

                return (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    className="group animate-slide-up"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="card">
                      <div className="aspect-[4/5] relative overflow-hidden bg-secondary-100 dark:bg-secondary-700">
                        {product.images[0] ? (
                          <img
                            src={`${process.env.NEXT_PUBLIC_API_URL}${product.images[0].url}`}
                            alt={product.images[0].alt || product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-secondary-300 dark:text-secondary-500">
                            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}

                        {/* Stock Badge */}
                        {!hasStock && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                            <span className="bg-white dark:bg-secondary-800 text-secondary-800 dark:text-white px-4 py-2 rounded-full font-semibold text-sm">
                              Tükendi
                            </span>
                          </div>
                        )}

                        {/* Quick View Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                          <span className="bg-white dark:bg-secondary-800 text-secondary-800 dark:text-white px-6 py-2.5 rounded-full font-semibold text-sm transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                            Ürünü İncele
                          </span>
                        </div>

                        {/* Category Badge */}
                        {product.category && (
                          <div className="absolute top-3 left-3">
                            <span className="badge-primary text-xs">
                              {product.category.name}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-4">
                        <h3 className="font-semibold text-secondary-800 group-hover:text-primary-600 transition-colors line-clamp-1">
                          {product.name}
                        </h3>
                        <div className="flex items-center justify-between mt-2">
                          <p className="text-xl font-bold gradient-text">
                            {minPrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                          </p>
                          {hasStock && (
                            <span className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/50 px-2 py-1 rounded-full">
                              Stokta
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🛒</div>
              <h3 className="text-xl font-semibold text-secondary-700 dark:text-secondary-200 mb-2">Henüz ürün yok</h3>
              <p className="text-secondary-500 dark:text-secondary-400">Yakında yeni ürünler eklenecek!</p>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-primary-900 to-secondary-900 text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                ),
                title: 'Ücretsiz Kargo',
                description: '200₺ üzeri siparişlerde',
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                ),
                title: 'Kolay İade',
                description: '14 gün içinde ücretsiz',
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                ),
                title: 'Güvenli Ödeme',
                description: '256-bit SSL şifreleme',
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                ),
                title: '7/24 Destek',
                description: 'Her zaman yanınızdayız',
              },
            ].map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-white/10 rounded-2xl flex items-center justify-center">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-white/70 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center card-gradient p-8 sm:p-12">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-secondary-900 mb-4">
              Fırsatları Kaçırma!
            </h2>
            <p className="text-secondary-500 mb-6">
              E-bültenimize abone olun, özel indirimlerden ve yeni ürünlerden ilk siz haberdar olun.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="E-posta adresiniz"
                className="input-modern flex-1"
              />
              <button type="submit" className="btn-primary whitespace-nowrap">
                Abone Ol
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <span className="text-xl font-display font-bold">ModaShop</span>
              </div>
              <p className="text-secondary-400 text-sm">
                Modanın adresi. En trend ürünler, en uygun fiyatlarla.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Hızlı Linkler</h4>
              <ul className="space-y-2 text-secondary-400 text-sm">
                <li><Link href="/" className="hover:text-white transition-colors">Ana Sayfa</Link></li>
                <li><Link href="/categories" className="hover:text-white transition-colors">Kategoriler</Link></li>
                <li><Link href="/orders" className="hover:text-white transition-colors">Siparişlerim</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Destek</h4>
              <ul className="space-y-2 text-secondary-400 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">S.S.S.</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Kargo & Teslimat</a></li>
                <li><a href="#" className="hover:text-white transition-colors">İade & Değişim</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">İletişim</h4>
              <ul className="space-y-2 text-secondary-400 text-sm">
                <li>info@modashop.com</li>
                <li>0850 123 45 67</li>
                <li>İstanbul, Türkiye</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-secondary-800 pt-8 text-center text-secondary-400 text-sm">
            <p>&copy; 2026 ModaShop. Tüm hakları saklıdır.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
