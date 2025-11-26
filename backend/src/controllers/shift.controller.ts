import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get active shift or create one
export const getActiveShift = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let shift = await prisma.shift.findFirst({
      where: {
        date: {
          gte: today,
        },
        status: 'ACTIVE',
      },
      include: {
        shiftOrders: true,
      },
    });

    if (!shift) {
      shift = await prisma.shift.create({
        data: {
          date: new Date(),
          totalRevenue: 0,
          totalCovers: 0,
          totalOrders: 0,
          status: 'ACTIVE',
        },
        include: {
          shiftOrders: true,
        },
      });
    }

    res.json(shift);
  } catch (error) {
    console.error('Get active shift error:', error);
    res.status(500).json({ error: 'Failed to get active shift' });
  }
};

// Add order to shift
export const addOrderToShift = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;

    // Get the order details
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        table: true,
        orderItems: {
          include: {
            menuItem: true,
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Get or create active shift
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let shift = await prisma.shift.findFirst({
      where: {
        date: {
          gte: today,
        },
        status: 'ACTIVE',
      },
    });

    if (!shift) {
      shift = await prisma.shift.create({
        data: {
          date: new Date(),
          totalRevenue: 0,
          totalCovers: 0,
          totalOrders: 0,
          status: 'ACTIVE',
        },
      });
    }

    // Check if order already in shift
    const existing = await prisma.shiftOrder.findUnique({
      where: { orderId },
    });

    if (existing) {
      return res.json({ message: 'Order already in shift' });
    }

    // Add order to shift
    const covers = order.table ? 1 : 1; // Default to 1, should be from booking
    
    await prisma.shiftOrder.create({
      data: {
        shiftId: shift.id,
        orderId: order.id,
        tableName: order.table?.name || order.walkInName || 'Walk-in',
        covers,
        subtotal: order.subtotal,
        tax: order.tax,
        total: order.total,
        items: order.orderItems.map(item => ({
          name: item.menuItem.name,
          quantity: item.quantity,
          price: item.price,
        })),
      },
    });

    // Update shift totals
    await prisma.shift.update({
      where: { id: shift.id },
      data: {
        totalRevenue: { increment: order.total },
        totalCovers: { increment: covers },
        totalOrders: { increment: 1 },
      },
    });

    res.json({ message: 'Order added to shift' });
  } catch (error) {
    console.error('Add order to shift error:', error);
    res.status(500).json({ error: 'Failed to add order to shift' });
  }
};

// End shift
export const endShift = async (req: Request, res: Response) => {
  try {
    const { userId } = req.body;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const shift = await prisma.shift.findFirst({
      where: {
        date: {
          gte: today,
        },
        status: 'ACTIVE',
      },
    });

    if (!shift) {
      return res.status(404).json({ error: 'No active shift found' });
    }

    await prisma.shift.update({
      where: { id: shift.id },
      data: {
        status: 'ENDED',
        endTime: new Date(),
        endedBy: userId,
      },
    });

    res.json({ message: 'Shift ended successfully' });
  } catch (error) {
    console.error('End shift error:', error);
    res.status(500).json({ error: 'Failed to end shift' });
  }
};

// Get all shifts (history)
export const getAllShifts = async (req: Request, res: Response) => {
  try {
    const shifts = await prisma.shift.findMany({
      where: {
        status: 'ENDED',
      },
      include: {
        shiftOrders: true,
      },
      orderBy: {
        date: 'desc',
      },
      take: 50, // Last 50 shifts
    });

    res.json(shifts);
  } catch (error) {
    console.error('Get all shifts error:', error);
    res.status(500).json({ error: 'Failed to get shifts' });
  }
};

// Get shift by ID
export const getShiftById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const shift = await prisma.shift.findUnique({
      where: { id },
      include: {
        shiftOrders: true,
      },
    });

    if (!shift) {
      return res.status(404).json({ error: 'Shift not found' });
    }

    res.json(shift);
  } catch (error) {
    console.error('Get shift error:', error);
    res.status(500).json({ error: 'Failed to get shift' });
  }
};
