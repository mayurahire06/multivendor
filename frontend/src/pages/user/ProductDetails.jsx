import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api2';
import Button from '../../components/ui/Button';
import { ShoppingCart, Star, ShieldCheck, Truck, ArrowLeft } from 'lucide-react';
import { useCart } from '../../context/CartContext';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const { addToCart } = useCart();

  const handleAddToCart = async () => {
    try {
      setAdding(true);
      await addToCart(product.id, 1);
      alert('Product added to cart successfully!');
    } catch (err) {
      alert(err.message || 'Failed to add to cart.');
    } finally {
      setAdding(false);
    }
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await api.getProductById(id || "1"); // fallback to 1 for demo
        setProduct(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!product) {
    return <div className="text-center p-20 text-3xl font-bold">Product not found</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <Link to="/" className="inline-flex items-center text-muted-foreground hover:text-primary mb-8 transition-colors">
        <ArrowLeft size={20} className="mr-2" /> Back to Products
      </Link>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Images */}
        <div className="rounded-3xl overflow-hidden bg-secondary shadow-xl">
          <img src={product.image} alt={product.name} className="w-full h-[500px] object-cover hover:scale-105 transition-transform duration-700" />
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="mb-4">
            <span className="text-sm font-semibold tracking-wider text-primary uppercase">{product.category}</span>
            <h1 className="text-4xl font-bold tracking-tight mt-2 mb-4">{product.name}</h1>
            
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center text-yellow-500">
                <Star size={18} className="fill-current" />
                <span className="ml-1 font-medium text-foreground">{product.rating}</span>
                <span className="ml-1 text-muted-foreground">({product.reviews} reviews)</span>
              </div>
              <span className="text-muted-foreground">|</span>
              <span className="text-muted-foreground">Sold by <span className="font-medium text-foreground">{product.vendorName}</span></span>
            </div>
          </div>

          <div className="mb-8">
            <p className="text-5xl font-bold tracking-tighter">₹{product.price.toFixed(2)}</p>
            <p className="text-sm mt-2 font-medium text-emerald-600">
              {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
            </p>
          </div>

          <p className="text-muted-foreground mb-8 text-lg leading-relaxed">
            {product.description}
          </p>

          <div className="mt-auto space-y-4">
            <Button 
              variant="gradient" 
              className="w-full h-14 text-lg rounded-xl flex items-center justify-center gap-3"
              onClick={handleAddToCart}
              disabled={adding || product.stock <= 0}
            >
              <ShoppingCart size={22} />
              {adding ? 'Adding...' : 'Add to Cart'}
            </Button>
            
            <Button variant="outline" className="w-full h-14 text-lg rounded-xl" onClick={() => navigate('/checkout')}>
              Buy It Now
            </Button>
          </div>

          <div className="mt-8 pt-8 border-t grid grid-cols-2 gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-3">
              <Truck className="text-primary" size={24} />
              <span>Free Delivery<br/>on orders over ₹99</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-primary" size={24} />
              <span>1 Year Warranty<br/>100% Authentic</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
