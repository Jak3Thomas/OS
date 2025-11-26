import { useState, useEffect } from 'react';
import { ArrowLeft, ShoppingCart, Send, Plus, Minus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { floorPlanAPI, ordersAPI, menuAPI } from '../lib/api';

type Category = 'drinks' | 'food' | 'desserts';

export default function OrderingInterface() {
  const navigate = useNavigate();
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [currentOrder, setCurrentOrder] = useState<any>(null);
  const [cart, setCart] = useState<any[]>([]);
  const [menuCategories, setMenuCategories] = useState<any[]>([]);
  const [tables, setTables] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category>('food');
  const [showTableSelection, setShowTableSelection] = useState(true);
  const [showWalkInForm, setShowWalkInForm] = useState(false);
  const [walkInName, setWalkInName] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [floorPlanRes, menuRes] = await Promise.all([
        floorPlanAPI.getActive(),
        menuAPI.getAll(),
      ]);
      setTables(floorPlanRes.data?.tables || []);
      setMenuCategories(menuRes.data || []);
    } catch (error) {
      console.error('Load data error:', error);
      toast.error('Failed to load data');
    }
  };

  const handleSelectTable = async (table: any) => {
    try {
      const existingOrder = await ordersAPI.getByTable(table.id);
      
      if (existingOrder.data) {
        setCurrentOrder(existingOrder.data);
        setCart(existingOrder.data.orderItems || []);
        toast.success(`Continuing order for ${table.name}`);
      } else {
        const newOrder = await ordersAPI.create({ tableId: table.id });
        setCurrentOrder(newOrder.data);
        toast.success(`Order started for ${table.name}`);
      }
      
      setSelectedTable(table);
      setShowTableSelection(false);
    } catch (error) {
      console.error('Select table error:', error);
      toast.error('Failed to create order');
    }
  };

  const handleCreateWalkIn = async () => {
    if (!walkInName.trim()) {
      toast.error('Please enter a name');
      return;
    }
    
    try {
      const newOrder = await ordersAPI.create({ walkInName: walkInName.trim() });
      setCurrentOrder(newOrder.data);
      setSelectedTable({ name: `Walk-in: ${walkInName}` });
      setShowTableSelection(false);
      setShowWalkInForm(false);
      setWalkInName('');
      toast.success('Walk-in order created');
    } catch (error) {
      toast.error('Failed to create walk-in order');
    }
  };

  const handleAddToCart = (item: any, quantity: number) => {
    const existingIndex = cart.findIndex((c) => c.menuItemId === item.id);
    
    if (existingIndex >= 0) {
      const newCart = [...cart];
      newCart[existingIndex].quantity += quantity;
      setCart(newCart);
    } else {
      setCart([
        ...cart,
        {
          menuItemId: item.id,
          menuItem: item,
          quantity,
          price: item.price,
          specialRequests: '',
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

  const handleRemoveFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const handleSendAll = async () => {
    if (!currentOrder || cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    try {
      // Add all items to order
      await ordersAPI.addItems(currentOrder.id, cart);
      
      // Create tickets based on item types
      const drinks = cart.filter(item => item.menuItem.category.type === 'DRINKS');
      const desserts = cart.filter(item => item.menuItem.category.type === 'DESSERTS');
      const food = cart.filter(item => 
        item.menuItem.category.type !== 'DRINKS' && 
        item.menuItem.category.type !== 'DESSERTS'
      );

      const ticketPromises = [];
      
      if (drinks.length > 0) {
        ticketPromises.push(
          ordersAPI.createTicket(currentOrder.id, 'BAR').catch(err => {
            console.error('Bar ticket error:', err);
            return null;
          })
        );
      }
      if (desserts.length > 0) {
        ticketPromises.push(
          ordersAPI.createTicket(currentOrder.id, 'DESSERTS').catch(err => {
            console.error('Desserts ticket error:', err);
            return null;
          })
        );
      }
      if (food.length > 0) {
        ticketPromises.push(
          ordersAPI.createTicket(currentOrder.id, 'KITCHEN').catch(err => {
            console.error('Kitchen ticket error:', err);
            return null;
          })
        );
      }

      await Promise.all(ticketPromises);
      
      // Always show success since items were added
      toast.success('Order sent successfully!', { duration: 2000 });
      setCart([]);
      
      // Small delay to show success message
      setTimeout(() => {
        setShowTableSelection(true);
        setSelectedTable(null);
        setCurrentOrder(null);
      }, 500);
    } catch (error: any) {
      console.error('Send order error:', error);
      // Check if items were actually added
      if (error.response?.status === 200 || error.response?.status === 201) {
        toast.success('Order sent successfully!');
        setCart([]);
        setTimeout(() => {
          setShowTableSelection(true);
          setSelectedTable(null);
          setCurrentOrder(null);
        }, 500);
      } else {
        toast.error('Failed to send order. Please try again.');
      }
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

  // Table Selection View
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
              View Bookings
            </button>
          </div>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 mb-8">
            {tables.map((table) => (
              <button
                key={table.id}
                onClick={() => handleSelectTable(table)}
                className="aspect-square bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all p-6 flex flex-col items-center justify-center"
              >
                <div className="text-3xl font-bold mb-2">{table.name}</div>
                <div className="text-sm opacity-90">{table.seats} seats</div>
              </button>
            ))}

            <button
              onClick={() => setShowWalkInForm(true)}
              className="aspect-square bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all p-6 flex flex-col items-center justify-center"
            >
              <Plus className="w-12 h-12 mb-2" />
              <div className="text-lg font-semibold">Walk-In</div>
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
                  onKeyPress={(e) => e.key === 'Enter' && handleCreateWalkIn()}
                  className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none mb-6"
                  placeholder="Enter name..."
                />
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

  // Ordering View
  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setShowTableSelection(true)}
            className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Tables</span>
          </button>
          <div className="text-center">
            <h1 className="text-3xl font-bold">{selectedTable.name}</h1>
            <p className="text-white/80 mt-1">{cart.length} items in cart</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-white/80 text-sm">Total</p>
              <p className="text-2xl font-bold">${total.toFixed(2)}</p>
            </div>
            <ShoppingCart className="w-8 h-8" />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveCategory('food')}
            className={`flex-1 py-3 rounded-lg font-semibold transition ${
              activeCategory === 'food'
                ? 'bg-white text-blue-600'
                : 'bg-white/20 hover:bg-white/30'
            }`}
          >
            🍔 Food
          </button>
          <button
            onClick={() => setActiveCategory('drinks')}
            className={`flex-1 py-3 rounded-lg font-semibold transition ${
              activeCategory === 'drinks'
                ? 'bg-white text-blue-600'
                : 'bg-white/20 hover:bg-white/30'
            }`}
          >
            🍷 Drinks
          </button>
          <button
            onClick={() => setActiveCategory('desserts')}
            className={`flex-1 py-3 rounded-lg font-semibold transition ${
              activeCategory === 'desserts'
                ? 'bg-white text-blue-600'
                : 'bg-white/20 hover:bg-white/30'
            }`}
          >
            🍰 Desserts
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex">
        {/* Menu Items - 2/3 width */}
        <div className="flex-1 overflow-y-auto p-6">
          {getCategoryItems().map((category) => (
            <div key={category.id} className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 sticky top-0 bg-gray-50 py-2 z-10">
                {category.name}
              </h2>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {category.items
                  .filter((item: any) => item.available)
                  .map((item: any) => (
                    <button
                      key={item.id}
                      onClick={() => handleAddToCart(item, 1)}
                      className="bg-white rounded-xl shadow-sm border-2 border-gray-200 hover:border-blue-500 hover:shadow-md transition-all p-4 text-left"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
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

        {/* Cart - 1/3 width */}
        <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-2xl font-bold">Current Order</h3>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {cart.length === 0 ? (
              <p className="text-center text-gray-500 py-12">Cart is empty</p>
            ) : (
              cart.map((item, index) => (
                <div
                  key={index}
                  className="bg-gray-50 rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg">{item.menuItem.name}</h4>
                      <p className="text-sm text-gray-600">${item.price.toFixed(2)} each</p>
                    </div>
                    <button
                      onClick={() => handleRemoveFromCart(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleUpdateQuantity(index, -1)}
                        className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center hover:bg-gray-300"
                      >
                        <Minus className="w-5 h-5" />
                      </button>
                      <span className="text-2xl font-bold w-12 text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(index, 1)}
                        className="w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center hover:bg-blue-700"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                    <span className="text-xl font-bold text-blue-600">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-6 border-t border-gray-200 space-y-4">
            <div className="flex justify-between items-center text-2xl font-bold">
              <span>Total:</span>
              <span className="text-blue-600">${total.toFixed(2)}</span>
            </div>
            <button
              onClick={handleSendAll}
              disabled={cart.length === 0}
              className={`w-full py-4 rounded-xl text-xl font-semibold flex items-center justify-center gap-3 transition ${
                cart.length === 0
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-xl'
              }`}
            >
              <Send className="w-6 h-6" />
              Send Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
