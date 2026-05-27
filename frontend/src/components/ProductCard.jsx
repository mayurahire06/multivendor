import React from 'react';
import { Star, ShoppingCart } from 'lucide-react';
import Button from './ui/Button';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
  return (
    <div className="group relative rounded-2xl border bg-card p-4 transition-all hover:shadow-xl hover:-translate-y-1 hover:border-primary/30 flex flex-col h-full overflow-hidden">
      
      {/* Image container */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-secondary mb-4">
        <img 
          src={product.imageUrl || 'https://via.placeholder.com/300'} 
          alt={product.name} 
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Category Badge */}
        <span className="absolute top-2 left-2 bg-black/60 text-white backdrop-blur-md px-2.5 py-1 text-xs font-semibold rounded-full shadow-sm">
          {product.category?.name || product.category || 'Uncategorized'}
        </span>
      </div>

      <div className="flex flex-col flex-1">
        <Link to={`/product/${product.id}`} className="hover:text-primary transition-colors">
          <h3 className="font-semibold text-lg line-clamp-2 mb-1">{product.name}</h3>
        </Link>
        <p className="text-sm text-muted-foreground mb-3">by {product.vendor?.shopName || 'Unknown Vendor'}</p>
        
        {/* Rating */}
        <div className="flex items-center gap-1 mb-4 opacity-90">
          <Star size={16} className="fill-yellow-400 text-yellow-500" />
          <span className="text-sm font-medium">{product.rating || '4.5'}</span>
          <span className="text-xs text-muted-foreground">({product.reviews || '0'})</span>
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <p className="text-2xl font-bold tracking-tight">₹{product.price?.toFixed(2)}</p>
          </div>
          
          <Button variant="gradient" className="rounded-full w-10 h-10 p-0 shadow-lg shadow-primary/20">
            <ShoppingCart size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
