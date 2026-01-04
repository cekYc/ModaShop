import Link from 'next/link';
import { api } from '@/lib/api';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  children?: Category[];
  parent?: Category;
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

async function getCategoryBySlug(slug: string) {
  try {
    const res = await api.get(`/categories/${slug}`);
    return res.data;
  } catch (error) {
    return null;
  }
}

async function getProductsByCategory(categoryId: string) {
  try {
    const res = await api.get(`/products?categoryId=${categoryId}`);
    return res.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    return { products: [], pagination: {} };
  }
}

// Kategori için örnek görsel URL'leri
const categoryImages: Record<string, string> = {
  'erkek-tisort': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=500&fit=crop',
  'erkek-pantolon': 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=500&fit=crop',
  'kadin-bluz': 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400&h=500&fit=crop',
  'kadin-elbise': 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=500&fit=crop',
  'tisort': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=500&fit=crop',
  'pantolon': 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=500&fit=crop',
  'bluz': 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400&h=500&fit=crop',
  'elbise': 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=500&fit=crop',
};

function getCategoryImage(slug: string): string {
  return categoryImages[slug] || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=500&fit=crop';
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const category = await getCategoryBySlug(params.slug);
  
  if (!category) {
    notFound();
  }

  const hasChildren = category.children && category.children.length > 0;

  // Sadece alt kategorilerde ürünleri getir
  let products: Product[] = [];
  if (!hasChildren) {
    const result = await getProductsByCategory(category.id);
    products = result.products || [];
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      {/* Header */}
      <section className="relative py-12 mb-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-primary-800"></div>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full"></div>
          <div className="absolute bottom-10 right-10 w-48 h-48 bg-white rounded-full"></div>
        </div>
        <div className="container mx-auto px-4 relative">
          <nav className="flex items-center gap-2 text-sm text-white/70 mb-6">
            <Link href="/" className="hover:text-white transition-colors">Ana Sayfa</Link>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <Link href="/categories" className="hover:text-white transition-colors">Kategoriler</Link>
            {category.parent && (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <Link href={`/categories/${category.parent.slug}`} className="hover:text-white transition-colors">
                  {category.parent.name}
                </Link>
              </>
            )}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-white">{category.name}</span>
          </nav>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-xl text-white/80 max-w-2xl">
              {category.description}
            </p>
          )}
          <div className="mt-6">
            <span className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm">
              {hasChildren ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  {category.children.length} alt kategori
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  {products.length} ürün bulundu
                </>
              )}
            </span>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4">
        {/* Alt Kategoriler Gösterimi */}
        {hasChildren ? (
          <div>
            <h2 className="text-2xl font-bold text-secondary-800 mb-6">Alt Kategoriler</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.children.map((child: Category, index: number) => (
                <Link
                  key={child.id}
                  href={`/categories/${child.slug}`}
                  className="group animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-lg">
                    <img
                      src={getCategoryImage(child.slug)}
                      alt={child.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                    <div className="absolute inset-0 flex flex-col items-center justify-end p-6 text-center">
                      <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-primary-300 transition-colors">
                        {child.name}
                      </h3>
                      <span className="inline-flex items-center gap-2 text-white/80 text-sm">
                        Ürünleri Keşfet
                        <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          /* Ürünler Gösterimi */
          products.length > 0 ? (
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
                      <div className="aspect-[4/5] relative overflow-hidden bg-secondary-100">
                        {product.images[0] ? (
                          <img
                            src={`${process.env.NEXT_PUBLIC_API_URL}${product.images[0].url}`}
                            alt={product.images[0].alt || product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-secondary-300">
                            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}

                        {!hasStock && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                            <span className="bg-white text-secondary-800 px-4 py-2 rounded-full font-semibold text-sm">
                              Tükendi
                            </span>
                          </div>
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                          <span className="bg-white text-secondary-800 px-6 py-2.5 rounded-full font-semibold text-sm transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                            Ürünü İncele
                          </span>
                        </div>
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
                            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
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
            <div className="text-center py-20">
              <div className="text-7xl mb-6">🔍</div>
              <h3 className="text-2xl font-semibold text-secondary-700 mb-3">Bu kategoride ürün yok</h3>
              <p className="text-secondary-500 mb-6">Yakında yeni ürünler eklenecek.</p>
              <Link href="/categories" className="btn-primary inline-flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Diğer Kategoriler
              </Link>
            </div>
          )
        )}
      </section>
    </div>
  );
}
