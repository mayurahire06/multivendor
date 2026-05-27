import React, { useState } from 'react';
import ProductCard from '../../components/ProductCard';
import { useCategory } from '../../context/CategoryContext';
import { useProduct } from '../../context/ProductContext';

const Home = () => {
  const [category, setCategory] = useState('All');
  const { categories: apiCategories } = useCategory();
  const { products, loading } = useProduct();

  const categories = ['All', ...apiCategories.map(cat => cat.name || cat)];

  const filteredProducts = products.filter(product =>
    category === 'All' || product.category?.name === category
  );

  return (
    <div className="flex-1 bg-muted/20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-black text-white px-6 py-20 pb-28 md:py-32">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070" 
            alt="Hero background" 
            className="w-full h-full object-cover opacity-40 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10 text-center space-y-6">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter">
            Discover <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">Premium</span> Products
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto">
            Shop from top vendors worldwide and get the best deals on everything you need.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12 -mt-16 relative z-20">
        
        {/* Categories Bar */}
        <div className="glass rounded-2xl p-2 flex overflow-x-auto shadow-xl shadow-black/5 gap-2 mb-12 scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`whitespace-nowrap px-6 py-2.5 rounded-xl font-medium transition-all ${
                category === cat 
                  ? 'bg-primary text-white shadow-md shadow-primary/30' 
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">
            {category === 'All' ? 'Trending Goodies' : `${category} Collection`}
          </h2>
          <span className="text-sm font-medium text-muted-foreground">{filteredProducts.length} items</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="animate-pulse bg-secondary rounded-2xl aspect-[3/4]" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground">
              {category === 'All' ? 'No products found.' : `No products found in ${category} category.`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
