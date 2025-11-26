import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { io } from '../server';
import { AuthRequest } from '../middleware/auth';

// Get all active orders
export const getActiveOrders = async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      where: {
        status: { in: ['OPEN', 'IN_PROGRESS', 'READY'] },
      },
      include: {
        table: true,
        orderItems: {
          include: { menuItem: { include: { category: true } } },
        },
        tickets: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(orders);
  } catch (error) {
    console.error('Get active orders error:', error);
    res.status(500).json({ error: 'Failed to get orders' });
  }
};

// Get order by ID
export const getOrderById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        table: true,
        orderItems: {
          include: { menuItem: { include: { category: true } } },
        },
        tickets: true,
      },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to get order' });
  }
};

// Create order
export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { tableId, walkInName } = req.body;

    const order = await prisma.order.create({
      data: {
        tableId,
        walkInName,
        createdBy: req.user?.id || 'system',
        status: 'OPEN',
      },
      include: {
        table: true,
        orderItems: {
          include: { menuItem: { include: { category: true } } },
        },
      },
    });

    io.emit('order-created', order);

    res.status(201).json(order);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

// Add items to order
export const addOrderItems = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const { items } = req.body; // [{ menuItemId, quantity, specialRequests }]

    // Create order items
    const orderItems = await Promise.all(
      items.map(async (item: any) => {
        const menuItem = await prisma.menuItem.findUnique({
          where: { id: item.menuItemId },
        });

        if (!menuItem) throw new Error('Menu item not found');

        return prisma.orderItem.create({
          data: {
            orderId,
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            price: menuItem.price,
            specialRequests: item.specialRequests,
          },
          include: { menuItem: { include: { category: true } } },
        });
      })
    );

    // Update order totals
    const allItems = await prisma.orderItem.findMany({
      where: { orderId },
      include: { menuItem: true },
    });

    const subtotal = allItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;

    const order = await prisma.order.update({
      where: { id: orderId },
      data: { subtotal, tax, total, status: 'IN_PROGRESS' },
      include: {
        table: true,
        orderItems: {
          include: { menuItem: { include: { category: true } } },
        },
      },
    });

    io.emit('order-updated', order);

    res.json(order);
  } catch (error) {
    console.error('Add order items error:', error);
    res.status(500).json({ error: 'Failed to add items' });
  }
};

// Create and print ticket
export const createTicket = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const { type, itemIds } = req.body; // type: 'BAR' | 'KITCHEN' | 'BILL'

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        table: true,
        orderItems: {
          where: itemIds ? { id: { in: itemIds } } : undefined,
          include: { menuItem: { include: { category: true } } },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const ticket = await prisma.ticket.create({
      data: {
        orderId,
        type,
        items: order.orderItems,
        status: 'PENDING',
      },
    });

    // Simulate printing
    console.log(`\n========== ${type} TICKET ==========`);
    console.log(`Table: ${order.table?.name || order.walkInName || 'Walk-in'}`);
    console.log(`Time: ${new Date().toLocaleTimeString()}`);
    console.log(`-----------------------------------`);
    order.orderItems.forEach((item) => {
      console.log(`${item.quantity}x ${item.menuItem.name}`);
      if (item.specialRequests) {
        console.log(`   * ${item.specialRequests}`);
      }
    });
    console.log(`====================================\n`);

    // Mark as printed
    await prisma.ticket.update({
      where: { id: ticket.id },
      data: { status: 'PRINTED', printedAt: new Date() },
    });

    io.emit('ticket-printed', { orderId, type, ticket });

    res.json(ticket);
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({ error: 'Failed to create ticket' });
  }
};

// Update order item status
export const updateOrderItemStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const orderItem = await prisma.orderItem.update({
      where: { id },
      data: { status },
      include: {
        order: {
          include: {
            table: true,
            orderItems: {
              include: { menuItem: { include: { category: true } } },
            },
          },
        },
      },
    });

    io.emit('order-updated', orderItem.order);

    res.json(orderItem);
  } catch (error) {
    console.error('Update order item status error:', error);
    res.status(500).json({ error: 'Failed to update item status' });
  }
};

// Complete order and generate bill
export const completeOrder = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { paymentMethod } = req.body;

    const order = await prisma.order.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        paymentStatus: 'PAID',
        paymentMethod,
      },
      include: {
        table: true,
        orderItems: {
          include: { menuItem: { include: { category: true } } },
        },
      },
    });

    // Add order to active shift
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let shift = await prisma.shift.findFirst({
      where: {
        date: { gte: today },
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
    const existingShiftOrder = await prisma.shiftOrder.findUnique({
      where: { orderId: id },
    });

    if (!existingShiftOrder) {
      const covers = order.table ? 1 : 1; // Default, should be from booking
      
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
    }

    // Create bill ticket
    const billTicket = await prisma.ticket.create({
      data: {
        orderId: id,
        type: 'BILL',
        items: order.orderItems,
        status: 'PRINTED',
        printedAt: new Date(),
      },
    });

    // Print bill
    console.log(`\n========== BILL ==========`);
    console.log(`Table: ${order.table?.name || order.walkInName || 'Walk-in'}`);
    console.log(`Date: ${new Date().toLocaleString()}`);
    console.log(`--------------------------`);
    order.orderItems.forEach((item) => {
      const lineTotal = item.price * item.quantity;
      console.log(`${item.quantity}x ${item.menuItem.name} - $${lineTotal.toFixed(2)}`);
    });
    console.log(`--------------------------`);
    console.log(`Subtotal: $${order.subtotal.toFixed(2)}`);
    console.log(`Tax (10%): $${order.tax.toFixed(2)}`);
    console.log(`Total: $${order.total.toFixed(2)}`);
    console.log(`==========================\n`);

    io.emit('order-completed', order);

    res.json({ order, billTicket });
  } catch (error) {
    console.error('Complete order error:', error);
    res.status(500).json({ error: 'Failed to complete order' });
  }
};

// Get order by table
export const getOrderByTable = async (req: Request, res: Response) => {
  try {
    const { tableId } = req.params;

    const order = await prisma.order.findFirst({
      where: {
        tableId,
        status: { in: ['OPEN', 'IN_PROGRESS', 'READY'] },
      },
      include: {
        table: true,
        orderItems: {
          include: { menuItem: { include: { category: true } } },
        },
        tickets: true,
      },
    });

    res.json(order);
  } catch (error) {
    console.error('Get order by table error:', error);
    res.status(500).json({ error: 'Failed to get order' });
  }
};
