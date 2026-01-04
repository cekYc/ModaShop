import Link from 'next/link';
import { api } from '@/lib/api';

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

async function getCategories() {
  try {
    const res = await api.get('/categories');
    return res.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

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

const categoryGradients = [
  'from-violet-500 to-purple-600',
  'from-blue-500 to-cyan-500',
  'from-pink-500 to-rose-500',
  'from-amber-500 to-orange-500',
  'from-emerald-500 to-teal-500',
  'from-indigo-500 to-blue-500',
  'from-red-500 to-pink-500',
  'from-teal-500 to-green-500',
];

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="min-h-screen pt-24 pb-12">
      {/* Header */}
      <section className="container mx-auto px-4 mb-12">
        <div className="max-w-2xl">
          <nav className="flex items-center gap-2 text-sm text-secondary-500 mb-4">
            <Link href="/" className="hover:text-primary-600 transition-colors">Ana Sayfa</Link>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-secondary-800">Kategoriler</span>
          </nav>
          <h1 className="section-title">Tüm Kategoriler</h1>
          <p className="section-subtitle">
            İstediğiniz kategoride alışveriş yapın, tarzınıza uygun ürünleri keşfedin.
          </p>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="container mx-auto px-4">
        {categories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categories.map((category: Category, index: number) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="group animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="card overflow-hidden">
                  <div className={`aspect-[4/3] relative bg-gradient-to-br ${categoryGradients[index % categoryGradients.length]}`}>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6">
                      <span className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300">
                        {getCategoryIcon(category.slug)}
                      </span>
                    </div>
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors"></div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-semibold text-secondary-800 group-hover:text-primary-600 transition-colors">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="text-secondary-500 text-sm mt-1 line-clamp-2">
                        {category.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-4">
                      {category._count && (
                        <span className="badge-primary">
                          {category._count.products} ürün
                        </span>
                      )}
                      <span className="text-primary-600 font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                        Keşfet
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-7xl mb-6">📦</div>
            <h3 className="text-2xl font-semibold text-secondary-700 mb-3">Henüz kategori yok</h3>
            <p className="text-secondary-500 mb-6">Kategoriler yakında eklenecek.</p>
            <Link href="/" className="btn-primary inline-flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Ana Sayfaya Dön
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
