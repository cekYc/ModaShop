'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';

interface Address {
  id: string;
  title: string;
  firstName: string;
  lastName: string;
  phone: string;
  city: string;
  district: string;
  address: string;
  isDefault: boolean;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { cart, refreshCart } = useCart();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    title: '',
    firstName: '',
    lastName: '',
    phone: '',
    city: '',
    district: '',
    address: '',
  });

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchAddresses = async () => {
      try {
        const response = await api.get('/users/addresses');
        setAddresses(response.data);
        const defaultAddress = response.data.find((a: Address) => a.isDefault);
        if (defaultAddress) {
          setSelectedAddressId(defaultAddress.id);
        } else if (response.data.length > 0) {
          setSelectedAddressId(response.data[0].id);
        }
      } catch (error) {
        console.error('Failed to fetch addresses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAddresses();
  }, [user, router]);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await api.post('/users/addresses', {
        ...newAddress,
        isDefault: addresses.length === 0,
      });
      setAddresses([...addresses, response.data]);
      setSelectedAddressId(response.data.id);
      setShowAddressForm(false);
      setNewAddress({
        title: '',
        firstName: '',
        lastName: '',
        phone: '',
        city: '',
        district: '',
        address: '',
      });
    } catch (error: any) {
      setError(error.response?.data?.message || 'Adres eklenemedi');
    }
  };

  const handleSubmitOrder = async () => {
    if (!selectedAddressId) {
      setError('Lütfen bir teslimat adresi seçin');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      // Create order
      const orderResponse = await api.post('/orders', {
        addressId: selectedAddressId,
        note,
      });

      // Initiate payment
      const paymentResponse = await api.post(
        `/payments/initiate/${orderResponse.data.id}`
      );

      // Simulate payment (for demo purposes, auto-complete)
      // Remove /api prefix since paymentUrl already includes it
      const paymentUrl = paymentResponse.data.paymentUrl.replace(/^\/api/, '');
      await api.post(`${paymentUrl}/complete?success=true`);

      await refreshCart();
      router.push(`/orders/${orderResponse.data.id}?success=true`);
    } catch (error: any) {
      setError(
        error.response?.data?.message || 'Sipariş oluşturulurken bir hata oluştu'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!user || loading) {
    return (
      <div className="min-h-screen pt-28 pb-12">
        <div className="container mx-auto px-4">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-secondary-200 rounded w-1/3"></div>
            <div className="h-64 bg-secondary-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    router.push('/cart');
    return null;
  }

  const shippingCost = cart.total >= 500 ? 0 : 29.90;
  const grandTotal = cart.total + shippingCost;

  return (
    <div className="min-h-screen pt-28 pb-12">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-display font-bold text-secondary-900 mb-8">Siparişi Tamamla</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Addresses */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-secondary-900 mb-4">Teslimat Adresi</h2>

              {addresses.length === 0 && !showAddressForm ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">📍</div>
                  <p className="text-secondary-500 mb-4">Henüz adres eklemediniz.</p>
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="btn-primary inline-flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Yeni Adres Ekle
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {addresses.map((address) => (
                      <label
                        key={address.id}
                        className={`block p-4 border-2 rounded-xl cursor-pointer transition-all ${
                          selectedAddressId === address.id
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-secondary-200 hover:border-secondary-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          value={address.id}
                          checked={selectedAddressId === address.id}
                          onChange={(e) => setSelectedAddressId(e.target.value)}
                          className="sr-only"
                        />
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-semibold text-secondary-900">{address.title}</div>
                            <div className="text-sm text-secondary-600 mt-1">
                              {address.firstName} {address.lastName}
                            </div>
                            <div className="text-sm text-secondary-500">
                              {address.address}, {address.district}/{address.city}
                            </div>
                            <div className="text-sm text-secondary-500">{address.phone}</div>
                          </div>
                          {selectedAddressId === address.id && (
                            <span className="text-primary-600">
                              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                            </span>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>

                  {!showAddressForm && (
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="mt-4 text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Yeni Adres Ekle
                  </button>
                )}
              </>
            )}

            {showAddressForm && (
              <form onSubmit={handleAddAddress} className="mt-6 space-y-4 p-4 bg-secondary-50 rounded-xl">
                <h3 className="font-semibold text-secondary-900">Yeni Adres Ekle</h3>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">
                    Adres Başlığı
                  </label>
                  <input
                    type="text"
                    required
                    value={newAddress.title}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, title: e.target.value })
                    }
                    placeholder="Ev, İş vb."
                    className="input-modern"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Ad
                    </label>
                    <input
                      type="text"
                      required
                      value={newAddress.firstName}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, firstName: e.target.value })
                      }
                      className="input-modern"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Soyad
                    </label>
                    <input
                      type="text"
                      required
                      value={newAddress.lastName}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, lastName: e.target.value })
                      }
                      className="input-modern"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">
                    Telefon
                  </label>
                  <input
                    type="tel"
                    required
                    value={newAddress.phone}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, phone: e.target.value })
                    }
                    placeholder="05XX XXX XX XX"
                    className="input-modern"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      İl
                    </label>
                    <input
                      type="text"
                      required
                      value={newAddress.city}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, city: e.target.value })
                      }
                      className="input-modern"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      İlçe
                    </label>
                    <input
                      type="text"
                      required
                      value={newAddress.district}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, district: e.target.value })
                      }
                      className="input-modern"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">
                    Adres
                  </label>
                  <textarea
                    required
                    value={newAddress.address}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, address: e.target.value })
                    }
                    rows={3}
                    className="input-modern"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="btn-primary"
                  >
                    Kaydet
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="btn-secondary"
                  >
                    İptal
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Order Note */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-secondary-900 mb-4">Sipariş Notu</h2>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Sipariş ile ilgili notunuz varsa yazabilirsiniz..."
              rows={3}
              className="input-modern"
            />
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card-gradient p-6 sticky top-28">
            <h2 className="text-xl font-semibold text-secondary-900 mb-4">Sipariş Özeti</h2>

            <div className="space-y-3 mb-4">
              {cart.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-secondary-600">
                    {item.variant.product.name} x{item.quantity}
                  </span>
                  <span className="font-medium">
                    {(Number(item.variant.price) * item.quantity).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                  </span>
                </div>
              ))}
            </div>

            <hr className="my-4 border-secondary-200" />

            <div className="space-y-2 text-sm">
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
            </div>

            <hr className="my-4 border-secondary-200" />

            <div className="flex justify-between items-center mb-6">
              <span className="font-semibold text-secondary-900">Toplam</span>
              <span className="text-2xl font-bold gradient-text">{grandTotal.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-xl text-sm flex items-center gap-2 border border-red-200">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            <button
              onClick={handleSubmitOrder}
              disabled={submitting || !selectedAddressId}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  İşleniyor...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Siparişi Onayla
                </>
              )}
            </button>

            <p className="mt-4 text-xs text-secondary-500 text-center">
              Siparişi onaylayarak ödeme simülasyonu yapılacaktır.
            </p>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
