import { useEffect, useState } from 'react';
import { Clock, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersAPI } from '../lib/api';
import { useStore } from '../store/useStore';

export default function KitchenDisplayStandalone() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useStore();
  const [showDone, setShowDone] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    loadOrders();

    // Update time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    if (socket) {
      socket.on('order-created', loadOrders);
      socket.on('order-updated', loadOrders);
      socket.on('ticket-printed', loadOrders);
    }

    return () => {
      clearInterval(timeInterval);
      if (socket) {
        socket.off('order-created');
        socket.off('order-updated');
        socket.off('ticket-printed');
      }
    };
  }, [socket]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await ordersAPI.getActive();
      setOrders(res.data || []);
    } catch (error) {
      console.error('Load orders error:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkReady = async (itemId: string) => {
    try {
      await ordersAPI.updateItemStatus(itemId, 'READY');
      await loadOrders();
      toast.success('Dish ready!');
    } catch (error) {
      toast.error('Failed to update item');
    }
  };

  const getElapsedTime = (createdAt: string) => {
    const diff = Date.now() - new Date(createdAt).getTime();
    const minutes = Math.floor(diff / 60000);
    return minutes;
  };

  const getOrderColor = (minutes: number) => {
    if (minutes < 10) return 'bg-green-100 border-green-300';
    if (minutes < 20) return 'bg-yellow-100 border-yellow-300';
    return 'bg-red-100 border-red-300';
  };

  // Filter to show only food items (not drinks or desserts)
  const filteredOrders = orders.map(order => ({
    ...order,
    orderItems: order.orderItems.filter((item: any) => 
      item.menuItem.category.type !== 'DRINKS' && 
      item.menuItem.category.type !== 'DESSERTS'
    ),
  })).filter(order => order.orderItems.length > 0);

  const activeOrders = filteredOrders.map(order => ({
    ...order,
    orderItems: order.orderItems.filter((item: any) => item.status !== 'READY'),
  })).filter(order => order.orderItems.length > 0);

  const doneOrders = filteredOrders.map(order => ({
    ...order,
    orderItems: order.orderItems.filter((item: any) => item.status === 'READY'),
  })).filter(order => order.orderItems.length > 0);

  if (loading && orders.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-orange-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-700">Loading Kitchen Display...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-100 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="bg-white rounded-2xl shadow-lg p-4">
              <h1 className="text-5xl font-bold text-orange-600">🔥 KITCHEN</h1>
            </div>
            <div className="bg-white rounded-xl shadow-md px-6 py-4">
              <div className="text-3xl font-bold text-gray-900">
                {currentTime.toLocaleTimeString()}
              </div>
              <div className="text-sm text-gray-600">
                {currentTime.toLocaleDateString()}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white rounded-xl shadow-md px-8 py-4 text-center">
              <div className="text-4xl font-bold text-orange-600">{activeOrders.length}</div>
              <div className="text-sm text-gray-600 font-semibold">Active</div>
            </div>
            <button
              onClick={() => setShowDone(!showDone)}
              className={`px-6 py-4 rounded-xl font-semibold text-lg transition shadow-lg ${
                showDone
                  ? 'bg-gray-600 text-white'
                  : 'bg-white text-gray-700 border-2 border-gray-300'
              }`}
            >
              {showDone ? 'Hide Done' : `Show Done (${doneOrders.length})`}
            </button>
            <button
              onClick={loadOrders}
              className="p-4 bg-white rounded-xl shadow-lg hover:bg-gray-50 transition"
              title="Refresh"
            >
              <RefreshCw className="w-6 h-6 text-orange-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {activeOrders.length === 0 && !showDone && (
        <div className="bg-white rounded-2xl shadow-xl border-2 border-gray-200 p-16 text-center">
          <CheckCircle className="w-24 h-24 text-green-500 mx-auto mb-6" />
          <h2 className="text-4xl font-bold text-gray-900 mb-4">All Clear!</h2>
          <p className="text-xl text-gray-600">No active kitchen orders</p>
        </div>
      )}

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {activeOrders.map((order) => {
          const elapsed = getElapsedTime(order.createdAt);
          const colorClass = getOrderColor(elapsed);

          return (
            <div
              key={order.id}
              className={`rounded-2xl shadow-xl border-4 p-6 ${colorClass}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-3xl font-bold">
                    {order.table?.name || order.walkInName || 'Walk-in'}
                  </h3>
                  <div className="flex items-center gap-2 text-lg text-gray-700 mt-2">
                    <Clock className="w-5 h-5" />
                    <span className="font-bold">{elapsed} min</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {order.orderItems.map((item: any) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-white border-3 border-gray-400"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <span className="font-bold text-2xl">
                          {item.quantity}x
                        </span>
                        <span className="font-bold text-xl ml-2">
                          {item.menuItem.name}
                        </span>
                        {item.specialRequests && (
                          <p className="text-base text-gray-700 mt-2 flex items-center gap-1">
                            <AlertCircle className="w-5 h-5" />
                            {item.specialRequests}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleMarkReady(item.id)}
                      className="w-full bg-green-600 text-white py-3 rounded-xl text-lg font-bold hover:bg-green-700 transition shadow-md"
                    >
                      ✓ READY
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {showDone && doneOrders.map((order) => (
          <div
            key={`done-${order.id}`}
            className="rounded-2xl shadow-xl border-4 p-6 bg-gray-100 border-gray-400 opacity-60"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-3xl font-bold">
                  {order.table?.name || order.walkInName || 'Walk-in'}
                </h3>
                <span className="text-lg text-green-600 font-bold">✓ READY</span>
              </div>
            </div>

            <div className="space-y-3">
              {order.orderItems.map((item: any) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-green-200 border-3 border-green-500"
                >
                  <span className="font-bold text-xl text-green-800">
                    {item.quantity}x {item.menuItem.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
