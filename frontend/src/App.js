import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, Mic, Home, LayoutGrid, Heart, User, ShoppingBag, 
  Plus, Minus, Trash2, Truck, Phone, MessageCircle, School, QrCode, 
  ChevronRight, Star, Clock, MapPin, Camera, Package, FileText, 
  Zap, LogOut, Shield, ChevronLeft, CreditCard, CheckCircle2, Share2, X,
  Send, Calendar, Percent, ShoppingCart, Download, Eye, Edit, ImagePlus, RefreshCcw, List, Sparkles, Loader2
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const compressImage = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 600;
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleSize;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
    };
  });
};

const Header = ({ cartCount, setActiveTab, activeTab, onBack }) => {
  const isSubPage = ['Details', 'Cart', 'Orders', 'Address', 'SchoolClass', 'Bills', 'Demand', 'AdminPanel', 'AdminAuth', 'Saved', 'Chat', 'Category'].includes(activeTab);

  return (
    <div className="bg-white p-4 sticky top-0 z-50 border-b flex justify-between items-center shadow-sm">
      <div className="flex items-center">
        {isSubPage ? (
          <button onClick={onBack} className="mr-3 p-1 active:scale-90 transition-transform" data-testid="back-button">
            <ChevronLeft className="text-pink-500 w-6 h-6" />
          </button>
        ) : (
          <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center mr-2 border border-pink-200">
            <Package className="text-pink-500 w-6 h-6" />
          </div>
        )}
        <div className="text-left">
          <h1 className="text-lg font-bold text-pink-600 leading-tight italic font-serif">पंडित पुस्तक</h1>
          <p className="text-[8px] text-pink-400 font-bold uppercase tracking-wider">बख्तियारपुर</p>
        </div>
      </div>
      <div className="relative cursor-pointer" onClick={() => setActiveTab('Cart')} data-testid="cart-button">
        <ShoppingBag className="w-6 h-6 text-pink-500" />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full ring-2 ring-white" data-testid="cart-count">
            {cartCount}
          </span>
        )}
      </div>
    </div>
  );
};

