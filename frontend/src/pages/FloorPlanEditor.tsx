import { useEffect, useState, useRef } from 'react';
import { Stage, Layer, Rect, Circle, Text, Transformer } from 'react-konva';
import { Plus, Trash2, Zap, Save, Folder, X, Trash } from 'lucide-react';
import toast from 'react-hot-toast';
import { floorPlanAPI, tableAPI, bookingAPI, settingsAPI } from '../lib/api';
import { useStore } from '../store/useStore';
import Konva from 'konva';

// Automatic table sizing
const getTableSize = (seats: number, shape: string) => {
  if (shape === 'CIRCLE') {
    if (seats <= 2) return { width: 60, height: 60 };
    if (seats <= 4) return { width: 80, height: 80 };
    if (seats <= 6) return { width: 100, height: 100 };
    return { width: 120, height: 120 };
  }
  
  if (seats <= 2) return { width: 80, height: 50 };
  if (seats <= 4) return { width: 120, height: 80 };
  if (seats <= 6) return { width: 160, height: 90 };
  if (seats <= 8) return { width: 200, height: 100 };
  return { width: 240, height: 110 };
};

export default function FloorPlanEditor() {
  const { floorPlan, tables, setFloorPlan, setTables, updateTable, selectedDate } = useStore();
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBulkCreate, setShowBulkCreate] = useState(false);
  const [presets, setPresets] = useState<any[]>([]);
  const [maxCovers, setMaxCovers] = useState<number>(80);
  const [bookedTables, setBookedTables] = useState<Set<string>>(new Set());
  const transformerRef = useRef<Konva.Transformer>(null);
  
  const [newTableForm, setNewTableForm] = useState({
    name: '',
    seats: 4,
    shape: 'RECTANGLE',
  });

  const [bulkCreateForm, setBulkCreateForm] = useState({
    prefix: 'Table',
    startNumber: 1,
    count: 10,
    seats: 4,
    shape: 'RECTANGLE',
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadBookedTables();
  }, [selectedDate]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [floorPlanRes, presetsRes, settingsRes] = await Promise.all([
        floorPlanAPI.getActive(),
        floorPlanAPI.getPresets(),
        settingsAPI.getDefault(),
      ]);
      
      if (floorPlanRes.data) {
        setFloorPlan(floorPlanRes.data);
        setTables(floorPlanRes.data.tables || []);
      } else {
        const newPlan = await floorPlanAPI.create({
          name: 'Main Floor',
          isActive: true,
          width: 1200,
          height: 800,
        });
        setFloorPlan(newPlan.data);
        setTables([]);
      }
      
      setPresets(presetsRes.data || []);
      setMaxCovers(settingsRes.data?.maxCoversDinner || 80);
    } catch (error: any) {
      console.error('Load data error:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadBookedTables = async () => {
    try {
      const res = await bookingAPI.getAll({ date: selectedDate });
      const bookedTableIds = new Set(
        res.data
          .filter((b: any) => b.tableId && (b.status === 'CONFIRMED' || b.status === 'SEATED'))
          .map((b: any) => b.tableId)
      );
      setBookedTables(bookedTableIds);
    } catch (error) {
      console.error('Load booked tables error:', error);
    }
  };

  const handleAddTable = async () => {
    if (!floorPlan) {
      toast.error('No floor plan available');
      return;
    }

    if (!newTableForm.name || !newTableForm.name.trim()) {
      toast.error('Please enter a table name');
      return;
    }

    if (newTableForm.seats > maxCovers) {
      toast.error(`Table cannot have more seats than max covers (${maxCovers})`);
      return;
    }

    if (newTableForm.seats < 1) {
      toast.error('Table must have at least 1 seat');
      return;
    }

    const size = getTableSize(newTableForm.seats, newTableForm.shape);

    try {
      const tableData = {
        floorPlanId: floorPlan.id,
        name: newTableForm.name.trim(),
        seats: newTableForm.seats,
        shape: newTableForm.shape,
        x: 100 + (tables.length * 20),
        y: 100 + (tables.length * 20),
        ...size,
        rotation: 0,
      };

      const res = await tableAPI.create(tableData);
      setTables([...tables, res.data]);
      toast.success(`Table "${tableData.name}" added!`);
      setNewTableForm({ name: '', seats: 4, shape: 'RECTANGLE' });
    } catch (error: any) {
      console.error('Add table error:', error);
      toast.error(error.response?.data?.message || 'Failed to add table');
    }
  };

  const handleBulkCreate = async () => {
    if (!floorPlan) {
      toast.error('No floor plan available');
      return;
    }

    if (bulkCreateForm.seats > maxCovers) {
      toast.error(`Tables cannot have more seats than max covers (${maxCovers})`);
      return;
    }

    const { prefix, startNumber, count, seats, shape } = bulkCreateForm;
    const size = getTableSize(seats, shape);

    try {
      const tablesToCreate = [];
      for (let i = 0; i < count; i++) {
        const num = startNumber + i;
        const row = Math.floor(i / 5);
        const col = i % 5;
        
        tablesToCreate.push({
          floorPlanId: floorPlan.id,
          name: `${prefix} ${num}`,
          seats,
          shape,
          x: 50 + (col * (size.width + 40)),
          y: 50 + (row * (size.height + 40)),
          ...size,
          rotation: 0,
        });
      }

      const promises = tablesToCreate.map((table) => tableAPI.create(table));
      const results = await Promise.all(promises);
      
      setTables([...tables, ...results.map(r => r.data)]);
      toast.success(`Created ${count} tables!`);
      setShowBulkCreate(false);
    } catch (error) {
      toast.error('Failed to create tables');
    }
  };

  const handleClearFloor = async () => {
    if (!confirm(`Delete all ${tables.length} tables? This cannot be undone.`)) return;

    try {
      await Promise.all(tables.map(t => tableAPI.delete(t.id)));
      setTables([]);
      toast.success('Floor cleared');
    } catch (error) {
      toast.error('Failed to clear floor');
    }
  };

  const handleSavePreset = async () => {
    const name = prompt('Enter preset name:');
    if (!name) return;

    const presetData = {
      tables: tables.map(t => ({
        name: t.name,
        seats: t.seats,
        shape: t.shape,
        x: t.x,
        y: t.y,
        width: t.width,
        height: t.height,
        rotation: t.rotation,
      })),
    };

    try {
      const res = await floorPlanAPI.savePreset({ name, data: presetData });
      setPresets([...presets, res.data]);
      toast.success('Preset saved!');
    } catch (error) {
      toast.error('Failed to save preset');
    }
  };

  const handleLoadPreset = async (preset: any) => {
    if (!confirm(`Load "${preset.name}"? This will replace all current tables.`)) return;

    try {
      // Delete existing tables
      await Promise.all(tables.map(t => tableAPI.delete(t.id)));
      
      // Create tables from preset
      const promises = preset.data.tables.map((t: any) => 
        tableAPI.create({ ...t, floorPlanId: floorPlan?.id })
      );
      const results = await Promise.all(promises);
      
      setTables(results.map(r => r.data));
      toast.success('Preset loaded!');
    } catch (error) {
      toast.error('Failed to load preset');
    }
  };

  const handleDeletePreset = async (presetId: string) => {
    if (!confirm('Delete this preset?')) return;

    try {
      await floorPlanAPI.deletePreset(presetId);
      setPresets(presets.filter(p => p.id !== presetId));
      toast.success('Preset deleted');
    } catch (error) {
      toast.error('Failed to delete preset');
    }
  };

  const handleDragEnd = async (e: any, tableId: string) => {
    const newPos = { x: e.target.x(), y: e.target.y() };
    try {
      await tableAPI.update(tableId, newPos);
      updateTable(tableId, newPos);
    } catch (error) {
      toast.error('Failed to update table position');
    }
  };

  const handleTransformEnd = async (e: any, tableId: string) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);

    const updates = {
      x: node.x(),
      y: node.y(),
      width: Math.max(5, node.width() * scaleX),
      height: Math.max(5, node.height() * scaleY),
      rotation: node.rotation(),
    };

    try {
      await tableAPI.update(tableId, updates);
      updateTable(tableId, updates);
    } catch (error) {
      toast.error('Failed to update table');
    }
  };

  const handleDeleteTable = async (tableId: string) => {
    if (!confirm('Delete this table?')) return;

    try {
      await tableAPI.delete(tableId);
      setTables(tables.filter((t) => t.id !== tableId));
      setSelectedTableId(null);
      toast.success('Table deleted');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete table');
    }
  };

  const renderTable = (table: any) => {
    const isSelected = table.id === selectedTableId;
    const isBooked = bookedTables.has(table.id);
    const fillColor = isBooked ? '#10b981' : '#e55d4f'; // Green if booked, red otherwise

    if (table.shape === 'CIRCLE') {
      return (
        <>
          <Circle
            key={table.id}
            id={table.id}
            x={table.x}
            y={table.y}
            radius={table.width / 2}
            fill={fillColor}
            stroke={isSelected ? '#047857' : '#059669'}
            strokeWidth={isSelected ? 3 : 2}
            draggable
            onClick={() => setSelectedTableId(table.id)}
            onDragEnd={(e) => handleDragEnd(e, table.id)}
            onTransformEnd={(e) => handleTransformEnd(e, table.id)}
          />
          <Text
            x={table.x - 30}
            y={table.y - 10}
            text={`${table.name}\n${table.seats} seats`}
            fontSize={12}
            fill="white"
            fontStyle="bold"
            align="center"
            width={60}
          />
        </>
      );
    }

    return (
      <>
        <Rect
          key={table.id}
          id={table.id}
          x={table.x}
          y={table.y}
          width={table.width}
          height={table.height}
          rotation={table.rotation}
          fill={fillColor}
          stroke={isSelected ? (isBooked ? '#047857' : '#af2f23') : (isBooked ? '#059669' : '#d13f2f')}
          strokeWidth={isSelected ? 3 : 2}
          cornerRadius={8}
          draggable
          onClick={() => setSelectedTableId(table.id)}
          onDragEnd={(e) => handleDragEnd(e, table.id)}
          onTransformEnd={(e) => handleTransformEnd(e, table.id)}
        />
        <Text
          x={table.x + 10}
          y={table.y + table.height / 2 - 12}
          text={`${table.name}\n${table.seats} seats`}
          fontSize={11}
          fill="white"
          fontStyle="bold"
        />
      </>
    );
  };

  useEffect(() => {
    if (selectedTableId && transformerRef.current) {
      const stage = transformerRef.current.getStage();
      const selectedNode = stage?.findOne(`#${selectedTableId}`);
      if (selectedNode) {
        transformerRef.current.nodes([selectedNode]);
        transformerRef.current.getLayer()?.batchDraw();
      }
    }
  }, [selectedTableId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Floor Plan Editor</h1>
          <p className="text-gray-600 mt-2">Design your restaurant layout</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleClearFloor}
            className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition flex items-center gap-2"
          >
            <Trash className="w-4 h-4" />
            Clear Floor
          </button>
          <button
            onClick={handleSavePreset}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Preset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Sidebar - Presets */}
        <div className="lg:col-span-1 space-y-6">
          {/* Saved Presets */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Folder className="w-5 h-5 text-blue-500" />
              Saved Presets
            </h3>
            {presets.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No presets saved yet</p>
            ) : (
              <div className="space-y-2">
                {presets.map((preset) => (
                  <div
                    key={preset.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                  >
                    <button
                      onClick={() => handleLoadPreset(preset)}
                      className="flex-1 text-left text-sm font-medium text-gray-700 hover:text-primary-600"
                    >
                      {preset.name}
                    </button>
                    <button
                      onClick={() => handleDeletePreset(preset.id)}
                      className="p-1 hover:bg-red-100 rounded"
                    >
                      <X className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800 font-medium mb-2">💡 Legend:</p>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span className="text-xs text-blue-700">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span className="text-xs text-blue-700">Booked</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center Sidebar - Controls */}
        <div className="lg:col-span-1 space-y-6">
          {/* Quick Add */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-lg font-semibold mb-4">Add Single Table</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Table Name
                </label>
                <input
                  type="text"
                  value={newTableForm.name}
                  onChange={(e) => setNewTableForm({ ...newTableForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  placeholder="Table 1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Seats (max {maxCovers})
                </label>
                <input
                  type="number"
                  value={newTableForm.seats}
                  onChange={(e) =>
                    setNewTableForm({ ...newTableForm, seats: parseInt(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  min="1"
                  max={maxCovers}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Shape
                </label>
                <select
                  value={newTableForm.shape}
                  onChange={(e) => setNewTableForm({ ...newTableForm, shape: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                >
                  <option value="RECTANGLE">Rectangle</option>
                  <option value="SQUARE">Square</option>
                  <option value="CIRCLE">Circle</option>
                </select>
              </div>

              <button
                onClick={handleAddTable}
                className="w-full bg-primary-600 text-white py-2 rounded-lg font-medium hover:bg-primary-700 transition flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Table
              </button>
            </div>
          </div>

          {/* Bulk Create */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              Bulk Create
            </h3>
            
            {!showBulkCreate ? (
              <button
                onClick={() => setShowBulkCreate(true)}
                className="w-full bg-yellow-500 text-white py-2 rounded-lg font-medium hover:bg-yellow-600 transition"
              >
                Create Multiple Tables
              </button>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prefix
                  </label>
                  <input
                    type="text"
                    value={bulkCreateForm.prefix}
                    onChange={(e) =>
                      setBulkCreateForm({ ...bulkCreateForm, prefix: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start #
                    </label>
                    <input
                      type="number"
                      value={bulkCreateForm.startNumber}
                      onChange={(e) =>
                        setBulkCreateForm({
                          ...bulkCreateForm,
                          startNumber: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                      min="1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Count
                    </label>
                    <input
                      type="number"
                      value={bulkCreateForm.count}
                      onChange={(e) =>
                        setBulkCreateForm({
                          ...bulkCreateForm,
                          count: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                      min="1"
                      max="50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Seats
                    </label>
                    <input
                      type="number"
                      value={bulkCreateForm.seats}
                      onChange={(e) =>
                        setBulkCreateForm({
                          ...bulkCreateForm,
                          seats: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                      min="1"
                      max={maxCovers}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Shape
                    </label>
                    <select
                      value={bulkCreateForm.shape}
                      onChange={(e) =>
                        setBulkCreateForm({ ...bulkCreateForm, shape: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                    >
                      <option value="RECTANGLE">Rect</option>
                      <option value="CIRCLE">Circle</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleBulkCreate}
                    className="flex-1 bg-yellow-500 text-white py-2 rounded-lg font-medium hover:bg-yellow-600 transition"
                  >
                    Create {bulkCreateForm.count}
                  </button>
                  <button
                    onClick={() => setShowBulkCreate(false)}
                    className="px-4 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Selected Table */}
          {selectedTableId && (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-lg font-semibold mb-4">Selected Table</h3>
              {(() => {
                const table = tables.find((t) => t.id === selectedTableId);
                if (!table) return null;
                const isBooked = bookedTables.has(table.id);
                return (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Name:</span> {table.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Seats:</span> {table.seats}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Shape:</span> {table.shape}
                    </p>
                    {isBooked && (
                      <div className="p-2 bg-green-50 border border-green-200 rounded text-sm text-green-700">
                        ✓ Currently booked
                      </div>
                    )}
                    <button
                      onClick={() => handleDeleteTable(table.id)}
                      className="w-full bg-red-600 text-white py-2 rounded-lg font-medium hover:bg-red-700 transition flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Table
                    </button>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Canvas */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="mb-4 flex justify-between items-center">
              <h3 className="text-lg font-semibold">Restaurant Layout</h3>
              <p className="text-sm text-gray-500">{tables.length} tables</p>
            </div>
            <div className="border-2 border-dashed border-gray-200 rounded-lg overflow-hidden">
              <Stage
                width={floorPlan?.width || 1200}
                height={floorPlan?.height || 800}
                onClick={(e) => {
                  if (e.target === e.target.getStage()) {
                    setSelectedTableId(null);
                  }
                }}
              >
                <Layer>
                  <Rect
                    x={0}
                    y={0}
                    width={floorPlan?.width || 1200}
                    height={floorPlan?.height || 800}
                    fill="#f9fafb"
                  />
                  {tables.map((table) => renderTable(table))}
                  <Transformer ref={transformerRef} />
                </Layer>
              </Stage>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
