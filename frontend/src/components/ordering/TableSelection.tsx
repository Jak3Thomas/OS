import { useState } from 'react';
import { Users, Plus } from 'lucide-react';

interface TableSelectionProps {
  tables: any[];
  onSelectTable: (table: any) => void;
  onCreateWalkIn: (name: string) => void;
}

export default function TableSelection({
  tables,
  onSelectTable,
  onCreateWalkIn,
}: TableSelectionProps) {
  const [showWalkInForm, setShowWalkInForm] = useState(false);
  const [walkInName, setWalkInName] = useState('');

  const handleWalkInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (walkInName.trim()) {
      onCreateWalkIn(walkInName);
      setWalkInName('');
      setShowWalkInForm(false);
    }
  };

  return (
    <div className="p-8">
      <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 mb-8">
        {tables.map((table) => (
          <button
            key={table.id}
            onClick={() => onSelectTable(table)}
            className="aspect-square bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all p-6 flex flex-col items-center justify-center"
          >
            <div className="text-3xl font-bold mb-2">{table.name}</div>
            <div className="flex items-center gap-1 text-sm opacity-90">
              <Users className="w-4 h-4" />
              <span>{table.seats}</span>
            </div>
          </button>
        ))}

        {/* Walk-in Button */}
        <button
          onClick={() => setShowWalkInForm(true)}
          className="aspect-square bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all p-6 flex flex-col items-center justify-center"
        >
          <Plus className="w-12 h-12 mb-2" />
          <div className="text-lg font-semibold">Walk-In</div>
        </button>
      </div>

      {/* Walk-in Form Modal */}
      {showWalkInForm && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowWalkInForm(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold mb-6">Walk-In Customer</h2>
            <form onSubmit={handleWalkInSubmit}>
              <div className="mb-6">
                <label className="block text-lg font-medium text-gray-700 mb-3">
                  Customer Name
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  placeholder="Enter name..."
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white py-4 rounded-xl text-lg font-semibold hover:bg-green-700 transition"
                >
                  Start Order
                </button>
                <button
                  type="button"
                  onClick={() => setShowWalkInForm(false)}
                  className="px-6 bg-gray-200 text-gray-700 py-4 rounded-xl text-lg font-semibold hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
