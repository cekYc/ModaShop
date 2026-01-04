'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  note: string;
  createdAt: string;
  address: {
    title: string;
    firstName: string;
    lastName: string;
    phone: string;
    city: string;
    district: string;
    address: string;
  };
  items: {
    id: string;
    productName: string;
    variantInfo: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    variant: {
      product: {
        slug: string;
        images: { url: string }[];
      };
    };
  }[];
  payment: {
    status: string;
    externalId: string;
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

const paymentStatusLabels: Record<string, string> = {
  PENDING: 'Ödeme Bekleniyor',
  COMPLETED: 'Ödeme Tamamlandı',
  FAILED: 'Ödeme Başarısız',
  REFUNDED: 'İade Edildi',
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const isSuccess = searchParams.get('success') === 'true';

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchOrder = async () => {
      try {
        const response = await api.get(`/orders/${params.id}`);
        setOrder(response.data);
      } catch (error) {
        console.error('Failed to fetch order:', error);
        router.push('/orders');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchOrder();
    }
  }, [user, router, params.id]);

  if (!user || loading || !order) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {isSuccess && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
          <div className="font-semibold">Siparişiniz başarıyla oluşturuldu!</div>
          <div className="text-sm">Ödemeniz alındı ve siparişiniz onaylandı.</div>
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Sipariş Detayı</h1>
          <p className="text-gray-500">Sipariş No: {order.orderNumber}</p>
        </div>
        <span
          className={`px-4 py-2 rounded-full font-medium ${
            statusColors[order.status] || 'bg-gray-100 text-gray-800'
          }`}
        >
          {statusLabels[order.status] || order.status}
        </span>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="border rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">Ürünler</h2>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-20 h-20 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                    {item.variant.product.images[0] ? (
                      <img
                        src={`${process.env.NEXT_PUBLIC_API_URL}${item.variant.product.images[0].url}`}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        Resim Yok
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <Link
                      href={`/products/${item.variant.product.slug}`}
                      className="font-medium text-gray-900 hover:text-blue-600"
                    >
                      {item.productName}
                    </Link>
                    {item.variantInfo && (
                      <p className="text-sm text-gray-500">{item.variantInfo}</p>
                    )}
                    <p className="text-sm text-gray-500">Adet: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">
                      {Number(item.totalPrice).toFixed(2)} ₺
                    </div>
                    <div className="text-sm text-gray-500">
                      {Number(item.unitPrice).toFixed(2)} ₺ / adet
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Address */}
          <div className="border rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">Teslimat Adresi</h2>
            <div className="text-gray-600">
              <div className="font-medium text-gray-900">{order.address.title}</div>
              <div>
                {order.address.firstName} {order.address.lastName}
              </div>
              <div>{order.address.address}</div>
              <div>
                {order.address.district} / {order.address.city}
              </div>
              <div>{order.address.phone}</div>
            </div>
          </div>

          {/* Order Note */}
          {order.note && (
            <div className="border rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4">Sipariş Notu</h2>
              <p className="text-gray-600">{order.note}</p>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="border rounded-lg p-6 sticky top-4">
            <h2 className="text-lg font-semibold mb-4">Sipariş Özeti</h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Sipariş Tarihi</span>
                <span>
                  {new Date(order.createdAt).toLocaleDateString('tr-TR')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Ödeme Durumu</span>
                <span
                  className={
                    order.payment.status === 'COMPLETED'
                      ? 'text-green-600'
                      : 'text-yellow-600'
                  }
                >
                  {paymentStatusLabels[order.payment.status]}
                </span>
              </div>
            </div>

            <hr className="my-4" />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Ara Toplam</span>
                <span>{Number(order.subtotal).toFixed(2)} ₺</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Kargo</span>
                <span>
                  {Number(order.shippingCost) === 0 ? (
                    <span className="text-green-600">Ücretsiz</span>
                  ) : (
                    `${Number(order.shippingCost).toFixed(2)} ₺`
                  )}
                </span>
              </div>
            </div>

            <hr className="my-4" />

            <div className="flex justify-between font-semibold text-lg">
              <span>Toplam</span>
              <span>{Number(order.total).toFixed(2)} ₺</span>
            </div>

            <Link
              href="/orders"
              className="block w-full mt-6 py-2 text-center border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Tüm Siparişlerim
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
