'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  variant: {
    size: string;
    color: string;
    product: {
      name: string;
      images: { url: string }[];
    };
  };
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  note: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
  };
  shippingAddress: {
    title: string;
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    city: string;
    district: string;
    postalCode: string;
  };
  items: OrderItem[];
  payment: {
    status: string;
    transactionId: string;
    paidAt: string | null;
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

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await api.get(`/admin/orders/${params.id}`);
        setOrder(response.data);
      } catch (error) {
        console.error('Failed to fetch order:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [params.id]);

  const handleStatusUpdate = async (newStatus: string) => {
    if (!order) return;

    try {
      setUpdating(true);
      await api.put(`/admin/orders/${order.id}/status`, { status: newStatus });
      setOrder({ ...order, status: newStatus });
    } catch (error: any) {
      alert(error.response?.data?.message || 'Güncelleme başarısız');
    } finally {
      setUpdating(false);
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

  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Sipariş bulunamadı</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <button
            onClick={() => router.back()}
            className="text-gray-600 hover:text-gray-900 mb-2"
          >
            ← Geri
          </button>
          <h1 className="text-2xl font-bold">Sipariş #{order.orderNumber}</h1>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={order.status}
            onChange={(e) => handleStatusUpdate(e.target.value)}
            disabled={updating}
            className={`px-4 py-2 rounded-md ${statusColors[order.status]}`}
          >
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Order Info */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="font-semibold text-lg mb-4">Sipariş Bilgileri</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Sipariş Tarihi</dt>
              <dd>{new Date(order.createdAt).toLocaleString('tr-TR')}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Durum</dt>
              <dd>
                <span className={`px-2 py-1 rounded-full text-xs ${statusColors[order.status]}`}>
                  {statusLabels[order.status]}
                </span>
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Ödeme</dt>
              <dd>
                <span
                  className={`px-2 py-1 rounded-full text-xs ${
                    order.payment?.status === 'COMPLETED'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {order.payment?.status === 'COMPLETED' ? 'Ödendi' : 'Bekliyor'}
                </span>
              </dd>
            </div>
            {order.payment?.transactionId && (
              <div className="flex justify-between">
                <dt className="text-gray-500">İşlem ID</dt>
                <dd className="text-xs">{order.payment.transactionId}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Customer Info */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="font-semibold text-lg mb-4">Müşteri Bilgileri</h2>
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-gray-500">Ad Soyad</dt>
              <dd>{order.user.firstName} {order.user.lastName}</dd>
            </div>
            <div>
              <dt className="text-gray-500">E-posta</dt>
              <dd>{order.user.email}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Telefon</dt>
              <dd>{order.user.phone || '-'}</dd>
            </div>
          </dl>
        </div>

        {/* Shipping Address */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="font-semibold text-lg mb-4">Teslimat Adresi</h2>
          <div className="text-sm">
            <p className="font-medium">{order.shippingAddress.title}</p>
            <p>
              {order.shippingAddress.firstName} {order.shippingAddress.lastName}
            </p>
            <p>{order.shippingAddress.phone}</p>
            <p className="mt-2">{order.shippingAddress.address}</p>
            <p>
              {order.shippingAddress.district} / {order.shippingAddress.city}
            </p>
            <p>{order.shippingAddress.postalCode}</p>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="mt-6 bg-white rounded-lg shadow overflow-hidden">
        <h2 className="font-semibold text-lg p-6 border-b">Sipariş Ürünleri</h2>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Ürün
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Varyant
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                Adet
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Birim Fiyat
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Toplam
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {item.variant.product.images?.[0] && (
                      <img
                        src={`${process.env.NEXT_PUBLIC_API_URL}${item.variant.product.images[0].url}`}
                        alt={item.variant.product.name}
                        className="w-12 h-12 object-cover rounded mr-3"
                      />
                    )}
                    <span className="text-sm font-medium text-gray-900">
                      {item.variant.product.name}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {item.variant.size} / {item.variant.color}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                  {item.quantity}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                  {Number(item.price).toFixed(2)} ₺
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                  {(Number(item.price) * item.quantity).toFixed(2)} ₺
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-t p-6">
          <div className="max-w-xs ml-auto space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Ara Toplam</span>
              <span>{Number(order.subtotal).toFixed(2)} ₺</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Kargo</span>
              <span>
                {Number(order.shippingCost) === 0
                  ? 'Ücretsiz'
                  : `${Number(order.shippingCost).toFixed(2)} ₺`}
              </span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>Toplam</span>
              <span>{Number(order.total).toFixed(2)} ₺</span>
            </div>
          </div>
        </div>
      </div>

      {order.note && (
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h2 className="font-semibold text-lg mb-2">Sipariş Notu</h2>
          <p className="text-gray-600">{order.note}</p>
        </div>
      )}
    </div>
  );
}
