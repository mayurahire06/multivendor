import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { CheckCircle2, MapPin, Banknote } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/axiosInstance';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();

  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Dynamic Addresses
  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [useExistingAddress, setUseExistingAddress] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  
  const [newAddress, setNewAddress] = useState({
    fullName: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    addressType: 'HOME'
  });

  const cartItems = cart?.items || [];
  const subtotal = cart?.totalAmount || 0;
  const tax = subtotal * 0.18; // 18% tax
  const total = subtotal + tax;

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        setLoadingAddresses(true);
        const res = await api.get('/addresses');
        
        if (res.data) {
           const addressList = Array.isArray(res.data) ? res.data : (res.data.content || []);
           setAddresses(addressList);
           if (addressList.length > 0) {
              setSelectedAddressId(addressList[0].id || addressList[0].addressId);
              setUseExistingAddress(true);
           } else {
              setUseExistingAddress(false);
           }
        }
      } catch (err) {
        console.error('Error fetching dynamic addresses:', err);
        setUseExistingAddress(false);
      } finally {
        setLoadingAddresses(false);
      }
    };
    
    if (user) fetchAddresses();
  }, [user]);

  const handleNewAddressChange = (e) => {
    setNewAddress({ ...newAddress, [e.target.name]: e.target.value });
  };

  const getSelectedAddress = () => (
    addresses.find((addr) => (addr.id || addr.addressId) === selectedAddressId)
  );

  const buildOrderPayload = () => {
    const payload = {
      paymentMethod: 'COD',
    };

    if (useExistingAddress) {
      payload.shippingAddressId = selectedAddressId;
    } else {
      payload.shippingAddress = {
        ...newAddress,
        fullName: newAddress.fullName.trim(),
        phone: newAddress.phone.trim(),
        addressLine1: newAddress.addressLine1.trim(),
        addressLine2: newAddress.addressLine2.trim(),
        city: newAddress.city.trim(),
        state: newAddress.state.trim(),
        pincode: newAddress.pincode.trim(),
      };
    }

    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (useExistingAddress && !selectedAddressId) {
      setError('Please select a shipping address.');
      return;
    }

    setLoading(true);

    try {
      const payload = buildOrderPayload();
      await api.post('/orders/place', payload);
      await fetchCart();
      setSuccess(true);
    } catch (err) {
      console.error('Checkout failed', err);
      setError(err.response?.data?.message || err.response?.data?.error || err.message || 'Checkout failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
        <CheckCircle2 size={80} className="text-emerald-500 mb-6" />
        <h1 className="text-3xl font-bold tracking-tight mb-3">Order Confirmed!</h1>
        <p className="text-muted-foreground mb-8">Your order has been placed successfully. You will receive an email shortly.</p>
        <div className="flex gap-4 w-full">
          <Button variant="outline" className="flex-1" onClick={() => navigate('/orders')}>View Orders</Button>
          <Button className="flex-1" onClick={() => navigate('/')}>Continue Shopping</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 w-full">
      <h1 className="text-3xl font-bold mb-8 tracking-tight">Checkout</h1>
      
      <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-12">
        {/* Form Details */}
        <div className="flex-1 space-y-8">
          <Card>
            <CardHeader><CardTitle>Shipping Address</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              
              {loadingAddresses ? (
                <div className="p-4 text-center text-sm text-muted-foreground">Loading addresses...</div>
              ) : (
                <>
                  {/* Existing Addresses */}
                  {addresses.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <input 
                          type="radio" 
                          id="existing-address" 
                          name="addressType" 
                          checked={useExistingAddress}
                          onChange={() => setUseExistingAddress(true)}
                          className="w-4 h-4 text-primary"
                        />
                        <label htmlFor="existing-address" className="text-sm font-medium">Use an existing address</label>
                      </div>
                      
                      {useExistingAddress && (
                        <div className="grid gap-3 pl-7">
                          {addresses.map((addr, idx) => {
                            const addrId = addr.id || addr.addressId;
                            const isSelected = selectedAddressId === addrId;
                            return (
                              <label
                                key={addrId || idx}
                                htmlFor={`addr-${addrId || idx}`}
                                className={`relative flex items-start gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                                  isSelected
                                    ? 'border-primary bg-primary/5 shadow-sm shadow-primary/10'
                                    : 'border-transparent bg-secondary/30 hover:border-primary/30 hover:bg-secondary/50'
                                }`}
                                onClick={() => addrId && setSelectedAddressId(addrId)}
                              >
                                {/* Radio button */}
                                <input
                                  type="radio"
                                  id={`addr-${addrId || idx}`}
                                  name="selectedAddress"
                                  checked={isSelected}
                                  onChange={() => addrId && setSelectedAddressId(addrId)}
                                  className="mt-1 w-4 h-4 text-primary accent-[hsl(var(--primary))] flex-shrink-0"
                                />

                                {/* Address details */}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between mb-1">
                                    <div className="flex items-center gap-2">
                                      <MapPin size={16} className={isSelected ? 'text-primary' : 'text-muted-foreground'} />
                                      <span className="font-semibold text-sm">{addr.fullName}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {addr.addressType && (
                                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                                          isSelected 
                                            ? 'bg-primary/10 text-primary' 
                                            : 'bg-secondary text-muted-foreground'
                                        }`}>{addr.addressType}</span>
                                      )}
                                      {isSelected && (
                                        <CheckCircle2 size={18} className="text-primary flex-shrink-0" />
                                      )}
                                    </div>
                                  </div>
                                  <div className="text-sm text-muted-foreground pl-6 space-y-0.5">
                                    <p>{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}</p>
                                    <p>{addr.city}, {addr.state} - {addr.pincode}</p>
                                    <p>Ph: {addr.phone}</p>
                                  </div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* New Address */}
                  <div className={`space-y-4 ${addresses.length > 0 ? 'pt-4 border-t' : ''}`}>
                    {addresses.length > 0 && (
                      <div className="flex items-center gap-3">
                        <input 
                          type="radio" 
                          id="new-address" 
                          name="addressType" 
                          checked={!useExistingAddress}
                          onChange={() => setUseExistingAddress(false)}
                          className="w-4 h-4 text-primary"
                        />
                        <label htmlFor="new-address" className="text-sm font-medium">Add a new address</label>
                      </div>
                    )}

                    {!useExistingAddress && (
                      <div className={`grid grid-cols-2 gap-4 ${addresses.length > 0 ? 'pl-7' : ''}`}>
                        <div className="col-span-2 space-y-2">
                          <label className="text-sm font-medium">Full Name</label>
                          <Input name="fullName" value={newAddress.fullName} onChange={handleNewAddressChange} required={!useExistingAddress} placeholder="Full Name" />
                        </div>
                        <div className="col-span-2 space-y-2">
                          <label className="text-sm font-medium">Phone</label>
                          <Input name="phone" type="tel" value={newAddress.phone} onChange={handleNewAddressChange} required={!useExistingAddress} placeholder="10-digit Phone Number" />
                        </div>
                        <div className="col-span-2 space-y-2">
                          <label className="text-sm font-medium">Address Line 1</label>
                          <Input name="addressLine1" value={newAddress.addressLine1} onChange={handleNewAddressChange} required={!useExistingAddress} placeholder="Flat, House no., Building, Company, Apartment" />
                        </div>
                        <div className="col-span-2 space-y-2">
                          <label className="text-sm font-medium">Address Line 2 (Optional)</label>
                          <Input name="addressLine2" value={newAddress.addressLine2} placeholder="Area, Street, Sector, Village" />
                        </div>
                        <div className="col-span-2 sm:col-span-1 space-y-2">
                          <label className="text-sm font-medium">City</label>
                          <Input name="city" value={newAddress.city} onChange={handleNewAddressChange} required={!useExistingAddress} placeholder="City / Town" />
                        </div>
                        <div className="col-span-2 sm:col-span-1 space-y-2">
                          <label className="text-sm font-medium">State</label>
                          <Input name="state" value={newAddress.state} onChange={handleNewAddressChange} required={!useExistingAddress} placeholder="State / Province" />
                        </div>
                        <div className="col-span-2 sm:col-span-1 space-y-2">
                          <label className="text-sm font-medium">Pincode</label>
                          <Input name="pincode" value={newAddress.pincode} onChange={handleNewAddressChange} required={!useExistingAddress} placeholder="6 digits [0-9] PIN code" />
                        </div>
                        <div className="col-span-2 sm:col-span-1 space-y-2">
                          <label className="text-sm font-medium">Address Type</label>
                          <select 
                            name="addressType" 
                            value={newAddress.addressType} 
                            onChange={handleNewAddressChange}
                            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option value="HOME">Home</option>
                            <option value="WORK">Work</option>
                            <option value="OFFICE">Office</option>
                            <option value="OTHER">Other</option>
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Payment Method</CardTitle></CardHeader>
            <CardContent>
              <div className="p-4 bg-secondary/50 rounded-xl border border-secondary flex items-start gap-4 animate-in fade-in duration-300">
                <Banknote className="text-primary flex-shrink-0 mt-1" size={24} />
                <div className="space-y-1">
                  <p className="font-semibold text-base text-foreground">Cash on Delivery (COD)</p>
                  <p className="text-sm text-muted-foreground">
                    Pay securely using cash or cards upon delivery at your doorstep. Please keep exact change ready.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary sidebar */}
        <div className="w-full lg:w-96">
          <Card className="sticky top-24">
            <CardHeader><CardTitle>Order Summary</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4 mb-6">
                {cartItems.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Your cart is empty.</p>
                ) : (
                  cartItems.map((item) => (
                    <div key={item.cartItemId || item.productId} className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-3 truncate pr-4">
                        <img 
                          src={item.imageUrl || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"} 
                          alt={item.productName} 
                          className="w-10 h-10 object-cover rounded bg-secondary"
                        />
                        <span className="text-muted-foreground truncate">
                          {item.quantity}x {item.productName}
                        </span>
                      </div>
                      <span className="font-medium whitespace-nowrap">₹{item.subtotal?.toFixed(2) || (item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))
                )}
              </div>
              
              <div className="border-t pt-4 mb-6 space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-medium">₹{subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="font-medium text-primary">Free</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Taxes (18%)</span><span className="font-medium">₹{tax.toFixed(2)}</span></div>
              </div>
              
              <div className="flex justify-between items-center mb-6 font-bold text-xl">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>

              <Button type="submit" className="w-full h-14 text-lg rounded-xl" disabled={loading || cartItems.length === 0}>
                {loading ? 'Processing...' : 'Place Order'}
              </Button>
              {error && (
                <p className="mt-3 text-sm text-destructive text-center">{error}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
