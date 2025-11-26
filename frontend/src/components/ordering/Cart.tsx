import { Trash2, Send } from 'lucide-react';

interface CartProps {
  items: any[];
  onRemove: (index: number) => void;
  onSend: () => void;
  sendLabel: string;
}

export default function Cart({ items, onRemove, onSend, sendLabel }: CartProps) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-full flex flex-col">
      <h3 className="text-2xl font-bold mb-4">Current Order</h3>

      {/* Items */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-3">
        {items.length === 0 ? (
          <p className="text-center text-gray-500 py-12">Cart is empty</p>
        ) : (
          items.map((item, index) => (
            <div
              key={index}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold text-lg">
                    {item.quantity}x {item.menuItem.name}
                  </h4>
                  {item.specialRequests && (
                    <p className="text-sm text-gray-600 mt-1">
                      Note: {item.specialRequests}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => onRemove(index)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition ml-2"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">
                  ${item.price.toFixed(2)} each
                </span>
                <span className="text-lg font-bold text-primary-600">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Total */}
      {items.length > 0 && (
        <div className="border-t border-gray-200 pt-4 mb-4">
          <div className="flex justify-between items-center">
            <span className="text-xl font-semibold">Total:</span>
            <span className="text-3xl font-bold text-primary-600">
              ${total.toFixed(2)}
            </span>
          </div>
        </div>
      )}

      {/* Send Button */}
      <button
        onClick={onSend}
        disabled={items.length === 0}
        className={`w-full py-4 rounded-xl text-xl font-semibold flex items-center justify-center gap-3 transition ${
          items.length === 0
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-green-600 text-white hover:bg-green-700'
        }`}
      >
        <Send className="w-6 h-6" />
        {sendLabel}
      </button>
    </div>
  );
}
