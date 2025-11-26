import { useEffect, useState } from 'react';
import { Clock, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ordersAPI } from '../lib/api';
import { useStore } from '../store/useStore';

export default function KitchenDisplay() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useStore();
  const [showDone, setShowDone] = useState(false);

  useEffect(() => {
    loadOrders();

    if (socket) {
      socket.on('order-created', loadOrders);
      socket.on('order-updated', loadOrders);
      socket.on('ticket-printed', loadOrders);
    }

    return () => {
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
      toast.success('Item marked ready');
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

  // Filter to show food AND desserts (not drinks)
  const filteredOrders = orders.map(order => ({
    ...order,
    orderItems: order.orderItems.filter((item: any) => 
      item.menuItem.category.type !== 'DRINKS'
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-100 p-6">
      <div className="mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">🔥 Kitchen Display</h1>
            <p className="text-gray-600 mt-2">{activeOrders.length} active food orders</p>
          </div>
          <button
            onClick={() => setShowDone(!showDone)}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              showDone
                ? 'bg-gray-600 text-white'
                : 'bg-white text-gray-700 border-2 border-gray-300'
            }`}
          >
            {showDone ? 'Hide Done' : `Show Done (${doneOrders.length})`}
          </button>
        </div>
      </div>

      {activeOrders.length === 0 && !showDone && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">All Clear!</h2>
          <p className="text-gray-600">No active kitchen orders</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {activeOrders.map((order) => {
          const elapsed = getElapsedTime(order.createdAt);
          const colorClass = getOrderColor(elapsed);

          return (
            <div
              key={order.id}
              className={`rounded-xl shadow-lg border-2 p-6 ${colorClass}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-bold">
                    {order.table?.name || order.walkInName || 'Walk-in'}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                    <Clock className="w-4 h-4" />
                    <span>{elapsed} min ago</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {order.orderItems.map((item: any) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg bg-white border-2 border-gray-300"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="font-bold text-lg">
                          {item.quantity}x {item.menuItem.name}
                        </span>
                        {item.specialRequests && (
                          <p className="text-sm text-gray-700 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            {item.specialRequests}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleMarkReady(item.id)}
                      className="w-full bg-green-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition mt-2"
                    >
                      ✓ Mark Ready
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t-2 border-gray-300">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Order Total:</span>
                  <span className="text-xl font-bold">${order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          );
        })}

        {showDone && doneOrders.map((order) => (
          <div
            key={`done-${order.id}`}
            className="rounded-xl shadow-lg border-2 p-6 bg-gray-100 border-gray-300 opacity-60"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-2xl font-bold">
                  {order.table?.name || order.walkInName || 'Walk-in'}
                </h3>
                <span className="text-sm text-green-600 font-semibold">✓ READY</span>
              </div>
            </div>

            <div className="space-y-3">
              {order.orderItems.map((item: any) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg bg-green-200 border-2 border-green-400"
                >
                  <span className="font-bold text-lg text-green-800">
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