const App = () => {
  const [activeTab, setActiveTab] = useState('Home');
  const [products, setProducts] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminView, setAdminView] = useState('Menu');
  const [message, setMessage] = useState(null);
  const [payMethod, setPayMethod] = useState('UPI');
  const [authMode, setAuthMode] = useState('login');
  const [authData, setAuthData] = useState({ name: '', phone: '', password: '' });
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', price: '', old_price: '', author: '', desc: '', img: '', category: 'Books' });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [adminOrders, setAdminOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [newCategory, setNewCategory] = useState({ name: '', description: '', icon: '' });
  const [editingCategory, setEditingCategory] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetailsModal, setOrderDetailsModal] = useState(false);
  const [banners, setBanners] = useState([]);
  const [newBanner, setNewBanner] = useState({
    type: 'text',
    title: '',
    description: '',
    image_url: '',
    background_color: 'pink',
    link_type: null,
    link_value: '',
    button_text: '',
    is_active: true,
    display_order: 0
  });
  const [editingBanner, setEditingBanner] = useState(null);
  const [uploadingBannerImage, setUploadingBannerImage] = useState(false);
  const [schools, setSchools] = useState([]);
  const [deliveryZones, setDeliveryZones] = useState([]);
  const [settings, setSettings] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [newSchool, setNewSchool] = useState({ name: '', address: '', uniform_details: '' });
  const [newZone, setNewZone] = useState({ pincode: '', area_name: '', delivery_charge: 0, is_active: true });
  const [selectedSchoolFilter, setSelectedSchoolFilter] = useState(null);
  const [editingSchool, setEditingSchool] = useState(null);
  const [deliveryDetails, setDeliveryDetails] = useState({
    name: '',
    phone: '',
    address: '',
    pincode: ''
  });

  const sessionId = React.useMemo(() => localStorage.getItem('chat_session') || (() => {
    const id = 'session_' + Date.now();
    localStorage.setItem('chat_session', id);
    return id;
  })(), []);

  useEffect(() => {
    loadProducts();
    loadCategories();
    loadBanners();
    loadSchools();
    if (token) {
      loadUser();
    }
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
    const savedViewed = localStorage.getItem('recentlyViewed');
    if (savedViewed) {
      setRecentlyViewed(JSON.parse(savedViewed));
    }
  }, []);

  const loadSchools = async () => {
    try {
      const res = await axios.get(`${API}/schools`);
      setSchools(res.data);
    } catch (err) {
      console.error('Failed to load schools', err);
    }
  };

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('recentlyViewed', JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  const loadProducts = async (categoryFilter = null, schoolFilter = null) => {
    try {
      let url = `${API}/products`;
      const params = [];
      if (categoryFilter) params.push(`category=${encodeURIComponent(categoryFilter)}`);
      if (schoolFilter) params.push(`school=${encodeURIComponent(schoolFilter)}`);
      if (params.length > 0) url += `?${params.join('&')}`;
      
      const res = await axios.get(url);
      setProducts(res.data);
    } catch (err) {
      console.error('Failed to load products', err);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await axios.get(`${API}/categories`);
      setCategories(res.data);
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const loadBanners = async () => {
    try {
      const res = await axios.get(`${API}/banners?active_only=true`);
      setBanners(res.data);
    } catch (err) {
      console.error('Failed to load banners', err);
    }
  };

  const loadUser = async () => {
    try {
      const res = await axios.get(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(res.data);
      // Pre-fill delivery details from user profile
      setDeliveryDetails({
        name: res.data.name || '',
        phone: res.data.phone || '',
        address: res.data.addresses?.[0]?.address || '',
        pincode: res.data.addresses?.[0]?.pincode || ''
      });
    } catch (err) {
      console.error('Failed to load user', err);
      localStorage.removeItem('token');
      setToken(null);
    }
  };

  const loadOrders = async () => {
    try {
      const res = await axios.get(`${API}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to load orders', err);
    }
  };

  const loadWishlist = async () => {
    try {
      const res = await axios.get(`${API}/wishlist`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWishlist(res.data);
    } catch (err) {
      console.error('Failed to load wishlist', err);
    }
  };

  const loadAdminOrders = async () => {
    try {
      const res = await axios.get(`${API}/admin/orders`);
      setAdminOrders(res.data);
    } catch (err) {
      console.error('Failed to load admin orders', err);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`${API}/admin/orders/${orderId}/status?status=${newStatus}`);
      showStatus(`Order status updated to ${newStatus}!`);
      loadAdminOrders();
    } catch (err) {
      showStatus('Error updating status!');
    }
  };

  const deleteOrder = async (orderId) => {
    if (!window.confirm('क्या आप इस order को delete करना चाहते हैं?')) return;
    try {
      await axios.delete(`${API}/admin/orders/${orderId}`);
      showStatus('Order deleted!');
      loadAdminOrders();
    } catch (err) {
      showStatus('Error deleting order!');
    }
  };

  const sendWhatsAppMessage = (phone, orderDetails) => {
    const message = `नमस्ते! आपका Order #${orderDetails.id.substring(0, 8)} confirm हो गया है।\n\nItems: ${orderDetails.items.map(i => `${i.name} x${i.qty}`).join(', ')}\nTotal: ₹${orderDetails.total}\n\nधन्यवाद! - पंडित पुस्तक बख्तियारपुर`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const printInvoice = (order) => {
    const invoiceWindow = window.open('', '_blank');
    invoiceWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${order.id.substring(0, 8)}</title>
          <style>
            body { font-family: Arial; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .details { margin: 20px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background: #ec4899; color: white; }
            .total { font-size: 18px; font-weight: bold; text-align: right; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>पंडित पुस्तक</h1>
            <p>बख्तियारपुर, पटना - 803212</p>
            <p>Phone: 9608663140</p>
          </div>
          <div class="details">
            <p><strong>Invoice #:</strong> ${order.id.substring(0, 8)}</p>
            <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString('hi-IN')}</p>
            <p><strong>Customer:</strong> ${order.customer_name}</p>
            <p><strong>Phone:</strong> ${order.customer_phone}</p>
            <p><strong>Address:</strong> ${order.delivery_address?.address || 'N/A'}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.qty}</td>
                  <td>₹${item.price}</td>
                  <td>₹${item.price * item.qty}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="total">
            <p>Delivery: ₹${order.delivery_fee || 0}</p>
            <p>Total: ₹${order.total}</p>
            <p>Payment: ${order.payment_method}</p>
          </div>
        </body>
      </html>
    `);
    invoiceWindow.document.close();
    invoiceWindow.print();
  };

  const showStatus = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(null), 3000);
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
    showStatus(`${product.name} कार्ट में जुड़ा!`);
  };

  const onProductClick = (product) => {
    setSelectedProduct(product);
    setActiveTab('Details');
    if (!recentlyViewed.find(p => p.id === product.id)) {
      setRecentlyViewed([product, ...recentlyViewed.slice(0, 5)]);
    }
  };

  const handleBack = () => {
    if (activeTab === 'Details') { setActiveTab('Home'); setSelectedProduct(null); }
    else if (activeTab === 'Category') { setActiveTab('Home'); setSelectedCategory(null); }
    else if (activeTab === 'AdminPanel' && adminView !== 'Menu') setAdminView('Menu');
    else if (activeTab === 'Chat') setChatOpen(false);
    else if (['Orders', 'Saved', 'Address', 'SchoolClass', 'Bills', 'Demand', 'AdminAuth', 'AdminPanel'].includes(activeTab)) setActiveTab('Profile');
    else setActiveTab('Home');
  };

  const handleAuth = async () => {
    try {
      if (authMode === 'register') {
        const res = await axios.post(`${API}/auth/register`, authData);
        setToken(res.data.token);
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        showStatus('रजिस्ट्रेशन सफल!');
        setActiveTab('Home');
      } else {
        const res = await axios.post(`${API}/auth/login`, { phone: authData.phone, password: authData.password });
        setToken(res.data.token);
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        showStatus('लॉगिन सफल!');
        setActiveTab('Home');
      }
    } catch (err) {
      showStatus(err.response?.data?.detail || 'Error occurred');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    showStatus('लॉगआउट हो गया!');
    setActiveTab('Home');
  };

  const handleOrder = async () => {
    // Validate delivery details
    if (!deliveryDetails.name || !deliveryDetails.phone || !deliveryDetails.address || !deliveryDetails.pincode) {
      showStatus('कृपया सभी delivery details भरें!');
      return;
    }

    if (deliveryDetails.phone.length !== 10) {
      showStatus('Phone number 10 digits का होना चाहिए!');
      return;
    }

    if (deliveryDetails.pincode.length !== 6) {
      showStatus('Pincode 6 digits का होना चाहिए!');
      return;
    }

    try {
      const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
      const delivery = cartTotal > 0 && cartTotal < 999 ? 29 : 0;
      const total = cartTotal + delivery + 5;

      const orderData = {
        items: cart.map(item => ({
          product_id: item.id,
          name: item.name,
          price: item.price,
          qty: item.qty
        })),
        total,
        delivery_fee: delivery,
        payment_method: payMethod,
        delivery_address: {
          address: deliveryDetails.address,
          pincode: deliveryDetails.pincode,
          name: deliveryDetails.name,
          phone: deliveryDetails.phone
        },
        customer_name: deliveryDetails.name,
        customer_phone: deliveryDetails.phone
      };

      if (payMethod === 'UPI' && total > 100) {
        const razorpayOrder = await axios.post(`${API}/payments/razorpay/create-order`, { amount: Math.round(total) });
        orderData.razorpay_order_id = razorpayOrder.data.order_id || razorpayOrder.data.id;
      }

      await axios.post(`${API}/orders`, orderData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setOrderSuccess(true);
      setCart([]);
      showStatus('ऑर्डर सफल!');
      setTimeout(() => {
        setOrderSuccess(false);
        setActiveTab('Orders');
        loadOrders();
      }, 2000);
    } catch (err) {
      showStatus(err.response?.data?.detail || 'ऑर्डर में समस्या!');
      console.error(err);
    }
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMsg = chatInput;
    setChatMessages([...chatMessages, { role: 'user', text: userMsg }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await axios.post(`${API}/chat/message`, {
        session_id: sessionId,
        message: userMsg
      });
      setChatMessages(prev => [...prev, { role: 'bot', text: res.data.response }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'bot', text: 'माफ़ करें, अभी जवाब नहीं दे पा रहे। WhatsApp करें: 9608663140' }]);
    }
    setChatLoading(false);
  };

  const uploadToCloudinary = async (file) => {
    try {
      setUploadingImage(true);
      const sigRes = await axios.get(`${API}/cloudinary/signature?folder=products`);
      
      if (sigRes.data.error) {
        const compressed = await compressImage(file);
        setNewItem({ ...newItem, img: compressed });
        showStatus('फोटो लोकल में सेव हुई (Cloudinary not configured)');
        setUploadingImage(false);
        return;
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', sigRes.data.api_key);
      formData.append('timestamp', sigRes.data.timestamp);
      formData.append('signature', sigRes.data.signature);
      formData.append('folder', sigRes.data.folder);

      const uploadRes = await axios.post(
        `https://api.cloudinary.com/v1_1/${sigRes.data.cloud_name}/image/upload`,
        formData
      );

      setNewItem({ ...newItem, img: uploadRes.data.secure_url });
      showStatus('फोटो अपलोड हो गयी!');
    } catch (err) {
      const compressed = await compressImage(file);
      setNewItem({ ...newItem, img: compressed });
      showStatus('फोटो लोकल में सेव हुई');
    }
    setUploadingImage(false);
  };

  const handleAddProduct = async () => {
    if (!newItem.name || !newItem.price || !newItem.img) {
      showStatus('सब कुछ भरें!');
      return;
    }

    try {
      await axios.post(`${API}/products`, {
        name: newItem.name,
        price: parseFloat(newItem.price),
        old_price: newItem.old_price ? parseFloat(newItem.old_price) : null,
        author: newItem.author,
        desc: newItem.desc,
        img: newItem.img,
        category: newItem.category
      });
      showStatus('सामान पब्लिश हो गया!');
      setNewItem({ name: '', price: '', old_price: '', author: '', desc: '', img: '', category: 'Books' });
      loadProducts();
    } catch (err) {
      showStatus('Error adding product');
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await axios.delete(`${API}/products/${productId}`);
      showStatus('Product deleted!');
      loadProducts();
    } catch (err) {
      showStatus('Error deleting product');
    }
  };

  const toggleWishlist = async (productId) => {
    if (!token) {
      showStatus('पहले लॉगिन करें!');
      return;
    }

    try {
      const isInWishlist = wishlist.find(p => p.id === productId);
      if (isInWishlist) {
        await axios.delete(`${API}/wishlist/remove/${productId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        showStatus('Wishlist से हटा दिया!');
      } else {
        await axios.post(`${API}/wishlist/add?product_id=${productId}`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        showStatus('Wishlist में जोड़ा!');
      }
      loadWishlist();
    } catch (err) {
      showStatus('Error updating wishlist');
    }
  };

  useEffect(() => {
    if (activeTab === 'Orders' && token) {
      loadOrders();
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'Saved' && token) {
      loadWishlist();
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'AdminPanel' && adminView === 'Orders') {
      loadAdminOrders();
    }
  }, [activeTab, adminView]);

  const renderHome = () => (
    <div className="animate-fadeIn pb-24 bg-gray-50" data-testid="home-page">
      <div className="flex overflow-x-auto gap-3 p-4 no-scrollbar">
        {banners.length > 0 ? banners.map((banner) => {
          const bgColors = {
            pink: 'from-pink-500 to-pink-400',
            blue: 'from-blue-500 to-blue-400',
            green: 'from-green-500 to-green-400',
            orange: 'from-orange-500 to-orange-400',
            purple: 'from-purple-500 to-purple-400',
            gradient: 'from-pink-500 via-purple-500 to-blue-500'
          };
          
          const isImageBanner = banner.type === 'image' && banner.image_url;
          
          return (
            <div 
              key={banner.id} 
              onClick={() => {
                if (banner.link_type === 'product' && banner.link_value) {
                  const product = products.find(p => p.id === banner.link_value);
                  if (product) onProductClick(product);
                } else if (banner.link_type === 'category' && banner.link_value) {
                  setSelectedCategory(banner.link_value);
                  setActiveTab('Category');
                  loadProducts(banner.link_value);
                } else if (banner.link_type === 'external' && banner.link_value) {
                  window.open(banner.link_value, '_blank');
                }
              }}
              className={`min-w-[85%] h-36 ${isImageBanner ? 'bg-gray-900' : `bg-gradient-to-r ${bgColors[banner.background_color] || bgColors.pink}`} rounded-[2rem] p-6 text-white shadow-lg flex flex-col justify-center text-left relative overflow-hidden ${banner.link_type ? 'cursor-pointer active:scale-95 transition-transform' : ''}`}
            >
              {isImageBanner && (
                <img src={banner.image_url} className="absolute inset-0 w-full h-full object-cover" alt={banner.title} />
              )}
              <div className="relative z-10">
                <h2 className={`text-lg font-black italic ${isImageBanner ? 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]' : ''}`}>{banner.title}</h2>
                {banner.description && (
                  <p className={`text-[10px] font-bold uppercase tracking-widest opacity-90 ${isImageBanner ? 'drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]' : ''}`}>
                    {banner.description}
                  </p>
                )}
                {banner.button_text && (
                  <button className={`mt-2 ${isImageBanner ? 'bg-white text-gray-900 shadow-lg' : 'bg-white/20 backdrop-blur-sm border border-white/30'} px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-wider`}>
                    {banner.button_text}
                  </button>
                )}
              </div>
            </div>
          );
        }) : (
          <>
            <div className="min-w-[85%] h-36 bg-gradient-to-r from-pink-500 to-pink-400 rounded-[2rem] p-6 text-white shadow-lg flex flex-col justify-center text-left">
              <h2 className="text-lg font-black italic">Session 2026!</h2>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-90">All School Sets Ready</p>
            </div>
            <div className="min-w-[85%] h-36 bg-gradient-to-r from-blue-500 to-blue-400 rounded-[2rem] p-6 text-white shadow-lg flex flex-col justify-center text-left">
              <h2 className="text-lg font-black italic">Free Delivery!</h2>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-90">Orders Above ₹999</p>
            </div>
          </>
        )}
      </div>

      <div className="px-4 mb-6">
        <div className="flex items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100 gap-3 text-gray-400">
          <Search className="w-5 h-5 text-gray-300" />
          <input type="text" placeholder="किताब या स्कूल खोजें..." className="bg-transparent outline-none flex-1 text-sm font-bold" data-testid="search-input" />
          <Mic className="w-5 h-5 text-pink-500" />
        </div>
      </div>

      {/* Schools Section - Option 1: Icon Cards */}
      {schools.length > 0 && (
        <div className="px-4 mb-6 text-left">
          <h3 className="font-bold text-gray-400 mb-3 text-[10px] uppercase tracking-widest flex items-center gap-2">
            <School className="w-3 h-3" /> Schools
          </h3>
          <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2">
            <div 
              onClick={() => {
                setSelectedSchoolFilter(null);
                loadProducts();
              }}
              className={`min-w-[75px] bg-white rounded-[20px] p-3 border-2 cursor-pointer text-center active:scale-95 transition-transform ${!selectedSchoolFilter ? 'border-pink-500' : 'border-gray-100'}`}
            >
              <div className="text-3xl mb-1">🏫</div>
              <p className="text-[9px] font-black uppercase text-gray-700">All</p>
            </div>
            {schools.map((school) => (
              <div 
                key={school.id}
                onClick={() => {
                  setSelectedSchoolFilter(school.name);
                  loadProducts(null, school.name);
                }}
                className={`min-w-[75px] bg-white rounded-[20px] p-3 border-2 cursor-pointer text-center active:scale-95 transition-transform ${selectedSchoolFilter === school.name ? 'border-pink-500' : 'border-gray-100'}`}
                data-testid={`school-filter-${school.id}`}
              >
                <div className="text-3xl mb-1">🏫</div>
                <p className="text-[9px] font-black uppercase text-gray-700 line-clamp-2">{school.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {recentlyViewed.length > 0 && (
        <div className="px-4 mb-6 text-left">
          <h3 className="font-bold text-gray-400 mb-3 text-[10px] uppercase tracking-widest flex items-center gap-2"><Eye className="w-3 h-3" /> हाल ही में देखे गए</h3>
          <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2">
            {recentlyViewed.map((p) => (
              <div key={p.id} onClick={() => onProductClick(p)} className="min-w-[80px] text-center cursor-pointer" data-testid={`recent-product-${p.id}`}>
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border flex items-center justify-center overflow-hidden mb-1">
                  <img src={p.img} className="w-full h-full object-cover" alt={p.name} />
                </div>
                <p className="text-[8px] font-black line-clamp-1 text-gray-500 uppercase">{p.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="px-4 text-left">
        <h3 className="font-bold text-gray-800 mb-4 text-[11px] uppercase tracking-widest flex items-center gap-2"><Star className="w-3 h-3 text-pink-500 fill-pink-500" /> New Arrivals</h3>
        <div className="grid grid-cols-2 gap-4">
          {products.map((prod) => (
            <div key={prod.id} className="bg-white rounded-[2.5rem] p-3 border border-gray-100 shadow-sm relative group overflow-hidden active:scale-95 transition-transform" data-testid={`product-${prod.id}`}>
              <div onClick={() => onProductClick(prod)} className="w-full aspect-square bg-gray-50 rounded-3xl mb-3 flex items-center justify-center overflow-hidden cursor-pointer">
                <img src={prod.img} className="w-full h-full object-cover" alt={prod.name} />
              </div>
              <h4 onClick={() => onProductClick(prod)} className="text-[10px] font-black text-gray-800 line-clamp-1 cursor-pointer uppercase">{prod.name}</h4>
              <div className="flex justify-between items-center mt-1">
                <div className="flex flex-col font-black">
                  <span className="text-pink-600 text-xs">₹{prod.price}</span>
                  <span className="text-[8px] text-gray-300 line-through">₹{prod.old_price || prod.price + 50}</span>
                </div>
                <button onClick={() => addToCart(prod)} className="bg-pink-100 text-pink-600 p-1.5 rounded-lg active:scale-90" data-testid={`add-to-cart-${prod.id}`}><Plus className="w-4 h-4" /></button>
              </div>
              <button onClick={() => { addToCart(prod); setActiveTab('Cart'); }} className="w-full mt-3 bg-pink-500 text-white py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-md" data-testid={`buy-now-${prod.id}`}>Buy Now</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderDetails = () => selectedProduct && (
    <div className="animate-fadeIn pb-32 bg-white min-h-screen relative text-left" data-testid="product-details">
      <div className="p-4 flex justify-between items-center">
        <span className="bg-pink-100 text-pink-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter">
          {selectedProduct.discount || "SALE"}
        </span>
        <div className="flex gap-4">
          <Share2 className="w-5 h-5 text-gray-400" />
          <Heart 
            className={`w-5 h-5 cursor-pointer ${wishlist.find(p => p.id === selectedProduct.id) ? 'fill-pink-500 text-pink-500' : 'text-gray-400'}`}
            onClick={() => toggleWishlist(selectedProduct.id)}
            data-testid="wishlist-toggle"
          />
        </div>
      </div>
      <div className="w-full aspect-square bg-pink-50 flex items-center justify-center overflow-hidden mb-6">
        <img src={selectedProduct.img} className="w-full h-full object-cover" alt={selectedProduct.name} />
      </div>
      <div className="px-5">
        <h2 className="text-2xl font-black text-gray-800 leading-tight uppercase italic">{selectedProduct.name}</h2>
        <p className="text-gray-400 font-bold text-sm mb-4 uppercase">{selectedProduct.author}</p>
        <div className="flex items-center gap-3 mb-6">
          <span className="text-3xl font-black text-pink-600">₹{selectedProduct.price}</span>
          <span className="text-pink-200 font-bold text-sm line-through">₹{selectedProduct.old_price || selectedProduct.price + 50}</span>
        </div>

        <div className="bg-gray-50 rounded-2xl p-4 mb-6 grid grid-cols-2 gap-y-4">
          <div><p className="text-[9px] font-bold text-gray-400 uppercase">Publisher</p><p className="text-xs font-black">{selectedProduct.publisher || 'Bharti Bhawan'}</p></div>
          <div><p className="text-[9px] font-bold text-gray-400 uppercase">Language</p><p className="text-xs font-black">{selectedProduct.lang || 'English'}</p></div>
          <div><p className="text-[9px] font-bold text-gray-400 uppercase">Pages</p><p className="text-xs font-black">{selectedProduct.pages || '450'}</p></div>
          <div><p className="text-[9px] font-bold text-gray-400 uppercase">Edition</p><p className="text-xs font-black">{selectedProduct.edition || '2025'}</p></div>
        </div>

        <h3 className="font-black text-sm mb-2 uppercase tracking-widest text-gray-400">Description</h3>
        <p className="text-sm text-gray-500 leading-relaxed mb-8">{selectedProduct.desc}</p>

        {/* Recently Viewed Section */}
        {recentlyViewed.length > 1 && (
          <div className="mb-8">
            <h3 className="font-bold text-gray-800 mb-4 text-[11px] uppercase tracking-widest flex items-center gap-2">
              <Clock className="w-4 h-4 text-pink-500" /> हाल ही में देखे गए
            </h3>
            <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2">
              {recentlyViewed.filter(p => p.id !== selectedProduct.id).slice(0, 5).map((p) => (
                <div key={p.id} onClick={() => onProductClick(p)} className="min-w-[120px] bg-gray-50 rounded-2xl p-3 cursor-pointer active:scale-95 transition-transform border border-gray-100">
                  <div className="w-full aspect-square bg-white rounded-xl mb-2 flex items-center justify-center overflow-hidden">
                    <img src={p.img} className="w-full h-full object-cover" alt={p.name} />
                  </div>
                  <h4 className="text-[9px] font-black line-clamp-1 uppercase text-gray-700">{p.name}</h4>
                  <p className="text-pink-600 text-[10px] font-black">₹{p.price}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Similar Products Section */}
        <div className="mb-24">
          <h3 className="font-bold text-gray-800 mb-4 text-[11px] uppercase tracking-widest flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-pink-500" /> समान प्रोडक्ट्स
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {products
              .filter(p => p.id !== selectedProduct.id && (p.category === selectedProduct.category || p.school === selectedProduct.school))
              .slice(0, 4)
              .map((prod) => (
                <div key={prod.id} className="bg-gray-50 rounded-[2rem] p-3 border border-gray-100 active:scale-95 transition-transform">
                  <div onClick={() => onProductClick(prod)} className="w-full aspect-square bg-white rounded-2xl mb-3 flex items-center justify-center overflow-hidden cursor-pointer">
                    <img src={prod.img} className="w-full h-full object-cover" alt={prod.name} />
                  </div>
                  <h4 onClick={() => onProductClick(prod)} className="text-[10px] font-black text-gray-800 line-clamp-1 cursor-pointer uppercase">{prod.name}</h4>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-pink-600 text-xs font-black">₹{prod.price}</span>
                    <button onClick={() => addToCart(prod)} className="bg-pink-100 text-pink-600 p-1.5 rounded-lg active:scale-90"><Plus className="w-3 h-3" /></button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
      
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex gap-3 z-[100] shadow-lg max-w-md mx-auto">
        <button onClick={() => addToCart(selectedProduct)} className="flex-1 border-2 border-pink-500 text-pink-500 font-black py-4 rounded-2xl text-[10px] uppercase flex items-center justify-center gap-2 active:bg-pink-50" data-testid="add-to-cart-details"><ShoppingCart className="w-4 h-4" /> Add to Cart</button>
        <button onClick={() => { addToCart(selectedProduct); setActiveTab('Cart'); }} className="flex-1 bg-pink-500 text-white font-black py-4 rounded-2xl text-[10px] uppercase shadow-lg flex items-center justify-center gap-2 active:scale-95" data-testid="buy-now-details"><Zap className="w-4 h-4 fill-white" /> Buy Now</button>
      </div>
    </div>
  );

  const renderCart = () => {
    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const delivery = cartTotal > 0 && cartTotal < 999 ? 29 : 0;
    const finalBill = cartTotal + delivery + 5;

    return (
      <div className="p-4 pb-32 animate-fadeIn bg-gray-50 min-h-screen text-left" data-testid="cart-page">
        <h2 className="text-xl font-black text-gray-800 mb-6 uppercase italic flex items-center gap-2"><ShoppingBag className="w-6 h-6 text-pink-500" /> My Bag</h2>
        
        {cart.length === 0 ? (
          <div className="p-20 text-center opacity-30 flex flex-col items-center h-[70vh] justify-center">
            <ShoppingBag className="w-16 h-16 mb-4" /><p className="font-black uppercase italic tracking-widest text-xs">झोला खाली है</p>
          </div>
        ) : (
          <div className="space-y-4">
            {cart.map(item => (
              <div key={item.id} className="flex bg-white p-3 rounded-[2rem] items-center justify-between border border-gray-100 shadow-sm" data-testid={`cart-item-${item.id}`}>
                <div className="flex items-center gap-3">
                  <img src={item.img} className="w-14 h-14 rounded-2xl object-cover" alt={item.name} />
                  <div className="font-black">
                    <h4 className="text-[11px] uppercase line-clamp-1">{item.name}</h4>
                    <p className="text-pink-600 text-[10px]">₹{item.price} x {item.qty}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setCart(cart.map(i => i.id === item.id ? { ...i, qty: Math.max(1, i.qty - 1) } : i))} className="p-1 text-gray-400" data-testid={`decrease-qty-${item.id}`}><Minus className="w-3 h-3" /></button>
                  <span className="text-xs font-black" data-testid={`qty-${item.id}`}>{item.qty}</span>
                  <button onClick={() => setCart(cart.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i))} className="p-1 text-gray-400" data-testid={`increase-qty-${item.id}`}><Plus className="w-3 h-3" /></button>
                  <button onClick={() => setCart(cart.filter(i => i.id !== item.id))} className="p-1 text-red-400 ml-2" data-testid={`remove-${item.id}`}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}

            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100">
              <h4 className="text-[10px] font-black uppercase text-gray-400 mb-4 tracking-widest">Payment Methods</h4>
              <div className="space-y-3">
                {[{id: 'UPI', label: 'UPI Scan & Pay', icon: QrCode}, {id: 'COD', label: 'Cash on Delivery', icon: Truck}, {id: 'Snapmint', label: 'Snapmint EMI', icon: Percent}].map(method => (
                  <div 
                    key={method.id}
                    onClick={() => setPayMethod(method.id)} 
                    className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all cursor-pointer ${payMethod === method.id ? 'border-pink-500 bg-pink-50' : 'border-gray-50'}`}
                    data-testid={`payment-method-${method.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <method.icon className={`w-5 h-5 ${payMethod === method.id ? 'text-pink-500' : 'text-gray-400'}`} />
                      <span className={`text-xs font-black uppercase tracking-widest ${payMethod === method.id ? 'text-pink-600' : 'text-gray-500'}`}>{method.label}</span>
                    </div>
                    {payMethod === method.id && <CheckCircle2 className="w-4 h-4 text-pink-500" />}
                  </div>
                ))}
              </div>

              {payMethod === 'UPI' && (
                <div className="mt-4 p-4 border-2 border-dashed border-pink-200 bg-pink-50/50 rounded-2xl text-center animate-fadeIn">
                  <QrCode className="w-24 h-24 mx-auto mb-2 bg-white p-2 rounded-xl shadow-sm" />
                  <p className="text-[10px] font-black text-gray-600">UPI ID: 9608663140@upi</p>
                </div>
              )}
            </div>

             {/* Delivery Details Form */}
             <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100">
               <h4 className="text-[10px] font-black uppercase text-gray-400 mb-4 tracking-widest flex items-center gap-2">
                 <MapPin className="w-4 h-4" /> Delivery Details
               </h4>
               <div className="space-y-3">
                 <input type="text" placeholder="Your Name *" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none focus:ring-2 focus:ring-pink-200" value={deliveryDetails.name} onChange={(e) => setDeliveryDetails({...deliveryDetails, name: e.target.value})} data-testid="delivery-name" />
                 <input type="tel" placeholder="Phone Number (10 digits) *" maxLength="10" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none focus:ring-2 focus:ring-pink-200" value={deliveryDetails.phone} onChange={(e) => setDeliveryDetails({...deliveryDetails, phone: e.target.value.replace(/\D/g, '')})} data-testid="delivery-phone" />
                 <textarea placeholder="Full Address *" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none focus:ring-2 focus:ring-pink-200 min-h-[80px]" value={deliveryDetails.address} onChange={(e) => setDeliveryDetails({...deliveryDetails, address: e.target.value})} data-testid="delivery-address" />
                 <input type="tel" placeholder="Pincode (6 digits) *" maxLength="6" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none focus:ring-2 focus:ring-pink-200" value={deliveryDetails.pincode} onChange={(e) => setDeliveryDetails({...deliveryDetails, pincode: e.target.value.replace(/\D/g, '')})} data-testid="delivery-pincode" />
               </div>
             </div>


            <div className="bg-white p-6 rounded-[2rem] shadow-xl border-t-4 border-pink-500">
              <div className="space-y-2 text-[11px] font-bold text-gray-500 mb-4 font-black">
                <div className="flex justify-between"><span>Subtotal</span><span data-testid="subtotal">₹{cartTotal}</span></div>
                <div className="flex justify-between"><span>Delivery</span><span className={delivery === 0 ? 'text-green-500' : ''} data-testid="delivery">{delivery === 0 ? 'FREE' : `₹${delivery}`}</span></div>
                <div className="flex justify-between"><span>Fee</span><span>₹5</span></div>
                <hr className="border-pink-50" />
                <div className="flex justify-between text-base font-black text-pink-600 uppercase italic"><span>Total</span><span data-testid="total">₹{finalBill}</span></div>
              </div>
              <button onClick={handleOrder} className="w-full bg-pink-500 text-white font-black py-4 rounded-xl shadow-lg uppercase text-xs" data-testid="confirm-order">Confirm Order</button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderProfile = () => (
    <div className="bg-gray-50 min-h-screen pb-24 animate-fadeIn text-left" data-testid="profile-page">
      {!token ? (
        <div className="p-10 flex flex-col items-center justify-center min-h-[70vh]">
          <User className="w-20 h-20 text-pink-500 mb-8" />
          <h2 className="text-xl font-black uppercase tracking-widest italic mb-6">Login / Register</h2>
          <div className="w-full space-y-4">
            <input 
              type="text" 
              placeholder="नाम" 
              className="w-full bg-white border-2 border-gray-100 rounded-2xl p-4 text-sm font-black outline-none focus:border-pink-300" 
              value={authData.name}
              onChange={(e) => setAuthData({ ...authData, name: e.target.value })}
              data-testid="auth-name"
            />
            <input 
              type="tel" 
              placeholder="फोन नंबर" 
              className="w-full bg-white border-2 border-gray-100 rounded-2xl p-4 text-sm font-black outline-none focus:border-pink-300" 
              value={authData.phone}
              onChange={(e) => setAuthData({ ...authData, phone: e.target.value })}
              data-testid="auth-phone"
            />
            <input 
              type="password" 
              placeholder="पासवर्ड" 
              className="w-full bg-white border-2 border-gray-100 rounded-2xl p-4 text-sm font-black outline-none focus:border-pink-300" 
              value={authData.password}
              onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
              data-testid="auth-password"
            />
            <button onClick={handleAuth} className="w-full bg-pink-500 text-white font-black py-4 rounded-2xl uppercase text-xs shadow-lg" data-testid="auth-submit">
              {authMode === 'register' ? 'Register' : 'Login'}
            </button>
            <p className="text-center text-[10px] font-bold text-gray-400">
              {authMode === 'register' ? 'Already have account?' : "Don't have account?"}{' '}
              <span className="text-pink-500 cursor-pointer" onClick={() => setAuthMode(authMode === 'register' ? 'login' : 'register')} data-testid="toggle-auth-mode">
                {authMode === 'register' ? 'Login' : 'Register'}
              </span>
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center py-12 bg-white mb-4 rounded-b-[3.5rem] shadow-sm">
            <div className="w-32 h-32 bg-pink-50 rounded-full border-4 border-white shadow-md flex items-center justify-center relative shadow-pink-100">
              <User className="w-16 h-16 text-pink-200" />
            </div>
            <h2 className="mt-4 text-2xl font-black text-gray-800 uppercase italic tracking-tighter">{user?.name || 'USER'}</h2>
            <p className="text-gray-400 text-[10px] font-black mt-1 tracking-widest">+91 {user?.phone}</p>
          </div>
          <div className="px-4 space-y-3 pb-10">
            {[
              { id: 'Orders', title: 'मेरे ऑर्डर्स', sub: 'ORDER HISTORY', icon: Package },
              { id: 'Saved', title: 'विशलिस्ट', sub: 'SAVED FOR LATER', icon: Heart },
              { id: 'Address', title: 'सेव एड्रेस', sub: 'BAKHTIARPUR 803212', icon: MapPin },
              { id: 'SchoolClass', title: 'स्कूल और क्लास', sub: 'DAV SCHOOL - 10TH', icon: School },
              { id: 'Demand', title: 'किताब की मांग', sub: 'DEMAND CENTER', icon: Zap },
              { id: 'Help', title: 'सहायता केंद्र', sub: 'WHATSAPP SUPPORT', icon: MessageCircle },
              { id: 'Logout', title: 'लॉगआउट', sub: 'SIGN OUT', icon: LogOut },
            ].map((item) => (
              <div 
                key={item.id} 
                onClick={() => item.id === 'Help' ? window.open('https://wa.me/919608663140') : item.id === 'Logout' ? handleLogout() : setActiveTab(item.id)} 
                className="flex items-center justify-between bg-white p-5 rounded-[2.5rem] shadow-sm border border-gray-50 active:scale-95 cursor-pointer"
                data-testid={`profile-menu-${item.id}`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 shadow-inner"><item.icon className="w-6 h-6 text-pink-500" /></div>
                  <div className="text-left font-black tracking-tighter uppercase"><h4 className="text-sm tracking-tighter">{item.title}</h4><p className="text-[9px] text-gray-400 font-bold">{item.sub}</p></div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );

  const renderOrders = () => (
    <div className="p-4 space-y-4 animate-fadeIn pb-24" data-testid="orders-page">
      <h2 className="text-xl font-black text-gray-800 mb-4 uppercase italic">My Orders</h2>
      {orders.length === 0 ? (
        <div className="p-20 text-center opacity-30 flex flex-col items-center">
          <Package className="w-16 h-16 mb-4" /><p className="font-black uppercase italic tracking-widest text-xs">कोई ऑर्डर नहीं</p>
        </div>
      ) : (
        orders.map(o => (
          <div key={o.id} className="bg-white p-5 rounded-[2.5rem] flex justify-between shadow-sm" data-testid={`order-${o.id}`}>
            <div>
              <p className="text-[9px] font-black text-gray-400 uppercase">ID: {o.id.substring(0, 8)}</p>
              <h4 className="text-xs font-black uppercase italic">{o.items?.[0]?.name || 'Order'}</h4>
              <p className="text-pink-600 text-sm font-black italic">₹{o.total}</p>
            </div>
            <span className="text-[8px] font-black bg-green-50 text-green-500 px-3 py-1 rounded-full uppercase tracking-widest h-fit">{o.status}</span>
          </div>
        ))
      )}
    </div>
  );

  const renderSaved = () => (
    <div className="p-4 space-y-4 animate-fadeIn pb-24" data-testid="saved-page">
      <h2 className="text-xl font-black text-gray-800 mb-4 uppercase italic">Wishlist</h2>
      {wishlist.length === 0 ? (
        <div className="p-20 text-center opacity-30 flex flex-col items-center">
          <Heart className="w-16 h-16 mb-4" /><p className="font-black uppercase italic tracking-widest text-xs">कुछ सेव नहीं है</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {wishlist.map(prod => (
            <div key={prod.id} className="bg-white rounded-[2.5rem] p-3 border border-gray-100 shadow-sm" data-testid={`wishlist-product-${prod.id}`}>
              <div onClick={() => onProductClick(prod)} className="w-full aspect-square bg-gray-50 rounded-3xl mb-3 flex items-center justify-center overflow-hidden cursor-pointer">
                <img src={prod.img} className="w-full h-full object-cover" alt={prod.name} />
              </div>
              <h4 className="text-[10px] font-black text-gray-800 line-clamp-1 uppercase">{prod.name}</h4>
              <p className="text-pink-600 text-xs font-black">₹{prod.price}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderCategory = () => (
    <div className="animate-fadeIn pb-24 bg-gray-50 min-h-screen" data-testid="category-page">
      <div className="p-4">
        <h2 className="text-xl font-black text-gray-800 mb-6 uppercase italic">Categories</h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          {categories.map(cat => (
            <div 
              key={cat.id} 
              onClick={() => { setSelectedCategory(cat.name); loadProducts(cat.name); }}
              className={`bg-white p-6 rounded-[2.5rem] shadow-sm border-2 cursor-pointer active:scale-95 transition-all ${selectedCategory === cat.name ? 'border-pink-500' : 'border-gray-100'}`}
              data-testid={`category-${cat.id}`}
            >
              <div className="text-5xl mb-3 text-center">{cat.icon || '📦'}</div>
              <h3 className="text-sm font-black text-gray-800 uppercase text-center">{cat.name}</h3>
              {cat.description && <p className="text-[9px] text-gray-400 text-center mt-1 font-bold">{cat.description}</p>}
            </div>
          ))}
        </div>
        
        {selectedCategory && (
          <div className="text-left">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800 text-[11px] uppercase tracking-widest flex items-center gap-2">
                <Star className="w-3 h-3 text-pink-500 fill-pink-500" /> {selectedCategory}
              </h3>
              <button onClick={() => { setSelectedCategory(null); loadProducts(); }} className="text-pink-500 text-[10px] font-black">सभी देखें</button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {products.map(prod => (
                <div key={prod.id} className="bg-white rounded-[2.5rem] p-3 border border-gray-100 shadow-sm active:scale-95 transition-transform">
                  <div onClick={() => onProductClick(prod)} className="w-full aspect-square bg-gray-50 rounded-3xl mb-3 flex items-center justify-center overflow-hidden cursor-pointer">
                    <img src={prod.img} className="w-full h-full object-cover" alt={prod.name} />
                  </div>
                  <h4 onClick={() => onProductClick(prod)} className="text-[10px] font-black text-gray-800 line-clamp-1 cursor-pointer uppercase">{prod.name}</h4>
                  <div className="flex justify-between items-center mt-1">
                    <div className="flex flex-col font-black">
                      <span className="text-pink-600 text-xs">₹{prod.price}</span>
                      <span className="text-[8px] text-gray-300 line-through">₹{prod.old_price || prod.price + 50}</span>
                    </div>
                    <button onClick={() => addToCart(prod)} className="bg-pink-100 text-pink-600 p-1.5 rounded-lg active:scale-90"><Plus className="w-4 h-4" /></button>
                  </div>
                  <button onClick={() => { addToCart(prod); setActiveTab('Cart'); }} className="w-full mt-3 bg-pink-500 text-white py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-md">Buy Now</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderAdminPanel = () => (
    <div className="p-4 bg-gray-50 min-h-screen pb-24 text-left" data-testid="admin-panel">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-black text-gray-800 uppercase italic tracking-tighter">Merchant Dashboard</h2>
        <button onClick={() => { setIsAdminLoggedIn(false); setActiveTab('Home'); }} className="text-red-500 font-black text-[10px] uppercase" data-testid="admin-logout">Logout</button>
      </div>
      {adminView === 'Menu' ? (
        <div className="grid grid-cols-2 gap-4">
          {[
            { id: 'Items', label: 'Items Bar', icon: List, color: 'bg-green-400' },
            { id: 'Orders', label: 'Orders', icon: Package, color: 'bg-orange-400' },
            { id: 'Categories', label: 'Categories', icon: LayoutGrid, color: 'bg-purple-400' },
            { id: 'Banners', label: 'Banners', icon: ImagePlus, color: 'bg-cyan-400' },
            { id: 'Schools', label: 'Schools', icon: School, color: 'bg-yellow-400' },
            { id: 'Delivery', label: 'Delivery', icon: Truck, color: 'bg-blue-400' },
            { id: 'Settings', label: 'Settings', icon: Shield, color: 'bg-gray-600' },
            { id: 'Notifications', label: 'Notifications', icon: RefreshCcw, color: 'bg-red-400' },
          ].map(m => (
            <div key={m.id} onClick={() => {
              setAdminView(m.id);
              if (m.id === 'Schools') axios.get(`${API}/schools`).then(res => setSchools(res.data));
              if (m.id === 'Delivery') axios.get(`${API}/delivery-zones`).then(res => setDeliveryZones(res.data));
              if (m.id === 'Settings') axios.get(`${API}/settings`).then(res => setSettings(res.data));
              if (m.id === 'Notifications') axios.get(`${API}/notifications`).then(res => setNotifications(res.data));
            }} className={`${m.color} p-6 rounded-[2.5rem] text-white shadow-lg active:scale-95 transition-all cursor-pointer`} data-testid={`admin-menu-${m.id}`}>
              <m.icon className="w-8 h-8 mb-2" /><h4 className="text-sm font-black tracking-tight uppercase">{m.label}</h4>
            </div>
          ))}
        </div>
      ) : adminView === 'Items' ? (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm mb-6">
            <h3 className="font-black text-xs uppercase tracking-widest text-pink-500 mb-4 flex items-center gap-2"><Sparkles className="w-4 h-4" /> Add New Item</h3>
            <div className="space-y-4">
              <div className="relative w-full h-40 bg-gray-50 border-2 border-dashed border-gray-200 rounded-[2rem] flex flex-col items-center justify-center overflow-hidden">
                {uploadingImage ? <Loader2 className="w-10 h-10 text-pink-500 animate-spin" /> : newItem.img ? <img src={newItem.img} className="w-full h-full object-cover" alt="Preview" /> : <><Camera className="w-10 h-10 text-gray-300 mb-2" /><span className="text-[10px] font-black text-gray-400 uppercase">Click to add Photo</span></>}
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => { if (e.target.files[0]) uploadToCloudinary(e.target.files[0]); }} data-testid="product-image-upload" />
              </div>
              <input type="text" placeholder="Book Name" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} data-testid="product-name" />
              <div className="flex gap-3">
                <input type="number" placeholder="MRP" className="flex-1 p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={newItem.old_price} onChange={(e) => setNewItem({ ...newItem, old_price: e.target.value })} data-testid="product-mrp" />
                <input type="number" placeholder="दाम" className="flex-1 p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={newItem.price} onChange={(e) => setNewItem({ ...newItem, price: e.target.value })} data-testid="product-price" />
              </div>
              <input type="text" placeholder="Author" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={newItem.author} onChange={(e) => setNewItem({ ...newItem, author: e.target.value })} data-testid="product-author" />
              <textarea placeholder="Description..." className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none min-h-[100px]" value={newItem.desc} onChange={(e) => setNewItem({ ...newItem, desc: e.target.value })} data-testid="product-desc" />
              <button onClick={handleAddProduct} className="w-full bg-gray-900 text-white font-black py-5 rounded-[2rem] text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all" data-testid="publish-product">Publish Now</button>
            </div>
          </div>
          <div className="space-y-3 pb-10">
            <h3 className="font-black text-xs uppercase tracking-widest text-gray-400 mb-4">All Products</h3>
            {products.map(p => (
              <div key={p.id} className="bg-white p-4 rounded-3xl flex items-center justify-between border border-gray-100 shadow-sm" data-testid={`admin-product-${p.id}`}>
                <div className="flex items-center gap-3">
                  <img src={p.img} className="w-12 h-12 rounded-xl object-cover" alt={p.name} />
                  <div>
                    <h4 className="text-[10px] font-black uppercase">{p.name}</h4>
                    <p className="text-pink-600 text-[10px] font-black">₹{p.price}</p>
                  </div>
                </div>
                <button onClick={() => handleDeleteProduct(p.id)} className="p-3 bg-red-50 text-red-400 rounded-2xl" data-testid={`delete-product-${p.id}`}><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      ) : adminView === 'Orders' ? (
        <div className="space-y-3 pb-10">
          <h3 className="font-black text-xs uppercase tracking-widest text-gray-400 mb-4">All Orders</h3>
          {adminOrders.length === 0 ? (
            <div className="p-20 text-center opacity-30"><Package className="w-16 h-16 mx-auto mb-4" /><p className="font-black uppercase">No orders</p></div>
          ) : (
            adminOrders.map(o => (
              <div key={o.id} className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-gray-100" data-testid={`admin-order-${o.id}`}>
                {/* Order Header */}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase">Order #{o.id.substring(0, 8)}</p>
                    <p className="text-[8px] text-gray-400 font-bold">{new Date(o.created_at).toLocaleString('hi-IN')}</p>
                    <h4 className="text-xs font-black uppercase mt-1">{o.customer_name}</h4>
                    <p className="text-[10px] text-gray-500">{o.customer_phone}</p>
                    {o.delivery_address?.address && (
                      <p className="text-[9px] text-gray-400 mt-1 max-w-[200px]">📍 {o.delivery_address.address}</p>
                    )}
                  </div>
                  <span className="text-pink-600 text-sm font-black">₹{o.total}</span>
                </div>

                {/* Order Items */}
                <div className="bg-gray-50 rounded-2xl p-3 mb-3">
                  <p className="text-[8px] font-black text-gray-400 uppercase mb-2">Items:</p>
                  {o.items?.map((item, i) => (
                    <div key={i} className="flex justify-between text-[10px] font-bold text-gray-600">
                      <span>{item.name}</span>
                      <span>₹{item.price} x {item.qty}</span>
                    </div>
                  ))}
                </div>

                {/* Status Dropdown */}
                <div className="mb-3">
                  <label className="text-[8px] font-black text-gray-400 uppercase block mb-1">Status:</label>
                  <select 
                    value={o.status}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                    className={`w-full p-2 rounded-xl text-[10px] font-black uppercase border-2 outline-none ${
                      o.status === 'delivered' ? 'bg-green-50 border-green-200 text-green-600' :
                      o.status === 'shipped' ? 'bg-blue-50 border-blue-200 text-blue-600' :
                      o.status === 'processing' ? 'bg-yellow-50 border-yellow-200 text-yellow-600' :
                      o.status === 'cancelled' ? 'bg-red-50 border-red-200 text-red-600' :
                      'bg-gray-50 border-gray-200 text-gray-600'
                    }`}
                    data-testid={`status-dropdown-${o.id}`}
                  >
                    <option value="pending">Pending ⏳</option>
                    <option value="processing">Processing 🔄</option>
                    <option value="shipped">Shipped 🚚</option>
                    <option value="delivered">Delivered ✅</option>
                    <option value="cancelled">Cancelled ❌</option>
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => sendWhatsAppMessage(o.customer_phone, o)}
                    className="flex items-center justify-center gap-2 bg-green-50 text-green-600 py-3 rounded-xl text-[9px] font-black uppercase active:scale-95"
                    data-testid={`whatsapp-${o.id}`}
                  >
                    <MessageCircle className="w-4 h-4" /> WhatsApp
                  </button>
                  <button 
                    onClick={() => printInvoice(o)}
                    className="flex items-center justify-center gap-2 bg-blue-50 text-blue-600 py-3 rounded-xl text-[9px] font-black uppercase active:scale-95"
                    data-testid={`print-${o.id}`}
                  >
                    <Download className="w-4 h-4" /> Invoice
                  </button>
                  <button 
                    onClick={() => { setSelectedOrder(o); setOrderDetailsModal(true); }}
                    className="flex items-center justify-center gap-2 bg-purple-50 text-purple-600 py-3 rounded-xl text-[9px] font-black uppercase active:scale-95"
                    data-testid={`details-${o.id}`}
                  >
                    <Eye className="w-4 h-4" /> Details
                  </button>
                  <button 
                    onClick={() => deleteOrder(o.id)}
                    className="flex items-center justify-center gap-2 bg-red-50 text-red-600 py-3 rounded-xl text-[9px] font-black uppercase active:scale-95"
                    data-testid={`delete-order-${o.id}`}
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>

                {/* Payment Badge */}
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[8px] font-black text-gray-400">{o.payment_method}</span>
                  {o.razorpay_order_id && (
                    <span className="text-[8px] font-black text-blue-400">RZP: {o.razorpay_order_id.substring(0, 10)}...</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : adminView === 'Categories' ? (
        <div className="space-y-4 animate-fadeIn pb-10">
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm mb-6">
            <h3 className="font-black text-xs uppercase tracking-widest text-pink-500 mb-4 flex items-center gap-2"><Sparkles className="w-4 h-4" /> {editingCategory ? 'Edit Category' : 'Add New Category'}</h3>
            <div className="space-y-4">
              <input type="text" placeholder="Category Name (हिंदी में)" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} data-testid="category-name" />
              <input type="text" placeholder="Description" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} data-testid="category-desc" />
              <input type="text" placeholder="Icon (emoji)" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={newCategory.icon} onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })} data-testid="category-icon" />
              <div className="flex gap-3">
                <button onClick={async () => {
                  if (!newCategory.name) return showStatus('Name भरें!');
                  try {
                    if (editingCategory) {
                      await axios.put(`${API}/categories/${editingCategory}`, newCategory);
                      showStatus('Category अपडेट हो गयी!');
                    } else {
                      await axios.post(`${API}/categories`, newCategory);
                      showStatus('Category जोड़ी गयी!');
                    }
                    setNewCategory({ name: '', description: '', icon: '' });
                    setEditingCategory(null);
                    loadCategories();
                  } catch (err) {
                    showStatus('Error!');
                  }
                }} className="flex-1 bg-gray-900 text-white font-black py-5 rounded-[2rem] text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all" data-testid="save-category">{editingCategory ? 'Update' : 'Add'} Category</button>
                {editingCategory && (
                  <button onClick={() => { setEditingCategory(null); setNewCategory({ name: '', description: '', icon: '' }); }} className="bg-gray-200 text-gray-600 px-6 py-5 rounded-[2rem] text-xs font-black">Cancel</button>
                )}
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="font-black text-xs uppercase tracking-widest text-gray-400 mb-4">All Categories</h3>
            {categories.map(cat => (
              <div key={cat.id} className="bg-white p-4 rounded-3xl flex items-center justify-between border border-gray-100 shadow-sm" data-testid={`admin-category-${cat.id}`}>
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{cat.icon || '📦'}</div>
                  <div>
                    <h4 className="text-[10px] font-black uppercase">{cat.name}</h4>
                    <p className="text-gray-400 text-[9px]">{cat.description}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditingCategory(cat.id); setNewCategory({ name: cat.name, description: cat.description || '', icon: cat.icon || '' }); }} className="p-3 bg-blue-50 text-blue-500 rounded-2xl" data-testid={`edit-category-${cat.id}`}><Edit className="w-4 h-4" /></button>
                  <button onClick={async () => {
                    try {
                      await axios.delete(`${API}/categories/${cat.id}`);
                      showStatus('Category हटा दी गयी!');
                      loadCategories();
                    } catch (err) {
                      showStatus('Error!');
                    }
                  }} className="p-3 bg-red-50 text-red-400 rounded-2xl" data-testid={`delete-category-${cat.id}`}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : adminView === 'Banners' ? (
        <div className="space-y-4 animate-fadeIn pb-10">
          {/* Add/Edit Banner Form */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm mb-6">
            <h3 className="font-black text-xs uppercase tracking-widest text-pink-500 mb-4 flex items-center gap-2">
              <ImagePlus className="w-4 h-4" /> {editingBanner ? 'Edit Banner' : 'Add New Banner'}
            </h3>
            
            <div className="space-y-4">
              {/* Banner Type */}
              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase block mb-2">Banner Type:</label>
                <div className="flex gap-2">
                  {['text', 'image'].map(type => (
                    <button
                      key={type}
                      onClick={() => setNewBanner({...newBanner, type})}
                      className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase ${newBanner.type === type ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                    >
                      {type === 'text' ? '📝 Text Only' : '🖼️ Image + Text'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Image Upload (if type is image) */}
              {newBanner.type === 'image' && (
                <div className="relative w-full h-40 bg-gray-50 border-2 border-dashed border-gray-200 rounded-[2rem] flex flex-col items-center justify-center overflow-hidden">
                  {uploadingBannerImage ? (
                    <Loader2 className="w-10 h-10 text-pink-500 animate-spin" />
                  ) : newBanner.image_url ? (
                    <img src={newBanner.image_url} className="w-full h-full object-cover" alt="Banner" />
                  ) : (
                    <><Camera className="w-10 h-10 text-gray-300 mb-2" /><span className="text-[10px] font-black text-gray-400 uppercase">Click to Upload Banner Image</span></>
                  )}
                  <input 
                    type="file" 
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                    onChange={async (e) => {
                      if (e.target.files[0]) {
                        setUploadingBannerImage(true);
                        try {
                          const sigRes = await axios.get(`${API}/cloudinary/signature?folder=banners`);
                          const formData = new FormData();
                          formData.append('file', e.target.files[0]);
                          formData.append('api_key', sigRes.data.api_key);
                          formData.append('timestamp', sigRes.data.timestamp);
                          formData.append('signature', sigRes.data.signature);
                          formData.append('folder', sigRes.data.folder);
                          const uploadRes = await axios.post(`https://api.cloudinary.com/v1_1/${sigRes.data.cloud_name}/image/upload`, formData);
                          setNewBanner({...newBanner, image_url: uploadRes.data.secure_url});
                          showStatus('Image uploaded!');
                        } catch (err) {
                          const compressed = await compressImage(e.target.files[0]);
                          setNewBanner({...newBanner, image_url: compressed});
                          showStatus('Image added (local)');
                        }
                        setUploadingBannerImage(false);
                      }
                    }}
                  />
                </div>
              )}

              {/* Title */}
              <input 
                type="text" 
                placeholder="Banner Title (e.g., Session 2026!)" 
                className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" 
                value={newBanner.title}
                onChange={(e) => setNewBanner({...newBanner, title: e.target.value})}
              />

              {/* Description */}
              <input 
                type="text" 
                placeholder="Description (e.g., All School Sets Ready)" 
                className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" 
                value={newBanner.description}
                onChange={(e) => setNewBanner({...newBanner, description: e.target.value})}
              />

              {/* Background Color (only for text banners) */}
              {newBanner.type === 'text' && (
                <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase block mb-2">Background Color:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['pink', 'blue', 'green', 'orange', 'purple', 'gradient'].map(color => (
                      <button
                        key={color}
                        onClick={() => setNewBanner({...newBanner, background_color: color})}
                        className={`py-3 rounded-xl text-[9px] font-black uppercase ${
                          newBanner.background_color === color 
                            ? 'ring-2 ring-offset-2 ring-pink-500' 
                            : ''
                        } ${
                          color === 'pink' ? 'bg-gradient-to-r from-pink-500 to-pink-400 text-white' :
                          color === 'blue' ? 'bg-gradient-to-r from-blue-500 to-blue-400 text-white' :
                          color === 'green' ? 'bg-gradient-to-r from-green-500 to-green-400 text-white' :
                          color === 'orange' ? 'bg-gradient-to-r from-orange-500 to-orange-400 text-white' :
                          color === 'purple' ? 'bg-gradient-to-r from-purple-500 to-purple-400 text-white' :
                          'bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 text-white'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Link Type */}
              <div>
                <label className="text-[9px] font-black text-gray-400 uppercase block mb-2">Link To (Optional):</label>
                <select 
                  className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none"
                  value={newBanner.link_type || ''}
                  onChange={(e) => setNewBanner({...newBanner, link_type: e.target.value || null})}
                >
                  <option value="">No Link</option>
                  <option value="product">Product</option>
                  <option value="category">Category</option>
                  <option value="external">External URL</option>
                </select>
              </div>

              {/* Link Value based on type */}
              {newBanner.link_type === 'product' && (
                <select 
                  className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none"
                  value={newBanner.link_value}
                  onChange={(e) => setNewBanner({...newBanner, link_value: e.target.value})}
                >
                  <option value="">Select Product</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              )}

              {newBanner.link_type === 'category' && (
                <select 
                  className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none"
                  value={newBanner.link_value}
                  onChange={(e) => setNewBanner({...newBanner, link_value: e.target.value})}
                >
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              )}

              {newBanner.link_type === 'external' && (
                <input 
                  type="url" 
                  placeholder="External URL (e.g., https://wa.me/919608663140)" 
                  className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" 
                  value={newBanner.link_value}
                  onChange={(e) => setNewBanner({...newBanner, link_value: e.target.value})}
                />
              )}

              {/* Button Text */}
              {newBanner.link_type && (
                <input 
                  type="text" 
                  placeholder="Button Text (e.g., Shop Now, देखें)" 
                  className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" 
                  value={newBanner.button_text}
                  onChange={(e) => setNewBanner({...newBanner, button_text: e.target.value})}
                />
              )}

              {/* Display Order */}
              <input 
                type="number" 
                placeholder="Display Order (1, 2, 3...)" 
                className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" 
                value={newBanner.display_order}
                onChange={(e) => setNewBanner({...newBanner, display_order: parseInt(e.target.value) || 0})}
              />

              {/* Active Toggle */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                <span className="text-xs font-black">Banner Active:</span>
                <button
                  onClick={() => setNewBanner({...newBanner, is_active: !newBanner.is_active})}
                  className={`w-12 h-6 rounded-full transition-all ${newBanner.is_active ? 'bg-green-500' : 'bg-gray-300'} relative`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all ${newBanner.is_active ? 'right-0.5' : 'left-0.5'}`} />
                </button>
              </div>

              {/* Save Button */}
              <div className="flex gap-3">
                <button 
                  onClick={async () => {
                    if (!newBanner.title) return showStatus('Title भरें!');
                    try {
                      if (editingBanner) {
                        await axios.put(`${API}/banners/${editingBanner}`, newBanner);
                        showStatus('Banner updated!');
                      } else {
                        await axios.post(`${API}/banners`, newBanner);
                        showStatus('Banner added!');
                      }
                      setNewBanner({type: 'text', title: '', description: '', image_url: '', background_color: 'pink', link_type: null, link_value: '', button_text: '', is_active: true, display_order: 0});
                      setEditingBanner(null);
                      loadBanners();
                    } catch (err) {
                      showStatus('Error!');
                    }
                  }}
                  className="flex-1 bg-gray-900 text-white font-black py-5 rounded-[2rem] text-xs uppercase tracking-widest shadow-xl active:scale-95"
                >
                  {editingBanner ? 'Update' : 'Add'} Banner
                </button>
                {editingBanner && (
                  <button 
                    onClick={() => {
                      setEditingBanner(null);
                      setNewBanner({type: 'text', title: '', description: '', image_url: '', background_color: 'pink', link_type: null, link_value: '', button_text: '', is_active: true, display_order: 0});
                    }}
                    className="bg-gray-200 text-gray-600 px-6 py-5 rounded-[2rem] text-xs font-black"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Banners List */}
          <div className="space-y-3">
            <h3 className="font-black text-xs uppercase tracking-widest text-gray-400 mb-4">All Banners</h3>
            {banners.length === 0 && (
              <p className="text-center text-gray-400 text-xs py-10">No banners yet</p>
            )}
            {banners.map(banner => {
              const bgColors = {
                pink: 'from-pink-500 to-pink-400',
                blue: 'from-blue-500 to-blue-400',
                green: 'from-green-500 to-green-400',
                orange: 'from-orange-500 to-orange-400',
                purple: 'from-purple-500 to-purple-400',
                gradient: 'from-pink-500 via-purple-500 to-blue-500'
              };

              const isImageBanner = banner.type === 'image' && banner.image_url;

              return (
                <div key={banner.id} className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm">
                  {/* Banner Preview */}
                  <div className={`h-24 ${isImageBanner ? 'bg-gray-900' : `bg-gradient-to-r ${bgColors[banner.background_color] || bgColors.pink}`} p-4 text-white relative overflow-hidden`}>
                    {isImageBanner && (
                      <img src={banner.image_url} className="absolute inset-0 w-full h-full object-cover" alt={banner.title} />
                    )}
                    <div className="relative z-10">
                      <h4 className={`text-sm font-black ${isImageBanner ? 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]' : ''}`}>{banner.title}</h4>
                      <p className={`text-[9px] font-bold opacity-90 ${isImageBanner ? 'drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]' : ''}`}>{banner.description}</p>
                    </div>
                  </div>

                  {/* Banner Details & Actions */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-[9px] font-black text-gray-400">
                        <span className={`px-2 py-1 rounded-full ${banner.is_active ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                          {banner.is_active ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                        <span className="ml-2">Order: {banner.display_order}</span>
                      </div>
                      <div className="text-[9px] font-black text-gray-400 uppercase">
                        {banner.type === 'image' ? '🖼️ Image' : '📝 Text'}
                      </div>
                    </div>

                    {banner.link_type && (
                      <p className="text-[9px] text-gray-500 mb-2">🔗 {banner.link_type}: {banner.button_text || 'Link'}</p>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingBanner(banner.id);
                          setNewBanner({
                            type: banner.type,
                            title: banner.title,
                            description: banner.description || '',
                            image_url: banner.image_url || '',
                            background_color: banner.background_color,
                            link_type: banner.link_type,
                            link_value: banner.link_value || '',
                            button_text: banner.button_text || '',
                            is_active: banner.is_active,
                            display_order: banner.display_order
                          });
                        }}
                        className="flex-1 bg-blue-50 text-blue-600 py-3 rounded-xl text-[9px] font-black uppercase flex items-center justify-center gap-2"
                      >
                        <Edit className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={async () => {
                          if (!window.confirm('Delete this banner?')) return;
                          try {
                            await axios.delete(`${API}/banners/${banner.id}`);
                            showStatus('Banner deleted!');
                            loadBanners();
                          } catch (err) {
                            showStatus('Error!');
                          }
                        }}
                        className="flex-1 bg-red-50 text-red-600 py-3 rounded-xl text-[9px] font-black uppercase flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : adminView === 'Schools' ? (
        <div className="space-y-4 animate-fadeIn pb-10">
          <div className="bg-white p-6 rounded-[2.5rem] border shadow-sm">
            <h3 className="font-black text-xs uppercase text-pink-500 mb-4 flex items-center gap-2">
              <School className="w-4 h-4" /> {editingSchool ? 'Edit School' : 'Add School'}
            </h3>
            <div className="space-y-3">
              <input 
                type="text" 
                placeholder="School Name" 
                className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" 
                value={newSchool.name} 
                onChange={(e) => setNewSchool({...newSchool, name: e.target.value})} 
                data-testid="school-name-input"
              />
              <input 
                type="text" 
                placeholder="Address" 
                className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" 
                value={newSchool.address} 
                onChange={(e) => setNewSchool({...newSchool, address: e.target.value})} 
              />
              <textarea 
                placeholder="Uniform Details" 
                className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none min-h-[80px]" 
                value={newSchool.uniform_details} 
                onChange={(e) => setNewSchool({...newSchool, uniform_details: e.target.value})} 
              />
              
              <div className="flex gap-3">
                <button 
                  onClick={async () => {
                    if (!newSchool.name) return showStatus('Name required!');
                    try {
                      if (editingSchool) {
                        await axios.put(`${API}/schools/${editingSchool}`, newSchool);
                        showStatus('School updated!');
                      } else {
                        await axios.post(`${API}/schools`, newSchool);
                        showStatus('School added!');
                      }
                      setNewSchool({ name: '', address: '', uniform_details: '' });
                      setEditingSchool(null);
                      loadSchools();
                    } catch (err) {
                      showStatus('Error!');
                    }
                  }} 
                  className="flex-1 bg-yellow-500 text-white font-black py-4 rounded-2xl text-xs uppercase"
                  data-testid="save-school-btn"
                >
                  {editingSchool ? 'Update' : 'Add'} School
                </button>
                {editingSchool && (
                  <button 
                    onClick={() => {
                      setEditingSchool(null);
                      setNewSchool({ name: '', address: '', uniform_details: '' });
                    }}
                    className="bg-gray-200 text-gray-600 px-6 py-4 rounded-2xl text-xs font-black"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-black text-xs uppercase tracking-widest text-gray-400">All Schools</h3>
            {schools.length === 0 && (
              <p className="text-center py-10 text-gray-400 text-xs">No schools yet</p>
            )}
            {schools.map(school => (
              <div key={school.id} className="bg-white p-5 rounded-[2.5rem] border shadow-sm" data-testid={`school-item-${school.id}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex gap-3">
                    <div className="w-12 h-12 bg-yellow-50 rounded-2xl flex items-center justify-center text-2xl">🏫</div>
                    <div>
                      <h4 className="text-sm font-black uppercase">{school.name}</h4>
                      <p className="text-[10px] text-gray-500">{school.address}</p>
                      {school.uniform_details && (
                        <p className="text-[9px] text-gray-400 mt-1">Uniform: {school.uniform_details}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Product & Category Attachment Section */}
                <div className="mt-4 space-y-2">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[9px] font-black text-gray-400 uppercase mb-2">Attached Products:</p>
                    <div className="flex flex-wrap gap-1">
                      {products.filter(p => p.school === school.name).map(p => (
                        <span key={p.id} className="text-[8px] bg-pink-100 text-pink-600 px-2 py-1 rounded-full font-black">
                          {p.name}
                        </span>
                      ))}
                      {products.filter(p => p.school === school.name).length === 0 && (
                        <span className="text-[8px] text-gray-400">No products attached</span>
                      )}
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[9px] font-black text-gray-400 uppercase mb-2">Attach Products:</p>
                    <select 
                      className="w-full p-2 bg-white rounded-lg text-[10px] font-black outline-none border border-gray-200"
                      onChange={async (e) => {
                        if (e.target.value) {
                          try {
                            await axios.put(`${API}/products/${e.target.value}`, {
                              ...products.find(p => p.id === e.target.value),
                              school: school.name
                            });
                            showStatus('Product attached to school!');
                            loadProducts();
                            e.target.value = '';
                          } catch (err) {
                            showStatus('Error attaching product!');
                          }
                        }
                      }}
                    >
                      <option value="">Select product to attach...</option>
                      {products.filter(p => !p.school || p.school !== school.name).map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button 
                    onClick={() => {
                      setEditingSchool(school.id);
                      setNewSchool({
                        name: school.name,
                        address: school.address || '',
                        uniform_details: school.uniform_details || ''
                      });
                    }}
                    className="flex-1 bg-blue-50 text-blue-600 py-3 rounded-xl text-[9px] font-black uppercase flex items-center justify-center gap-2"
                    data-testid={`edit-school-${school.id}`}
                  >
                    <Edit className="w-3 h-3" /> Edit
                  </button>
                  <button 
                    onClick={async () => {
                      if (!window.confirm('Delete this school?')) return;
                      await axios.delete(`${API}/schools/${school.id}`);
                      showStatus('School deleted!');
                      loadSchools();
                    }}
                    className="flex-1 bg-red-50 text-red-600 py-3 rounded-xl text-[9px] font-black uppercase flex items-center justify-center gap-2"
                    data-testid={`delete-school-${school.id}`}
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : adminView === 'Delivery' ? (
        <div className="space-y-4 animate-fadeIn pb-10">
          <div className="bg-white p-6 rounded-[2.5rem] border shadow-sm">
            <h3 className="font-black text-xs uppercase text-pink-500 mb-4">Add Delivery Zone</h3>
            <div className="space-y-3">
              <input type="text" placeholder="Pincode" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={newZone.pincode} onChange={(e) => setNewZone({...newZone, pincode: e.target.value})} />
              <input type="text" placeholder="Area Name" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={newZone.area_name} onChange={(e) => setNewZone({...newZone, area_name: e.target.value})} />
              <input type="number" placeholder="Delivery Charge" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={newZone.delivery_charge} onChange={(e) => setNewZone({...newZone, delivery_charge: parseFloat(e.target.value)})} />
              <button onClick={async () => {
                if (!newZone.pincode || !newZone.area_name) return showStatus('Fill all fields!');
                await axios.post(`${API}/delivery-zones`, newZone);
                showStatus('Zone added!');
                setNewZone({ pincode: '', area_name: '', delivery_charge: 0, is_active: true });
                const res = await axios.get(`${API}/delivery-zones`);
                setDeliveryZones(res.data);
              }} className="w-full bg-blue-500 text-white font-black py-4 rounded-2xl text-xs uppercase">Add Zone</button>
            </div>
          </div>
          <div className="space-y-3">
            {deliveryZones.map(zone => (
              <div key={zone.id} className="bg-white p-4 rounded-3xl border shadow-sm flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-black">{zone.area_name}</h4>
                  <p className="text-[10px] text-gray-500">Pincode: {zone.pincode}</p>
                  <p className="text-[10px] text-pink-600 font-black">Charge: ₹{zone.delivery_charge}</p>
                </div>
                <button onClick={async () => {
                  await axios.delete(`${API}/delivery-zones/${zone.id}`);
                  showStatus('Zone deleted!');
                  const res = await axios.get(`${API}/delivery-zones`);
                  setDeliveryZones(res.data);
                }} className="bg-red-50 text-red-600 p-3 rounded-2xl"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      ) : adminView === 'Settings' ? (
        <div className="space-y-4 animate-fadeIn pb-10">
          {settings && (
            <div className="bg-white p-6 rounded-[2.5rem] border shadow-sm">
              <h3 className="font-black text-xs uppercase text-pink-500 mb-4">App Settings</h3>
              <div className="space-y-3">
                <input type="text" placeholder="Store Name" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={settings.store_name || ''} onChange={(e) => setSettings({...settings, store_name: e.target.value})} />
                <input type="text" placeholder="Store Address" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={settings.store_address || ''} onChange={(e) => setSettings({...settings, store_address: e.target.value})} />
                <input type="tel" placeholder="Store Phone" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={settings.store_phone || ''} onChange={(e) => setSettings({...settings, store_phone: e.target.value})} />
                <input type="email" placeholder="Store Email" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={settings.store_email || ''} onChange={(e) => setSettings({...settings, store_email: e.target.value})} />
                <input type="number" placeholder="Free Delivery Above (₹)" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={settings.free_delivery_threshold || 999} onChange={(e) => setSettings({...settings, free_delivery_threshold: parseFloat(e.target.value)})} />
                <input type="number" placeholder="Default Delivery Fee (₹)" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none" value={settings.delivery_fee || 29} onChange={(e) => setSettings({...settings, delivery_fee: parseFloat(e.target.value)})} />
                <textarea placeholder="About Us" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none min-h-[100px]" value={settings.about_us || ''} onChange={(e) => setSettings({...settings, about_us: e.target.value})} />
                <textarea placeholder="Terms & Conditions" className="w-full p-4 bg-gray-50 rounded-2xl text-xs font-black outline-none min-h-[100px]" value={settings.terms_conditions || ''} onChange={(e) => setSettings({...settings, terms_conditions: e.target.value})} />
                <button onClick={async () => {
                  await axios.put(`${API}/settings`, settings);
                  showStatus('Settings updated!');
                }} className="w-full bg-gray-900 text-white font-black py-4 rounded-2xl text-xs uppercase">Save Settings</button>
              </div>
            </div>
          )}
        </div>
      ) : adminView === 'Notifications' ? (
        <div className="space-y-4 animate-fadeIn pb-10">
          <h3 className="font-black text-xs uppercase text-gray-400 mb-4">All Notifications</h3>
          {notifications.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <RefreshCcw className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p className="font-black text-xs uppercase">No Notifications</p>
            </div>
          ) : (
            notifications.map(notif => (
              <div key={notif.id} className={`bg-white p-4 rounded-3xl border shadow-sm ${notif.is_read ? 'opacity-50' : ''}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-[8px] font-black px-2 py-1 rounded-full ${
                      notif.type === 'new_order' ? 'bg-green-100 text-green-600' :
                      notif.type === 'customer_query' ? 'bg-blue-100 text-blue-600' :
                      notif.type === 'payment_confirmation' ? 'bg-purple-100 text-purple-600' :
                      'bg-orange-100 text-orange-600'
                    }`}>{notif.type.replace('_', ' ').toUpperCase()}</span>
                  </div>
                  <button onClick={async () => {
                    await axios.delete(`${API}/notifications/${notif.id}`);
                    const res = await axios.get(`${API}/notifications`);
                    setNotifications(res.data);
                  }} className="text-red-400"><X className="w-4 h-4" /></button>
                </div>
                <h4 className="text-sm font-black mb-1">{notif.title}</h4>
                <p className="text-[10px] text-gray-500">{notif.message}</p>
                <p className="text-[9px] text-gray-400 mt-2">{new Date(notif.created_at).toLocaleString('hi-IN')}</p>
                {!notif.is_read && (
                  <button onClick={async () => {
                    await axios.put(`${API}/notifications/${notif.id}/read`);
                    const res = await axios.get(`${API}/notifications`);
                    setNotifications(res.data);
                  }} className="mt-2 text-[9px] font-black text-blue-500">Mark as Read</button>
                )}
              </div>
            ))
          )}
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white font-sans text-gray-800 relative select-none shadow-2xl border-x overflow-x-hidden">
      {message && <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[200] bg-gray-900 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase shadow-2xl animate-slideUp" data-testid="toast-message">{message}</div>}
      
      {orderSuccess && (
        <div className="fixed inset-0 bg-black/50 z-[300] flex items-center justify-center" data-testid="order-success-modal">
          <div className="bg-white p-10 rounded-[3rem] text-center max-w-sm mx-4 animate-fadeIn">
            <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-4" />
            <h3 className="text-2xl font-black text-gray-800 mb-2 uppercase italic">Order Placed!</h3>
            <p className="text-sm text-gray-500 font-bold">आपका ऑर्डर सफलतापूर्वक प्लेस हो गया है</p>
          </div>
        </div>
      )}

      {orderDetailsModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 z-[300] flex items-center justify-center p-4" onClick={() => setOrderDetailsModal(false)}>
          <div className="bg-white rounded-[3rem] max-w-md w-full max-h-[80vh] overflow-y-auto animate-fadeIn" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white p-6 border-b flex justify-between items-center rounded-t-[3rem]">
              <h3 className="text-lg font-black uppercase">Order Details</h3>
              <button onClick={() => setOrderDetailsModal(false)} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-5 h-5" /></button>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Order Info */}
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Order Information</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-bold">Order ID:</span>
                    <span className="font-black">#{selectedOrder.id.substring(0, 8)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-bold">Date:</span>
                    <span className="font-black">{new Date(selectedOrder.created_at).toLocaleString('hi-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-bold">Status:</span>
                    <span className={`font-black uppercase text-xs px-3 py-1 rounded-full ${
                      selectedOrder.status === 'delivered' ? 'bg-green-100 text-green-600' :
                      selectedOrder.status === 'shipped' ? 'bg-blue-100 text-blue-600' :
                      selectedOrder.status === 'processing' ? 'bg-yellow-100 text-yellow-600' :
                      selectedOrder.status === 'cancelled' ? 'bg-red-100 text-red-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>{selectedOrder.status}</span>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Customer Details</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-bold">Name:</span>
                    <span className="font-black">{selectedOrder.customer_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-bold">Phone:</span>
                    <span className="font-black">{selectedOrder.customer_phone}</span>
                  </div>
                  {selectedOrder.delivery_address?.address && (
                    <div className="mt-2">
                      <span className="text-gray-500 font-bold text-xs block mb-1">Address:</span>
                      <p className="text-xs font-black text-gray-700">{selectedOrder.delivery_address.address}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Items */}
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-[10px] font-black text-gray-400 uppercase mb-3">Order Items</p>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item, i) => (
                    <div key={i} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-0">
                      <div className="flex-1">
                        <p className="text-xs font-black">{item.name}</p>
                        <p className="text-[10px] text-gray-500">₹{item.price} x {item.qty}</p>
                      </div>
                      <span className="text-sm font-black text-pink-600">₹{item.price * item.qty}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Summary */}
              <div className="bg-pink-50 rounded-2xl p-4">
                <p className="text-[10px] font-black text-gray-400 uppercase mb-3">Payment Summary</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 font-bold">Subtotal:</span>
                    <span className="font-black">₹{selectedOrder.total - (selectedOrder.delivery_fee || 0) - 5}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 font-bold">Delivery:</span>
                    <span className="font-black">₹{selectedOrder.delivery_fee || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 font-bold">Fee:</span>
                    <span className="font-black">₹5</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-pink-200">
                    <span className="text-pink-600 font-black text-base">Total:</span>
                    <span className="text-pink-600 font-black text-base">₹{selectedOrder.total}</span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="text-gray-600 font-bold">Payment Method:</span>
                    <span className="font-black uppercase text-xs bg-white px-3 py-1 rounded-full">{selectedOrder.payment_method}</span>
                  </div>
                  {selectedOrder.razorpay_order_id && (
                    <div className="mt-2 p-2 bg-blue-50 rounded-lg">
                      <p className="text-[9px] font-bold text-blue-600">Razorpay ID: {selectedOrder.razorpay_order_id}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button onClick={() => { sendWhatsAppMessage(selectedOrder.customer_phone, selectedOrder); setOrderDetailsModal(false); }} className="bg-green-500 text-white py-3 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-2">
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </button>
                <button onClick={() => { printInvoice(selectedOrder); setOrderDetailsModal(false); }} className="bg-blue-500 text-white py-3 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" /> Print
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Header cartCount={cart.reduce((sum, i) => sum + i.qty, 0)} setActiveTab={setActiveTab} activeTab={activeTab} onBack={handleBack} />
      
      <main className="min-h-screen">
        {activeTab === 'Home' && renderHome()}
        {activeTab === 'Details' && renderDetails()}
        {activeTab === 'Cart' && renderCart()}
        {activeTab === 'Category' && renderCategory()}
        {activeTab === 'Profile' && renderProfile()}
        {activeTab === 'Orders' && renderOrders()}
        {activeTab === 'Saved' && renderSaved()}
        {activeTab === 'Address' && <div className="p-8 animate-fadeIn"><div className="bg-white p-8 rounded-[3rem] border-2 border-pink-50 text-left"><MapPin className="text-pink-500 mb-4" /><h4 className="font-black uppercase tracking-widest">{user?.name || 'Vikash Prajapati'}</h4><p className="text-xs text-gray-400 leading-relaxed font-black">{user?.addresses?.[0]?.address || 'Bakhtiarpur, Ward 12, Patna, Bihar - 803212'}</p></div></div>}
        {activeTab === 'Demand' && <div className="p-4 animate-fadeIn"><div className="bg-white p-6 rounded-[2rem] space-y-4 text-left"><h4 className="font-black uppercase text-xs text-gray-400 ml-2 italic">Book Demand Form</h4><input type="text" placeholder="Book Name" className="w-full p-4 bg-gray-50 rounded-2xl outline-none text-xs font-black" data-testid="demand-book-name" /><button onClick={() => { showStatus('Maang Darj Ho Gayi!'); setActiveTab('Home'); }} className="w-full bg-pink-500 text-white py-4 rounded-2xl font-black uppercase text-xs active:scale-95 shadow-lg" data-testid="demand-submit">Bhejen</button></div></div>}
        
        {activeTab === 'AdminAuth' && (
          <div className="p-10 flex flex-col items-center justify-center min-h-[70vh] text-center animate-fadeIn">
            <Shield className="w-20 h-20 text-pink-500 mb-8" /><h2 className="text-xl font-black uppercase tracking-widest italic">Merchant Hub</h2>
            <input 
              type="password" 
              placeholder="••••••••" 
              className="w-full bg-white border-2 border-gray-100 rounded-2xl p-5 text-center text-xl font-black outline-none mb-4 focus:border-pink-300 transition-all shadow-sm" 
              onKeyDown={(e) => { if (e.key === 'Enter' && e.target.value === 'Rohitroy1234@') { setIsAdminLoggedIn(true); setActiveTab('AdminPanel'); }}} 
              data-testid="admin-password"
            />
            <p className="text-[8px] text-gray-400 font-bold uppercase italic">Enter Password and hit Enter</p>
          </div>
        )}

        {activeTab === 'AdminPanel' && isAdminLoggedIn && renderAdminPanel()}
      </main>

      {chatOpen && (
        <div className="fixed bottom-24 right-4 w-80 h-96 bg-white rounded-[2rem] shadow-2xl border border-gray-100 z-[200] flex flex-col" data-testid="chatbot">
          <div className="p-4 border-b flex justify-between items-center">
            <h3 className="font-black text-sm uppercase">AI सहायक</h3>
            <button onClick={() => setChatOpen(false)} data-testid="close-chat"><X className="w-5 h-5 text-gray-400" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-xs ${msg.role === 'user' ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-800'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {chatLoading && <div className="flex justify-start"><Loader2 className="w-5 h-5 text-pink-500 animate-spin" /></div>}
          </div>
          <div className="p-4 border-t flex gap-2">
            <input 
              type="text" 
              placeholder="पूछें..." 
              className="flex-1 bg-gray-50 p-3 rounded-xl text-xs outline-none" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendChatMessage()}
              data-testid="chat-input"
            />
            <button onClick={sendChatMessage} className="bg-pink-500 text-white p-3 rounded-xl" data-testid="send-chat"><Send className="w-4 h-4" /></button>
          </div>
        </div>
      )}

      {!['Details', 'AdminPanel', 'AdminAuth', 'Cart'].includes(activeTab) && (
        <div className="fixed bottom-24 right-4 flex flex-col gap-3 z-40">
          <button onClick={() => setChatOpen(!chatOpen)} className="bg-purple-500 text-white p-4 rounded-full shadow-xl active:scale-90" data-testid="toggle-chat"><MessageCircle className="w-5 h-5" /></button>
          <a href="tel:9608663140" className="bg-blue-500 text-white p-4 rounded-full shadow-xl active:scale-90"><Phone className="w-5 h-5" /></a>
          <a href="https://wa.me/919608663140" className="bg-[#25D366] text-white p-4 rounded-full shadow-xl active:scale-90"><MessageCircle className="w-5 h-5" /></a>
        </div>
      )}

      {!['Details'].includes(activeTab) && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around p-2 pb-4 z-[90] shadow-lg max-w-md mx-auto">
          {[
            { id: 'Home', icon: Home, label: 'HOME' },
            { id: 'Category', icon: LayoutGrid, label: 'CATEGORY' },
            { id: 'Saved', icon: Heart, label: 'SAVED' },
            { id: 'Profile', icon: User, label: 'PROFILE' },
          ].map((tab) => {
            const isActive = activeTab === tab.id || (tab.id === 'Profile' && !['Home', 'Category', 'Saved', 'Admin', 'AdminAuth', 'Cart', 'Orders', 'Address', 'Demand'].includes(activeTab));
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex flex-col items-center p-2 rounded-2xl transition-all ${isActive ? 'text-pink-500 bg-pink-50 font-black' : 'text-gray-400'}`} data-testid={`nav-${tab.id}`}>
                <tab.icon className={`w-5 h-5 mb-1 ${isActive ? 'stroke-[2.5px]' : 'stroke-[2px]'}`} />
                <span className="text-[8px] font-black uppercase tracking-widest">{tab.label}</span>
              </button>
            );
          })}
          {/* Admin button - Only show for phone 9608663140 */}
          {user?.phone === '9608663140' && (
            <button 
              onClick={() => setActiveTab('AdminAuth')} 
              className={`flex flex-col items-center p-2 rounded-2xl transition-all ${(activeTab === 'AdminPanel' || activeTab === 'AdminAuth') ? 'text-pink-500 bg-pink-50 font-black' : 'text-gray-400'}`} 
              data-testid="nav-Admin"
            >
              <Shield className={`w-5 h-5 mb-1 ${(activeTab === 'AdminPanel' || activeTab === 'AdminAuth') ? 'stroke-[2.5px]' : 'stroke-[2px]'}`} />
              <span className="text-[8px] font-black uppercase tracking-widest">ADMIN</span>
            </button>
          )}
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slideUp { animation: slideUp 0.3s ease-out forwards; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        body { background-color: #fcfcfc; }
        * { -webkit-tap-highlight-color: transparent; outline: none; }
        #emergent-badge { display: none !important; visibility: hidden !important; opacity: 0 !important; pointer-events: none !important; }
      `}} />
    </div>
  );
};

export default App;