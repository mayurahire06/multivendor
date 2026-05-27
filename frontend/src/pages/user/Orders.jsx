import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, CheckCircle2, Clock } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/Card';
import api from '../../utils/axiosInstance';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await api.get('/orders/my-orders');
        setOrders(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError(err.response?.data?.message || err.response?.data?.error || 'Unable to load your orders.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusIcon = (status) => {
    switch (status?.toUpperCase()) {
      case 'DELIVERED':
        return <CheckCircle2 size={16} className="text-emerald-600" />;
      case 'SHIPPED':
        return <Truck size={16} className="text-blue-600" />;
      case 'PROCESSING':
      case 'PENDING':
        return <Clock size={16} className="text-amber-600" />;
      default:
        return <Package size={16} />;
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toUpperCase()) {
      case 'DELIVERED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'SHIPPED':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'PROCESSING':
      case 'PENDING':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (value) => {
    const amount = Number(value || 0);
    return `₹${amount.toFixed(2)}`;
  };

  const formatStatus = (status) => {
    if (!status) return 'Pending';
    return status
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  if (loading) {
    return (
      <div className="p-20 text-center">
        <div className="animate-spin mx-auto h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        <p className="mt-4 text-muted-foreground">Loading your orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-12 w-full">
        <div className="text-center p-16 bg-muted/20 border rounded-2xl">
          <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium">Could not load orders</p>
          <p className="text-muted-foreground mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 w-full">
      <h1 className="text-3xl font-bold tracking-tight mb-8">Order History</h1>

      <div className="space-y-6">
        {orders.length === 0 && (
          <div className="text-center p-16 bg-muted/20 border rounded-2xl">
            <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No orders found</p>
            <p className="text-muted-foreground mt-1">You haven't placed any orders yet</p>
          </div>
        )}

        {orders.map((order) => (
          <Card key={order.orderId} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            {/* Order Header */}
            <div className="bg-secondary/60 px-6 py-4 flex flex-wrap justify-between items-center gap-4 border-b">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Order Placed</p>
                <p className="font-semibold">
                  {new Date(order.createdAt).toLocaleDateString('en-IN', { 
                    day: 'numeric', 
                    month: 'short', 
                    year: 'numeric' 
                  })}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Amount</p>
                <p className="font-semibold text-lg">{formatCurrency(order.totalAmount)}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Order ID</p>
                <p className="font-mono text-sm font-semibold">#{order.orderId}</p>
              </div>

              <div className="ml-auto">
                <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium border ${getStatusStyle(order.status)}`}>
                  {getStatusIcon(order.status)}
                  {formatStatus(order.status)}
                </span>
              </div>
            </div>

            {/* Order Items - Now with Real Images */}
            <CardContent className="p-6">
              <div className="space-y-6">
                {(order.items || []).map((item) => (
                  <div key={item.orderItemId || item.productId} className="flex gap-5 items-center border-b last:border-b-0 pb-6 last:pb-0">
                    
                    {/* Product Image */}
                    <div className="w-20 h-20 bg-muted rounded-2xl overflow-hidden flex-shrink-0 border">
                      <img 
                        src={item.imageUrl || "https://via.placeholder.com/80?text=No+Image"} 
                        alt={item.productName}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/80?text=No+Image"; // fallback
                        }}
                      />
                    </div>
                    
                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-base leading-tight">{item.productName}</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Qty: <span className="font-medium">{item.quantity}</span> x {formatCurrency(item.priceAtPurchase)}
                      </p>
                      {item.vendorShopName && (
                        <p className="text-xs text-muted-foreground mt-1">Sold by {item.vendorShopName}</p>
                      )}
                    </div>

                    {/* Item Total */}
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(item.subtotal)}</p>
                    </div>

                    <Link to={`/product/${item.productId}`} className="text-primary hover:text-primary/80 text-sm font-medium whitespace-nowrap">
                      View Product
                    </Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Orders;
