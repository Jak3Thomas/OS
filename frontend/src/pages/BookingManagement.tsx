import { useEffect, useState } from 'react';
import { DndContext, DragEndEvent, useDraggable, useDroppable } from '@dnd-kit/core';
import { AlertCircle, Phone, Mail, DollarSign, UtensilsCrossed, Plus, Edit, X, Trash } from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingAPI, floorPlanAPI } from '../lib/api';
import { useStore } from '../store/useStore';

export default function BookingManagement() {
  const { selectedDate, setSelectedDate, bookings, setBookings } = useStore();
  const [floorPlan, setFloorPlan] = useState<any>(null);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showAllBookings, setShowAllBookings] = useState(false);
  const [loading, setLoading] = useState(true);

  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    date: selectedDate,
    time: '19:00',
    partySize: 2,
    depositAmount: 0,
    depositPaid: false,
    specialRequests: '',
    preOrders: '',
    allergies: '',
  });

  useEffect(() => {
    loadData();
  }, [selectedDate, showAllBookings]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      let bookingsRes;
      if (showAllBookings) {
        bookingsRes = await bookingAPI.getAll({ all: 'true' });
      } else {
        bookingsRes = await bookingAPI.getAll({ date: selectedDate });
      }
      
      const floorPlanRes = await floorPlanAPI.getActive();
      
      setBookings(bookingsRes.data);
      setFloorPlan(floorPlanRes.data);
    } catch (error) {
      console.error('Load data error:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const bookingId = active.id as string;
    const tableId = over.id as string;

    try {
      await bookingAPI.assignTable(bookingId, tableId);
      await loadData();
      toast.success('Booking assigned to table');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to assign table');
    }
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      customer: {
        name: bookingForm.customerName,
        phone: bookingForm.customerPhone,
        email: bookingForm.customerEmail,
      },
      date: bookingForm.date,
      time: bookingForm.time,
      partySize: bookingForm.partySize,
      depositAmount: bookingForm.depositAmount,
      depositPaid: bookingForm.depositPaid,
      specialRequests: bookingForm.specialRequests,
      preOrders: bookingForm.preOrders
        ? bookingForm.preOrders.split('\n').map((line) => {
            const [itemName, quantity] = line.split('x');
            return {
              itemName: itemName?.trim() || line,
              quantity: parseInt(quantity) || 1,
              price: 0,
            };
          })
        : [],
      allergies: bookingForm.allergies
        ? bookingForm.allergies.split(',').map((a) => ({
            allergen: a.trim(),
            severity: 'MODERATE',
          }))
        : [],
    };

    try {
      await bookingAPI.create(payload);
      toast.success('Booking created!');
      setShowCreateForm(false);
      setBookingForm({
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        date: selectedDate,
        time: '19:00',
        partySize: 2,
        depositAmount: 0,
        depositPaid: false,
        specialRequests: '',
        preOrders: '',
        allergies: '',
      });
      await loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create booking');
    }
  };

  const handleEditBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;

    const payload = {
      date: bookingForm.date,
      time: bookingForm.time,
      partySize: bookingForm.partySize,
      depositAmount: bookingForm.depositAmount,
      depositPaid: bookingForm.depositPaid,
      specialRequests: bookingForm.specialRequests,
      preOrders: bookingForm.preOrders
        ? bookingForm.preOrders.split('\n').map((line) => {
            const [itemName, quantity] = line.split('x');
            return {
              itemName: itemName?.trim() || line,
              quantity: parseInt(quantity) || 1,
              price: 0,
            };
          })
        : [],
      allergies: bookingForm.allergies
        ? bookingForm.allergies.split(',').map((a) => ({
            allergen: a.trim(),
            severity: 'MODERATE',
          }))
        : [],
    };

    try {
      await bookingAPI.update(selectedBooking.id, payload);
      toast.success('Booking updated!');
      setShowEditForm(false);
      await loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update booking');
    }
  };

  const handleDeleteBooking = async (bookingId: string) => {
    if (!confirm('Delete this booking?')) return;

    try {
      await bookingAPI.delete(bookingId);
      toast.success('Booking deleted');
      setSelectedBooking(null);
      await loadData();
    } catch (error) {
      toast.error('Failed to delete booking');
    }
  };

  const openEditForm = (booking: any) => {
    setSelectedBooking(booking);
    setBookingForm({
      customerName: booking.customer.name,
      customerPhone: booking.customer.phone,
      customerEmail: booking.customer.email || '',
      date: booking.date.split('T')[0],
      time: booking.time,
      partySize: booking.partySize,
      depositAmount: booking.depositAmount,
      depositPaid: booking.depositPaid,
      specialRequests: booking.specialRequests || '',
      preOrders: booking.preOrders?.map((po: any) => `${po.itemName} x${po.quantity}`).join('\n') || '',
      allergies: booking.allergies?.map((a: any) => a.allergen).join(', ') || '',
    });
    setShowEditForm(true);
  };

  const unassignedBookings = bookings.filter((b) => !b.tableId);
  const assignedBookings = bookings.filter((b) => b.tableId);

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
          <h1 className="text-3xl font-bold text-gray-900">Booking Management</h1>
          <p className="text-gray-600 mt-2">Manage reservations and table assignments</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setShowAllBookings(!showAllBookings);
              if (showAllBookings) {
                setSelectedDate(new Date().toISOString().split('T')[0]);
              }
            }}
            className={`px-6 py-3 rounded-lg font-medium transition flex items-center gap-2 ${
              showAllBookings
                ? 'bg-purple-600 text-white hover:bg-purple-700'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {showAllBookings ? 'Show Today' : 'All Bookings'}
          </button>
          <button
            onClick={() => {
              setBookingForm({
                ...bookingForm,
                date: selectedDate,
              });
              setShowCreateForm(true);
            }}
            className="bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700 transition flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            New Booking
          </button>
        </div>
      </div>

      {/* Date Selector - only show when not viewing all bookings */}
      {!showAllBookings && (
        <div className="mb-6">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
          />
        </div>
      )}

      {showAllBookings ? (
        /* All Bookings Table View */
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold">All Bookings ({bookings.length})</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Party Size
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Table
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {new Date(booking.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                      {booking.time}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {booking.customer.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {booking.partySize}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {booking.table?.name || 'Not assigned'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          booking.status === 'CONFIRMED' || booking.status === 'SEATED'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedBooking(booking)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          View
                        </button>
                        <button
                          onClick={() => openEditForm(booking)}
                          className="text-green-600 hover:text-green-800"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteBooking(booking.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Normal Drag and Drop View */
        <DndContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Unassigned Bookings */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold">
                  Unassigned Bookings ({unassignedBookings.length})
                </h3>
              </div>
              <div className="p-4 space-y-3 max-h-[600px] overflow-y-auto">
                {unassignedBookings.map((booking) => (
                  <DraggableBooking
                    key={booking.id}
                    booking={booking}
                    onClick={() => setSelectedBooking(booking)}
                    onEdit={() => openEditForm(booking)}
                    onDelete={() => handleDeleteBooking(booking.id)}
                    isSelected={selectedBooking?.id === booking.id}
                  />
                ))}
                {unassignedBookings.length === 0 && (
                  <p className="text-center text-gray-500 py-8">
                    All bookings are assigned
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Tables with Bookings */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold">Tables</h3>
              </div>
              <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                {floorPlan?.tables?.map((table: any) => {
                  const tableBookings = assignedBookings.filter(
                    (b) => b.tableId === table.id
                  );
                  return (
                    <DroppableTable
                      key={table.id}
                      table={table}
                      bookings={tableBookings}
                      onBookingClick={setSelectedBooking}
                      onEdit={openEditForm}
                      onDelete={handleDeleteBooking}
                      selectedBookingId={selectedBooking?.id}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </DndContext>
      )}

      {/* Booking Details Modal */}
      {selectedBooking && !showEditForm && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onEdit={() => openEditForm(selectedBooking)}
          onDelete={() => handleDeleteBooking(selectedBooking.id)}
        />
      )}

      {/* Create Booking Form */}
      {showCreateForm && (
        <BookingFormModal
          title="Create New Booking"
          formData={bookingForm}
          onChange={setBookingForm}
          onSubmit={handleCreateBooking}
          onClose={() => setShowCreateForm(false)}
        />
      )}

      {/* Edit Booking Form */}
      {showEditForm && (
        <BookingFormModal
          title="Edit Booking"
          formData={bookingForm}
          onChange={setBookingForm}
          onSubmit={handleEditBooking}
          onClose={() => setShowEditForm(false)}
          isEdit
        />
      )}
    </div>
  );
}

function DraggableBooking({
  booking,
  onClick,
  onEdit,
  onDelete,
  isSelected,
}: {
  booking: any;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isSelected: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: booking.id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.5 : 1,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`p-4 bg-white border-2 rounded-lg cursor-move hover:shadow-md transition ${
        isSelected ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <p className="font-semibold text-gray-900">{booking.customer.name}</p>
        <div className="flex gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="p-1 hover:bg-blue-100 rounded"
          >
            <Edit className="w-3 h-3 text-blue-600" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1 hover:bg-red-100 rounded"
          >
            <Trash className="w-3 h-3 text-red-600" />
          </button>
        </div>
      </div>
      <p className="text-sm font-medium text-primary-600">{booking.time}</p>
      <p className="text-sm text-gray-600">Party of {booking.partySize}</p>
      {booking.preOrders.length > 0 && (
        <div className="mt-2 flex items-center gap-1 text-xs text-blue-600">
          <UtensilsCrossed className="w-3 h-3" />
          Pre-orders
        </div>
      )}
      {booking.allergies.length > 0 && (
        <div className="mt-1 flex items-center gap-1 text-xs text-red-600">
          <AlertCircle className="w-3 h-3" />
          Allergies
        </div>
      )}
    </div>
  );
}

