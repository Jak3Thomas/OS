import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getTables = async (req: Request, res: Response) => {
  try {
    const { floorPlanId } = req.query;

    const where: any = {};
    if (floorPlanId) {
      where.floorPlanId = floorPlanId as string;
    }

    const tables = await prisma.table.findMany({
      where,
      include: {
        floorPlan: true,
      },
    });

    res.json(tables);
  } catch (error) {
    console.error('Get tables error:', error);
    res.status(500).json({ error: 'Failed to get tables' });
  }
};

export const getTableById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const table = await prisma.table.findUnique({
      where: { id },
      include: {
        floorPlan: true,
        bookings: {
          include: {
            customer: true,
            preOrders: true,
            allergies: true,
          },
        },
      },
    });

    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }

    res.json(table);
  } catch (error) {
    console.error('Get table error:', error);
    res.status(500).json({ error: 'Failed to get table' });
  }
};

export const createTable = async (req: Request, res: Response) => {
  try {
    const {
      floorPlanId,
      name,
      seats,
      shape,
      x,
      y,
      width,
      height,
      rotation,
    } = req.body;

    const table = await prisma.table.create({
      data: {
        floorPlanId,
        name,
        seats,
        shape: shape || 'RECTANGLE',
        x,
        y,
        width,
        height,
        rotation: rotation || 0,
      },
      include: {
        floorPlan: true,
      },
    });

    res.status(201).json(table);
  } catch (error) {
    console.error('Create table error:', error);
    res.status(500).json({ error: 'Failed to create table' });
  }
};

export const updateTable = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const table = await prisma.table.update({
      where: { id },
      data: updateData,
      include: {
        floorPlan: true,
      },
    });

    res.json(table);
  } catch (error) {
    console.error('Update table error:', error);
    res.status(500).json({ error: 'Failed to update table' });
  }
};

export const updateTablesBatch = async (req: Request, res: Response) => {
  try {
    const { tables } = req.body;

    // Update multiple tables in a transaction
    const updates = await prisma.$transaction(
      tables.map((table: any) =>
        prisma.table.update({
          where: { id: table.id },
          data: {
            x: table.x,
            y: table.y,
            rotation: table.rotation,
            width: table.width,
            height: table.height,
          },
        })
      )
    );

    res.json(updates);
  } catch (error) {
    console.error('Batch update tables error:', error);
    res.status(500).json({ error: 'Failed to update tables' });
  }
};

export const deleteTable = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if table has any active bookings
    const activeBookings = await prisma.booking.findFirst({
      where: {
        tableId: id,
        status: { in: ['PENDING', 'CONFIRMED', 'SEATED'] },
      },
    });

    if (activeBookings) {
      return res.status(400).json({
        error: 'Cannot delete table with active bookings',
      });
    }

    await prisma.table.delete({ where: { id } });

    res.json({ message: 'Table deleted successfully' });
  } catch (error) {
    console.error('Delete table error:', error);
    res.status(500).json({ error: 'Failed to delete table' });
  }
};
