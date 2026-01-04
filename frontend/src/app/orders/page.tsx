'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    variantInfo: string;
    quantity: number;
    totalPrice: number;
  }[];
  payment: {
    status: string;
  };
}

const statusLabels: Record<string, string> = {
  PENDING: 'Beklemede',
  CONFIRMED: 'Onaylandı',
  PROCESSING: 'Hazırlanıyor',
  SHIPPED: 'Kargoya Verildi',
  DELIVERED: 'Teslim Edildi',
  CANCELLED: 'İptal Edildi',
};

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-purple-100 text-purple-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export default function OrdersPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchOrders = async () => {
      try {
        const response = await api.get('/orders');
        setOrders(response.data);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, router]);

  if (!user || loading) {
    return (
      <div className="min-h-screen pt-28 pb-12">
        <div className="container mx-auto px-4">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-secondary-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen pt-28 pb-12 flex items-center justify-center">
        <div className="text-center">
          <div className="text-7xl mb-6">📦</div>
          <h1 className="text-2xl font-display font-bold text-secondary-900 mb-4">Siparişlerim</h1>
          <p className="text-secondary-500 mb-6">Henüz siparişiniz bulunmuyor.</p>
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

  return (
    <div className="min-h-screen pt-28 pb-12">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-display font-bold text-secondary-900 mb-8">Siparişlerim</h1>

        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block card p-6 hover:shadow-lg transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="font-semibold text-secondary-900">
                    Sipariş No: {order.orderNumber}
                  </div>
                  <div className="text-sm text-secondary-500">
                    {new Date(order.createdAt).toLocaleDateString('tr-TR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
                <span
                  className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                    statusColors[order.status] || 'bg-secondary-100 text-secondary-800'
                  }`}
                >
                  {statusLabels[order.status] || order.status}
                </span>
              </div>

              <div className="space-y-2">
                {order.items.slice(0, 3).map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-secondary-600">
                      {item.productName}
                      {item.variantInfo && ` (${item.variantInfo})`} x{item.quantity}
                    </span>
                    <span className="font-medium">{Number(item.totalPrice).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                  </div>
                ))}
                {order.items.length > 3 && (
                  <div className="text-sm text-secondary-400">
                    +{order.items.length - 3} ürün daha
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-secondary-100 flex justify-between items-center">
                <span className="font-medium text-secondary-700">Toplam</span>
                <span className="text-xl font-bold gradient-text">{Number(order.total).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