function DroppableTable({
  table,
  bookings,
  onBookingClick,
  onEdit,
  onDelete,
  selectedBookingId,
}: {
  table: any;
  bookings: any[];
  onBookingClick: (booking: any) => void;
  onEdit: (booking: any) => void;
  onDelete: (id: string) => void;
  selectedBookingId?: string;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: table.id });

  return (
    <div
      ref={setNodeRef}
      className={`p-4 border-2 rounded-lg transition ${
        isOver
          ? 'border-primary-500 bg-primary-50'
          : 'border-gray-200 bg-gray-50'
      }`}
    >
      <div className="mb-3">
        <p className="font-semibold text-gray-900">{table.name}</p>
        <p className="text-sm text-gray-600">{table.seats} seats</p>
      </div>
      <div className="space-y-2">
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className={`p-2 bg-white border rounded cursor-pointer hover:shadow transition ${
              selectedBookingId === booking.id
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200'
            }`}
          >
            <div className="flex justify-between items-start">
              <div onClick={() => onBookingClick(booking)} className="flex-1">
                <p className="text-sm font-medium">{booking.customer.name}</p>
                <p className="text-xs text-gray-600">
                  {booking.time} • {booking.partySize} people
                </p>
              </div>
              <div className="flex gap-1 ml-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(booking);
                  }}
                  className="p-1 hover:bg-blue-100 rounded"
                >
                  <Edit className="w-3 h-3 text-blue-600" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(booking.id);
                  }}
                  className="p-1 hover:bg-red-100 rounded"
                >
                  <Trash className="w-3 h-3 text-red-600" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {bookings.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-2">Drop booking here</p>
        )}
      </div>
    </div>
  );
}

