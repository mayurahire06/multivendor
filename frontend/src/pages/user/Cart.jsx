import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import { Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';

const Cart = () => {
  const { cart, loadingCart, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  const handleUpdateQuantity = async (id, delta, currentQuantity) => {
    const newQ = Math.max(1, currentQuantity + delta);
    if (newQ === currentQuantity) return;
    try {
      await updateQuantity(id, newQ);
    } catch (err) {
      alert('Failed to update quantity.');
    }
  };

  const handleRemoveItem = async (id) => {
    try {
      await removeItem(id);
    } catch (err) {
      alert('Failed to remove item.');
    }
  };

  if (loadingCart) return <div className="min-h-[60vh] flex items-center justify-center">Loading cart...</div>;

  const cartItems = cart?.items || [];
  const subtotal = cart?.totalAmount || 0;
  //18% tax
  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 w-full">
      <h1 className="text-3xl font-bold mb-8 tracking-tight">Shopping Cart</h1>
      
      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 border rounded-2xl">
          <h2 className="text-2xl font-medium mb-4">Your cart is empty</h2>
          <Button onClick={() => navigate('/')}>Continue Shopping</Button>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Cart Items */}
          <div className="flex-1 space-y-6">
            {cartItems.map((item) => (
              <div key={item.cartItemId} className="flex gap-6 p-4 rounded-2xl border bg-card shadow-sm items-center">
                <img src={item.imageUrl || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"} alt={item.productName} className="w-24 h-24 rounded-xl object-cover" />
                
                <div className="flex-1">
                  <h3 className="font-semibold text-lg line-clamp-1">{item.productName}</h3>
                  <p className="font-bold text-lg mt-1">${item.price.toFixed(2)}</p>
                </div>

                <div className="flex items-center gap-3 bg-secondary p-1 rounded-xl">
                  <button onClick={() => handleUpdateQuantity(item.cartItemId, -1, item.quantity)} className="p-2 hover:bg-background rounded-lg transition-colors">
                    <Minus size={16} />
                  </button>
                  <span className="font-medium w-4 text-center">{item.quantity}</span>
                  <button onClick={() => handleUpdateQuantity(item.cartItemId, 1, item.quantity)} className="p-2 hover:bg-background rounded-lg transition-colors">
                    <Plus size={16} />
                  </button>
                </div>

                <div className="font-semibold text-lg w-20 text-right">
                  ${item.subtotal.toFixed(2)}
                </div>

                <button onClick={() => handleRemoveItem(item.cartItemId)} className="text-muted-foreground hover:text-destructive p-3 transition-colors ml-4">
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="w-full lg:w-96">
            <div className="bg-card border rounded-2xl p-6 shadow-sm sticky top-24">
              <h2 className="text-xl font-bold mb-6">Order Summary</h2>
              
              <div className="space-y-3 text-sm border-b pb-6 mb-6">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal ({cart?.totalItems} items)</span>
                  <span className="font-medium"><b>₹</b>{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estimated Tax</span>
                  <span className="font-medium"><b>₹</b>{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="text-primary font-medium tracking-wide border border-primary/20 bg-primary/10 px-2 rounded">FREE</span>
                </div>
              </div>
              
              <div className="flex justify-between items-center mb-8">
                <span className="font-bold text-lg">Total</span>
                <span className="font-bold text-2xl tracking-tighter">₹{total.toFixed(2)}</span>
              </div>
              
              <Button variant="gradient" className="w-full h-14 text-lg rounded-xl flex items-center justify-center gap-2 group" onClick={() => navigate('/checkout')}>
                Proceed to Checkout
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Button>
              
              <p className="text-xs text-center text-muted-foreground mt-4">
                Secure checkout. 30-day money back guarantee.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
