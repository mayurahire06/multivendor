// Simulated Delay
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Dummy Data
export const productsData = [
  {
    id: 1,
    name: "Wireless Noise-Canceling Headphones",
    price: 299.99,
    category: "Electronics",
    vendorId: 101,
    vendorName: "Sonic Audio",
    stock: 45,
    rating: 4.8,
    reviews: 124,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
    description: "Experience premium sound with industry-leading noise cancellation."
  },
  {
    id: 2,
    name: "Minimalist Smartwatch Series 7",
    price: 399.00,
    category: "Wearables",
    vendorId: 102,
    vendorName: "TechGear",
    stock: 20,
    rating: 4.9,
    reviews: 89,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
    description: "Stay connected with style. Features fitness tracking, heart rate monitor, and sleek design."
  },
  {
    id: 3,
    name: "Ergonomic Office Chair",
    price: 189.50,
    category: "Furniture",
    vendorId: 103,
    vendorName: "ComfortSeating",
    stock: 12,
    rating: 4.5,
    reviews: 45,
    image: "https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=800&q=80",
    description: "Designed for long hours of comfortable sitting with adjustable lumbar support."
  },
  {
    id: 4,
    name: "Mechanical Gaming Keyboard",
    price: 129.99,
    category: "Electronics",
    vendorId: 101,
    vendorName: "Sonic Audio",
    stock: 60,
    rating: 4.7,
    reviews: 210,
    image: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&q=80",
    description: "RGB backlit mechanical keyboard with tactile switches for satisfying feedback."
  },
  {
    id: 5,
    name: "Organic Cotton T-Shirt",
    price: 24.99,
    category: "Fashion",
    vendorId: 104,
    vendorName: "EcoWear",
    stock: 150,
    rating: 4.6,
    reviews: 580,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80",
    description: "Premium ethically sourced organic cotton, ultra-soft and breathable."
  },
  {
    id: 6,
    name: "Professional Espresso Machine",
    price: 699.00,
    category: "Home & Kitchen",
    vendorId: 105,
    vendorName: "Barista Bros",
    stock: 8,
    rating: 5.0,
    reviews: 32,
    image: "https://images.unsplash.com/photo-1517246286466-90f7d54972eb?w=800&q=80",
    description: "Craft barista-quality coffee at home with precision temperature control and steam wand."
  }
];

export const ordersData = [
  {
    id: "ORD-9821-X",
    userId: 1,
    userName: "John Doe",
    items: [
      { productId: 1, name: "Wireless Noise-Canceling Headphones", quantity: 1, price: 299.99, vendorId: 101 }
    ],
    total: 299.99,
    status: "Delivered",
    date: "2023-10-14T10:30:00Z"
  },
  {
    id: "ORD-3452-Y",
    userId: 2,
    userName: "Alice Smith",
    items: [
      { productId: 5, name: "Organic Cotton T-Shirt", quantity: 2, price: 24.99, vendorId: 104 },
      { productId: 2, name: "Minimalist Smartwatch Series 7", quantity: 1, price: 399.00, vendorId: 102 }
    ],
    total: 448.98,
    status: "Processing",
    date: "2023-10-18T14:45:00Z"
  }
];

export const vendorsData = [
  { id: 101, name: "Sonic Audio", status: "Approved", totalSales: 15400, rating: 4.8 },
  { id: 102, name: "TechGear", status: "Approved", totalSales: 45000, rating: 4.9 },
  { id: 103, name: "ComfortSeating", status: "Pending", totalSales: 0, rating: 0 },
  { id: 104, name: "EcoWear", status: "Approved", totalSales: 8900, rating: 4.6 },
  { id: 105, name: "Barista Bros", status: "Rejected", totalSales: 0, rating: 0 }
];

export const usersData = [
  { id: 1, name: "John Doe", email: "john@example.com", role: "user", joined: "2023-01-15" },
  { id: 2, name: "Alice Smith", email: "alice@example.com", role: "user", joined: "2023-03-22" },
  { id: 3, name: "Admin Manager", email: "admin@platform.com", role: "admin", joined: "2022-11-01" },
  { id: 101, name: "Sonic Audio", email: "contact@sonicaudio.com", role: "vendor", joined: "2023-02-10" }
];

export const api = {
  // Auth
  login: async (email, password) => {
    await delay();
    const user = usersData.find(u => u.email === email);
    if (!user) throw new Error("Invalid credentials");
    return { token: "dummy-jwt-token", user };
  },
  
  // Products
  getProducts: async () => {
    await delay();
    return productsData;
  },
  getProductById: async (id) => {
    await delay();
    return productsData.find(p => p.id === parseInt(id));
  },
  getProductsByVendor: async (vendorId) => {
    await delay();
    return productsData.filter(p => p.vendorId === parseInt(vendorId));
  },
  addProduct: async (product) => {
    await delay();
    const newProduct = { ...product, id: Math.max(...productsData.map(p => p.id)) + 1 };
    productsData.push(newProduct);
    return newProduct;
  },
  
  // Orders
  getUserOrders: async (userId) => {
    await delay();
    return ordersData.filter(o => o.userId === parseInt(userId));
  },
  getVendorOrders: async (vendorId) => {
    await delay();
    return ordersData.filter(o => o.items.some(item => item.vendorId === parseInt(vendorId)));
  },
  getAllOrders: async () => {
    await delay();
    return ordersData;
  },
  
  // Vendors
  getVendors: async () => {
    await delay();
    return vendorsData;
  },
  updateVendorStatus: async (id, status) => {
    await delay();
    const vendor = vendorsData.find(v => v.id === parseInt(id));
    if (vendor) vendor.status = status;
    return vendor;
  },

  // Users
  getUsers: async () => {
    await delay();
    return usersData.filter(u => u.role === 'user');
  }
};
