import { useState } from 'react';
import { Plus, Minus, MessageSquare } from 'lucide-react';

interface MenuDisplayProps {
  categories: any[];
  onAddToCart: (item: any, quantity: number, specialRequests: string) => void;
}

export default function MenuDisplay({ categories, onAddToCart }: MenuDisplayProps) {
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [specialRequests, setSpecialRequests] = useState('');

  const handleAddClick = (item: any) => {
    setSelectedItem(item);
    setQuantity(1);
    setSpecialRequests('');
  };

  const handleConfirmAdd = () => {
    if (selectedItem) {
      onAddToCart(selectedItem, quantity, specialRequests);
      setSelectedItem(null);
      setQuantity(1);
      setSpecialRequests('');
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      {categories.map((category) => (
        <div key={category.id} className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 sticky top-0 bg-gray-50 py-3 z-10">
            {category.name}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {category.items
              .filter((item: any) => item.available)
              .map((item: any) => (
                <button
                  key={item.id}
                  onClick={() => handleAddClick(item)}
                  className="bg-white rounded-xl shadow-sm border-2 border-gray-200 hover:border-primary-500 hover:shadow-md transition-all p-6 text-left"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">{item.name}</h3>
                    <span className="text-2xl font-bold text-primary-600">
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

      {/* Add Item Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-3xl font-bold mb-2">{selectedItem.name}</h2>
            <p className="text-2xl font-bold text-primary-600 mb-6">
              ${selectedItem.price.toFixed(2)}
            </p>

            {selectedItem.description && (
              <p className="text-gray-600 mb-6">{selectedItem.description}</p>
            )}

            {/* Quantity */}
            <div className="mb-6">
              <label className="block text-lg font-medium text-gray-700 mb-3">
                Quantity
              </label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-16 h-16 bg-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-300 transition"
                >
                  <Minus className="w-6 h-6" />
                </button>
                <span className="text-4xl font-bold w-24 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-16 h-16 bg-primary-600 text-white rounded-xl flex items-center justify-center hover:bg-primary-700 transition"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Special Requests */}
            <div className="mb-6">
              <label className="block text-lg font-medium text-gray-700 mb-3 flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Special Requests
              </label>
              <textarea
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                rows={3}
                placeholder="No nuts, extra sauce, etc..."
              />
            </div>

            {/* Total */}
            <div className="mb-6 p-6 bg-gray-50 rounded-xl">
              <div className="flex justify-between items-center">
                <span className="text-xl font-semibold">Total:</span>
                <span className="text-3xl font-bold text-primary-600">
                  ${(selectedItem.price * quantity).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleConfirmAdd}
                className="flex-1 bg-green-600 text-white py-4 rounded-xl text-xl font-semibold hover:bg-green-700 transition"
              >
                Add to Cart
              </button>
              <button
                onClick={() => setSelectedItem(null)}
                className="px-8 bg-gray-200 text-gray-700 py-4 rounded-xl text-xl font-semibold hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
