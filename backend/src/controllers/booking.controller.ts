import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { io } from '../server';

export const getBookings = async (req: Request, res: Response) => {
  try {
    const { date, status, all } = req.query;

    const where: any = {};

    // If 'all' parameter is set, return all bookings
    if (all === 'true') {
      if (status) {
        where.status = status;
      }
      
      const bookings = await prisma.booking.findMany({
        where,
        include: {
          customer: true,
          table: true,
          preOrders: true,
          allergies: true,
        },
        orderBy: [{ date: 'desc' }, { time: 'desc' }],
        take: 500, // Limit to last 500 bookings
      });

      return res.json(bookings);
    }

    if (date) {
      const startOfDay = new Date(date as string);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date as string);
      endOfDay.setHours(23, 59, 59, 999);

      where.date = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    if (status) {
      where.status = status;
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        customer: true,
        table: true,
        preOrders: true,
        allergies: true,
      },
      orderBy: [{ date: 'asc' }, { time: 'asc' }],
    });

    res.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Failed to get bookings' });
  }
};

export const getBookingById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        customer: true,
        table: true,
        preOrders: true,
        allergies: true,
      },
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ error: 'Failed to get booking' });
  }
};

export const createBooking = async (req: Request, res: Response) => {
  try {
    const {
      customer,
      date,
      time,
      partySize,
      depositAmount,
      depositPaid,
      specialRequests,
      preOrders,
      allergies,
    } = req.body;

    // Check capacity
    const bookingDate = new Date(date);
    const existingBookings = await prisma.booking.findMany({
      where: {
        date: {
          gte: new Date(bookingDate.setHours(0, 0, 0, 0)),
          lt: new Date(bookingDate.setHours(23, 59, 59, 999)),
        },
        status: { not: 'CANCELLED' },
      },
    });

    const totalCovers = existingBookings.reduce(
      (sum, b) => sum + b.partySize,
      0
    );

    // Get service settings for this date
    const settings = await prisma.serviceSettings.findUnique({
      where: { date: bookingDate },
    });

    const defaultSettings = await prisma.defaultServiceSettings.findFirst();

    const maxCovers =
      time < '17:00'
        ? settings?.maxCoversLunch || defaultSettings?.maxCoversLunch || 50
        : settings?.maxCoversDinner || defaultSettings?.maxCoversDinner || 80;

    if (totalCovers + partySize > maxCovers) {
      return res.status(400).json({
        error: 'Booking would exceed capacity',
        availableCovers: maxCovers - totalCovers,
      });
    }

    // Create or find customer
    let customerRecord = await prisma.customer.findFirst({
      where: {
        OR: [
          { email: customer.email },
          { phone: customer.phone },
        ],
      },
    });

    if (!customerRecord) {
      customerRecord = await prisma.customer.create({
        data: {
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
        },
      });
    }

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        customerId: customerRecord.id,
        date: new Date(date),
        time,
        partySize,
        depositAmount: depositAmount || 0,
        depositPaid: depositPaid || false,
        specialRequests,
        preOrders: {
          create: preOrders?.map((po: any) => ({
            itemName: po.itemName,
            quantity: po.quantity,
            notes: po.notes,
            price: po.price || 0,
          })) || [],
        },
        allergies: {
          create: allergies?.map((a: any) => ({
            allergen: a.allergen,
            severity: a.severity || 'MODERATE',
            notes: a.notes,
          })) || [],
        },
      },
      include: {
        customer: true,
        table: true,
        preOrders: true,
        allergies: true,
      },
    });

    // Emit real-time update
    const dateStr = new Date(date).toISOString().split('T')[0];
    io.to(`date-${dateStr}`).emit('booking-created', booking);

    res.status(201).json(booking);
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
};

export const updateBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Handle nested updates for preOrders and allergies
    const { preOrders, allergies, ...bookingData } = updateData;

    const booking = await prisma.booking.update({
      where: { id },
      data: {
        ...bookingData,
        ...(preOrders && {
          preOrders: {
            deleteMany: {},
            create: preOrders.map((po: any) => ({
              itemName: po.itemName,
              quantity: po.quantity,
              notes: po.notes,
              price: po.price || 0,
            })),
          },
        }),
        ...(allergies && {
          allergies: {
            deleteMany: {},
            create: allergies.map((a: any) => ({
              allergen: a.allergen,
              severity: a.severity || 'MODERATE',
              notes: a.notes,
            })),
          },
        }),
      },
      include: {
        customer: true,
        table: true,
        preOrders: true,
        allergies: true,
      },
    });

    // Emit real-time update
    const dateStr = new Date(booking.date).toISOString().split('T')[0];
    io.to(`date-${dateStr}`).emit('booking-updated', booking);

    res.json(booking);
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ error: 'Failed to update booking' });
  }
};

export const assignTable = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { tableId } = req.body;

    const booking = await prisma.booking.update({
      where: { id },
      data: {
        tableId,
        status: 'CONFIRMED',
      },
      include: {
        customer: true,
        table: true,
        preOrders: true,
        allergies: true,
      },
    });

    // Emit real-time update
    const dateStr = new Date(booking.date).toISOString().split('T')[0];
    io.to(`date-${dateStr}`).emit('booking-updated', booking);

    res.json(booking);
  } catch (error) {
    console.error('Assign table error:', error);
    res.status(500).json({ error: 'Failed to assign table' });
  }
};

export const deleteBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    await prisma.booking.delete({ where: { id } });

    // Emit real-time update
    const dateStr = new Date(booking.date).toISOString().split('T')[0];
    io.to(`date-${dateStr}`).emit('booking-deleted', { id });

    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error('Delete booking error:', error);
    res.status(500).json({ error: 'Failed to delete booking' });
  }
};
