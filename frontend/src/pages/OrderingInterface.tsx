import { useEffect, useState } from 'react';
import { Plus, Minus, Send, Users, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { menuAPI, bookingAPI, ordersAPI, tableAPI } from '../lib/api';
import { useNavigate } from 'react-router-dom';

type Category = 'drinks' | 'food' | 'desserts';

export default function OrderingInterface() {
  const navigate = useNavigate();
  const [menuCategories, setMenuCategories] = useState<any[]>([]);
  const [bookedTables, setBookedTables] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category>('food');
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [showTableSelection, setShowTableSelection] = useState(true);
  const [showWalkInForm, setShowWalkInForm] = useState(false);
  const [walkInName, setWalkInName] = useState('');
  const [walkInCovers, setWalkInCovers] = useState(2);

  useEffect(() => {
    loadMenu();
    loadBookedTables();
  }, []);

  const loadMenu = async () => {
    try {
      const res = await menuAPI.getAll();
      setMenuCategories(res.data || []);
    } catch (error) {
      console.error('Load menu error:', error);
      toast.error('Failed to load menu');
    }
  };

  const loadBookedTables = async () => {
    try {
      // Get today's bookings
      const today = new Date().toISOString().split('T')[0];
      const res = await bookingAPI.getAll({ date: today, status: 'CONFIRMED' });
      setBookedTables(res.data || []);
    } catch (error) {
      console.error('Load bookings error:', error);
      toast.error('Failed to load bookings');
    }
  };

  const handleSelectTable = (booking: any) => {
    setSelectedTable(booking);
    setShowTableSelection(false);
  };

  const handleCreateWalkIn = () => {
    if (!walkInName.trim()) {
      toast.error('Please enter a name');
      return;
    }
    setSelectedTable({ walkInName: walkInName.trim(), covers: walkInCovers, isWalkIn: true });
    setShowWalkInForm(false);
    setShowTableSelection(false);
  };

  const handleAddToCart = (item: any) => {
    const existingIndex = cart.findIndex((c) => c.menuItemId === item.id);
    
    if (existingIndex >= 0) {
      const newCart = [...cart];
      newCart[existingIndex].quantity += 1;
      setCart(newCart);
    } else {
      setCart([
        ...cart,
        {
          menuItemId: item.id,
          menuItem: item,
          quantity: 1,
          price: item.price,
          specialRequests: '',
          allergies: '',
        },
      ]);
    }
    
    toast.success(`Added ${item.name}`);
  };

  const handleUpdateQuantity = (index: number, change: number) => {
    const newCart = [...cart];
    newCart[index].quantity += change;
    if (newCart[index].quantity <= 0) {
      newCart.splice(index, 1);
    }
    setCart(newCart);
  };

  const handleUpdateAllergies = (index: number, allergies: string) => {
    const newCart = [...cart];
    newCart[index].allergies = allergies;
    setCart(newCart);
  };

  const handleUpdateSpecialRequests = (index: number, requests: string) => {
    const newCart = [...cart];
    newCart[index].specialRequests = requests;
    setCart(newCart);
  };

  const handleSendOrder = async () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    try {
      let orderData: any = {};
      
      if (selectedTable.isWalkIn) {
        orderData = {
          walkInName: selectedTable.walkInName,
        };
      } else {
        orderData = {
          bookingId: selectedTable.id,
          tableId: selectedTable.tableId,
        };
      }

      const order = await ordersAPI.create(orderData);
      await ordersAPI.addItems(order.data.id, cart);
      
      // Create tickets
      const drinks = cart.filter(item => item.menuItem.category.type === 'DRINKS');
      const desserts = cart.filter(item => item.menuItem.category.type === 'DESSERTS');
      const food = cart.filter(item => 
        item.menuItem.category.type !== 'DRINKS' && 
        item.menuItem.category.type !== 'DESSERTS'
      );

      const ticketPromises = [];
      if (drinks.length > 0) ticketPromises.push(ordersAPI.createTicket(order.data.id, 'BAR'));
      if (desserts.length > 0) ticketPromises.push(ordersAPI.createTicket(order.data.id, 'DESSERTS'));
      if (food.length > 0) ticketPromises.push(ordersAPI.createTicket(order.data.id, 'KITCHEN'));

      await Promise.all(ticketPromises);
      
      toast.success('Order sent successfully!', { duration: 2000 });
      
      // Reset
      setCart([]);
      setShowTableSelection(true);
      setSelectedTable(null);
    } catch (error: any) {
      console.error('Send order error:', error);
      toast.error('Failed to send order');
    }
  };

  const getCategoryItems = () => {
    if (activeCategory === 'drinks') {
      return menuCategories.filter(c => c.type === 'DRINKS');
    } else if (activeCategory === 'desserts') {
      return menuCategories.filter(c => c.type === 'DESSERTS');
    } else {
      return menuCategories.filter(c => c.type !== 'DRINKS' && c.type !== 'DESSERTS');
    }
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Table Selection Screen
  if (showTableSelection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="bg-white shadow-md border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <h1 className="text-4xl font-bold text-gray-900">Select Table</h1>
            <button
              onClick={() => navigate('/bookings')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
            >
              View All Bookings
            </button>
          </div>
        </div>

        <div className="p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Today's Bookings</h2>
          
          {bookedTables.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center mb-6">
              <p className="text-xl text-gray-600">No bookings for today</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
              {bookedTables.map((booking) => (
                <button
                  key={booking.id}
                  onClick={() => handleSelectTable(booking)}
                  className="aspect-square bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all p-6 flex flex-col items-center justify-center"
                >
                  <div className="text-3xl font-bold mb-2">
                    {booking.table?.name || 'Table'}
                  </div>
                  <div className="text-sm opacity-90">{booking.customerName}</div>
                  <div className="text-sm opacity-90">{booking.partySize} covers</div>
                  <div className="text-xs opacity-75 mt-1">
                    {new Date(booking.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="mt-8">
            <button
              onClick={() => setShowWalkInForm(true)}
              className="w-full md:w-auto px-8 py-4 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all font-bold text-xl flex items-center justify-center gap-3"
            >
              <Plus className="w-8 h-8" />
              Walk-In Customer
            </button>
          </div>

          {showWalkInForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-8">
                <h2 className="text-2xl font-bold mb-6">Walk-In Customer</h2>
                <input
                  type="text"
                  autoFocus
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none mb-4"
                  placeholder="Customer name..."
                />
                <div className="mb-6">
                  <label className="block text-sm font-semibold mb-2">Number of covers:</label>
                  <input
                    type="number"
                    value={walkInCovers}
                    onChange={(e) => setWalkInCovers(parseInt(e.target.value) || 1)}
                    className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    min="1"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleCreateWalkIn}
                    className="flex-1 bg-green-600 text-white py-4 rounded-xl text-lg font-semibold hover:bg-green-700"
                  >
                    Start Order
                  </button>
                  <button
                    onClick={() => setShowWalkInForm(false)}
                    className="px-6 bg-gray-200 text-gray-700 py-4 rounded-xl text-lg font-semibold hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Ordering Screen - Menu on Left
  return (
    <div className="h-screen flex bg-gray-100">
      {/* Left Sidebar - Menu */}
      <div className="w-2/3 flex flex-col bg-white border-r-2 border-gray-300">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={() => {
                setShowTableSelection(true);
                setCart([]);
              }}
              className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 font-semibold"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
            <div className="text-center">
              <h1 className="text-2xl font-bold">
                {selectedTable.isWalkIn ? selectedTable.walkInName : selectedTable.table?.name}
              </h1>
              <p className="text-white/90 text-sm flex items-center gap-2 justify-center">
                <Users className="w-4 h-4" />
                {selectedTable.covers || selectedTable.partySize} covers
              </p>
            </div>
            <div className="w-24"></div>
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveCategory('food')}
              className={`flex-1 py-3 rounded-lg font-bold transition ${
                activeCategory === 'food'
                  ? 'bg-white text-blue-600 shadow-lg'
                  : 'bg-white/20 hover:bg-white/30'
              }`}
            >
              🍔 Food
            </button>
            <button
              onClick={() => setActiveCategory('drinks')}
              className={`flex-1 py-3 rounded-lg font-bold transition ${
                activeCategory === 'drinks'
                  ? 'bg-white text-blue-600 shadow-lg'
                  : 'bg-white/20 hover:bg-white/30'
              }`}
            >
              🍷 Drinks
            </button>
            <button
              onClick={() => setActiveCategory('desserts')}
              className={`flex-1 py-3 rounded-lg font-bold transition ${
                activeCategory === 'desserts'
                  ? 'bg-white text-blue-600 shadow-lg'
                  : 'bg-white/20 hover:bg-white/30'
              }`}
            >
              🍰 Desserts
            </button>
          </div>
        </div>

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto p-6">
          {getCategoryItems().map((category) => (
            <div key={category.id} className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 sticky top-0 bg-white py-2 z-10">
                {category.name}
              </h2>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {category.items
                  .filter((item: any) => item.available)
                  .map((item: any) => (
                    <button
                      key={item.id}
                      onClick={() => handleAddToCart(item)}
                      className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl shadow-md border-2 border-gray-200 hover:border-blue-500 hover:shadow-xl transition-all p-4 text-left"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
                        <span className="text-xl font-bold text-blue-600">
                          ${item.price.toFixed(2)}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-sm text-gray-600 line-clamp-2">{item.description}</p>
                      )}
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Sidebar - Cart */}
      <div className="w-1/3 flex flex-col bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
          <h3 className="text-2xl font-bold">Current Order</h3>
          <p className="text-white/90">{cart.length} items</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <p className="text-center text-gray-500 py-12">Cart is empty</p>
          ) : (
            cart.map((item, index) => (
              <div
                key={index}
                className="bg-white rounded-xl border-2 border-gray-200 p-4 shadow-md"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h4 className="font-bold text-lg">{item.menuItem.name}</h4>
                    <p className="text-sm text-gray-600">${item.price.toFixed(2)} each</p>
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-2 mb-3">
                  <button
                    onClick={() => handleUpdateQuantity(index, -1)}
                    className="w-10 h-10 bg-red-100 text-red-600 rounded-lg flex items-center justify-center hover:bg-red-200 font-bold"
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="text-2xl font-bold w-12 text-center">{item.quantity}</span>
                  <button
                    onClick={() => handleUpdateQuantity(index, 1)}
                    className="w-10 h-10 bg-green-600 text-white rounded-lg flex items-center justify-center hover:bg-green-700 font-bold"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                  <span className="ml-auto text-xl font-bold text-blue-600">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>

                {/* Allergies */}
                <input
                  type="text"
                  value={item.allergies}
                  onChange={(e) => handleUpdateAllergies(index, e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-red-300 rounded-lg mb-2 focus:ring-2 focus:ring-red-500 outline-none"
                  placeholder="⚠️ Allergies..."
                />

                {/* Special Requests */}
                <input
                  type="text"
                  value={item.specialRequests}
                  onChange={(e) => handleUpdateSpecialRequests(index, e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Special requests..."
                />
              </div>
            ))
          )}
        </div>

        {/* Footer - Total & Send */}
        <div className="p-4 bg-white border-t-2 border-gray-300 space-y-3">
          <div className="flex justify-between items-center text-2xl font-bold">
            <span>Total:</span>
            <span className="text-blue-600">${total.toFixed(2)}</span>
          </div>
          <button
            onClick={handleSendOrder}
            disabled={cart.length === 0}
            className={`w-full py-4 rounded-xl text-xl font-bold flex items-center justify-center gap-2 transition shadow-lg ${
              cart.length === 0
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700 hover:shadow-2xl'
            }`}
          >
            <Send className="w-6 h-6" />
            Send Order
          </button>
        </div>
      </div>
    </div>
  );
}
