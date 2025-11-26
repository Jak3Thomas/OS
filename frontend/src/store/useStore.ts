import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3000';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface Booking {
  id: string;
  customer: any;
  table: any;
  date: string;
  time: string;
  partySize: number;
  status: string;
  depositAmount: number;
  depositPaid: boolean;
  specialRequests?: string;
  preOrders: any[];
  allergies: any[];
}

interface Table {
  id: string;
  floorPlanId: string;
  name: string;
  seats: number;
  shape: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

interface FloorPlan {
  id: string;
  name: string;
  isActive: boolean;
  width: number;
  height: number;
  tables: Table[];
}

interface AppState {
  // Auth
  user: User | null;
  token: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;

  // Bookings
  bookings: Booking[];
  selectedDate: string;
  setBookings: (bookings: Booking[]) => void;
  setSelectedDate: (date: string) => void;
  addBooking: (booking: Booking) => void;
  updateBooking: (id: string, booking: Partial<Booking>) => void;
  removeBooking: (id: string) => void;

  // Floor Plan
  floorPlan: FloorPlan | null;
  tables: Table[];
  setFloorPlan: (floorPlan: FloorPlan | null) => void;
  setTables: (tables: Table[]) => void;
  updateTable: (id: string, table: Partial<Table>) => void;

  // Socket
  socket: Socket | null;
  initSocket: () => void;
  disconnectSocket: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Auth
  user: null,
  token: localStorage.getItem('token'),
  setUser: (user) => set({ user }),
  setToken: (token) => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
    set({ token });
  },
  logout: () => {
    localStorage.removeItem('token');
    get().disconnectSocket();
    set({ user: null, token: null });
  },

  // Bookings
  bookings: [],
  selectedDate: new Date().toISOString().split('T')[0],
  setBookings: (bookings) => set({ bookings }),
  setSelectedDate: (date) => set({ selectedDate: date }),
  addBooking: (booking) =>
    set((state) => ({ bookings: [...state.bookings, booking] })),
  updateBooking: (id, updatedBooking) =>
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === id ? { ...b, ...updatedBooking } : b
      ),
    })),
  removeBooking: (id) =>
    set((state) => ({
      bookings: state.bookings.filter((b) => b.id !== id),
    })),

  // Floor Plan
  floorPlan: null,
  tables: [],
  setFloorPlan: (floorPlan) => set({ floorPlan }),
  setTables: (tables) => set({ tables }),
  updateTable: (id, updatedTable) =>
    set((state) => ({
      tables: state.tables.map((t) =>
        t.id === id ? { ...t, ...updatedTable } : t
      ),
    })),

  // Socket
  socket: null,
  initSocket: () => {
    const socket = io(SOCKET_URL);

    socket.on('connect', () => {
      console.log('Socket connected');
      const date = get().selectedDate;
      socket.emit('join-date', date);
    });

    socket.on('booking-created', (booking: Booking) => {
      get().addBooking(booking);
    });

    socket.on('booking-updated', (booking: Booking) => {
      get().updateBooking(booking.id, booking);
    });

    socket.on('booking-deleted', ({ id }: { id: string }) => {
      get().removeBooking(id);
    });

    set({ socket });
  },
  disconnectSocket: () => {
    const socket = get().socket;
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },
}));