function BookingDetailsModal({
  booking,
  onClose,
  onEdit,
  onDelete,
}: {
  booking: any;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Booking Details</h2>
          <div className="flex gap-2">
            <button
              onClick={onEdit}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              Edit
            </button>
            <button
              onClick={onDelete}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2"
            >
              <Trash className="w-4 h-4" />
              Delete
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Customer Info */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Customer Information</h3>
            <div className="space-y-2">
              <p className="text-gray-900 font-medium">{booking.customer.name}</p>
              {booking.customer.email && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4" />
                  {booking.customer.email}
                </div>
              )}
              <div className="flex items-center gap-2 text-gray-600">
                <Phone className="w-4 h-4" />
                {booking.customer.phone}
              </div>
            </div>
          </div>

          {/* Booking Info */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Reservation Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Date & Time</p>
                <p className="font-medium">
                  {new Date(booking.date).toLocaleDateString()} at {booking.time}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Party Size</p>
                <p className="font-medium">{booking.partySize} people</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Table</p>
                <p className="font-medium">{booking.table?.name || 'Not assigned'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <span
                  className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    booking.status === 'CONFIRMED' || booking.status === 'SEATED'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {booking.status}
                </span>
              </div>
            </div>
          </div>

          {/* Deposit */}
          {booking.depositAmount > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Payment</h3>
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">Deposit</p>
                  <p className="font-medium">${booking.depositAmount.toFixed(2)}</p>
                </div>
                <div className="ml-auto">
                  {booking.depositPaid ? (
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                      Paid
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                      Unpaid
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Pre-orders */}
          {booking.preOrders.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Pre-orders</h3>
              <div className="space-y-2">
                {booking.preOrders.map((order: any, index: number) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-3 bg-blue-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{order.itemName}</p>
                      {order.notes && (
                        <p className="text-sm text-gray-600 mt-1">{order.notes}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-medium">x{order.quantity}</p>
                      {order.price > 0 && (
                        <p className="text-sm text-gray-600">${order.price.toFixed(2)}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Allergies */}
          {booking.allergies.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3 text-red-700">
                ⚠️ Food Allergies
              </h3>
              <div className="space-y-2">
                {booking.allergies.map((allergy: any, index: number) => (
                  <div
                    key={index}
                    className="p-3 bg-red-50 border-l-4 border-red-500 rounded"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-red-900">{allergy.allergen}</p>
                        {allergy.notes && (
                          <p className="text-sm text-red-700 mt-1">{allergy.notes}</p>
                        )}
                      </div>
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded ${
                          allergy.severity === 'ANAPHYLAXIS'
                            ? 'bg-red-600 text-white'
                            : allergy.severity === 'SEVERE'
                            ? 'bg-red-500 text-white'
                            : 'bg-red-200 text-red-800'
                        }`}
                      >
                        {allergy.severity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Special Requests */}
          {booking.specialRequests && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Special Requests</h3>
              <p className="text-gray-700 p-4 bg-gray-50 rounded-lg">
                {booking.specialRequests}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BookingFormModal({
  title,
  formData,
  onChange,
  onSubmit,
  onClose,
  isEdit = false,
}: {
  title: string;
  formData: any;
  onChange: (data: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
  isEdit?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-6">
          {/* Customer Info */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Customer Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  disabled={isEdit}
                  value={formData.customerName}
                  onChange={(e) =>
                    onChange({ ...formData, customerName: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone *
                </label>
                <input
                  type="tel"
                  required
                  disabled={isEdit}
                  value={formData.customerPhone}
                  onChange={(e) =>
                    onChange({ ...formData, customerPhone: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-gray-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  disabled={isEdit}
                  value={formData.customerEmail}
                  onChange={(e) =>
                    onChange({ ...formData, customerEmail: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none disabled:bg-gray-100"
                />
              </div>
            </div>
          </div>

          {/* Booking Details */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Reservation Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => onChange({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time *
                </label>
                <input
                  type="time"
                  required
                  value={formData.time}
                  onChange={(e) => onChange({ ...formData, time: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Party Size *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.partySize}
                  onChange={(e) =>
                    onChange({ ...formData, partySize: parseInt(e.target.value) })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Payment</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deposit Amount
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.depositAmount}
                  onChange={(e) =>
                    onChange({
                      ...formData,
                      depositAmount: parseFloat(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.depositPaid}
                    onChange={(e) =>
                      onChange({ ...formData, depositPaid: e.target.checked })
                    }
                    className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Deposit Paid
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Pre-orders */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pre-orders (one per line: "Item name x2")
            </label>
            <textarea
              rows={3}
              value={formData.preOrders}
              onChange={(e) => onChange({ ...formData, preOrders: e.target.value })}
              placeholder="Ribeye Steak x2&#10;Caesar Salad x1"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>

          {/* Allergies */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Allergies (comma separated)
            </label>
            <input
              type="text"
              value={formData.allergies}
              onChange={(e) => onChange({ ...formData, allergies: e.target.value })}
              placeholder="Peanuts, Shellfish, Gluten"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>

          {/* Special Requests */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Special Requests
            </label>
            <textarea
              rows={3}
              value={formData.specialRequests}
              onChange={(e) =>
                onChange({ ...formData, specialRequests: e.target.value })
              }
              placeholder="Window seat, birthday celebration, etc."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 transition"
            >
              {isEdit ? 'Update Booking' : 'Create Booking'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
