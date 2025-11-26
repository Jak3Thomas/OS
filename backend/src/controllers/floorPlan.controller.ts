import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getFloorPlans = async (req: Request, res: Response) => {
  try {
    const floorPlans = await prisma.floorPlan.findMany({
      include: {
        tables: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(floorPlans);
  } catch (error) {
    console.error('Get floor plans error:', error);
    res.status(500).json({ error: 'Failed to get floor plans' });
  }
};

export const getActiveFloorPlan = async (req: Request, res: Response) => {
  try {
    const floorPlan = await prisma.floorPlan.findFirst({
      where: { isActive: true },
      include: {
        tables: true,
      },
    });

    if (!floorPlan) {
      return res.status(404).json({ error: 'No active floor plan found' });
    }

    res.json(floorPlan);
  } catch (error) {
    console.error('Get active floor plan error:', error);
    res.status(500).json({ error: 'Failed to get active floor plan' });
  }
};

export const getFloorPlanById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const floorPlan = await prisma.floorPlan.findUnique({
      where: { id },
      include: {
        tables: true,
      },
    });

    if (!floorPlan) {
      return res.status(404).json({ error: 'Floor plan not found' });
    }

    res.json(floorPlan);
  } catch (error) {
    console.error('Get floor plan error:', error);
    res.status(500).json({ error: 'Failed to get floor plan' });
  }
};

export const createFloorPlan = async (req: Request, res: Response) => {
  try {
    const { name, width, height, isActive } = req.body;

    // If this is set as active, deactivate all others
    if (isActive) {
      await prisma.floorPlan.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      });
    }

    const floorPlan = await prisma.floorPlan.create({
      data: {
        name,
        width: width || 1200,
        height: height || 800,
        isActive: isActive || false,
      },
      include: {
        tables: true,
      },
    });

    res.status(201).json(floorPlan);
  } catch (error) {
    console.error('Create floor plan error:', error);
    res.status(500).json({ error: 'Failed to create floor plan' });
  }
};

export const updateFloorPlan = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, width, height, isActive } = req.body;

    // If this is set as active, deactivate all others
    if (isActive) {
      await prisma.floorPlan.updateMany({
        where: { isActive: true, id: { not: id } },
        data: { isActive: false },
      });
    }

    const floorPlan = await prisma.floorPlan.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(width && { width }),
        ...(height && { height }),
        ...(isActive !== undefined && { isActive }),
      },
      include: {
        tables: true,
      },
    });

    res.json(floorPlan);
  } catch (error) {
    console.error('Update floor plan error:', error);
    res.status(500).json({ error: 'Failed to update floor plan' });
  }
};

export const deleteFloorPlan = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const floorPlan = await prisma.floorPlan.findUnique({
      where: { id },
    });

    if (!floorPlan) {
      return res.status(404).json({ error: 'Floor plan not found' });
    }

    // Don't allow deleting active floor plan
    if (floorPlan.isActive) {
      return res.status(400).json({
        error: 'Cannot delete active floor plan. Deactivate it first.',
      });
    }

    await prisma.floorPlan.delete({ where: { id } });

    res.json({ message: 'Floor plan deleted successfully' });
  } catch (error) {
    console.error('Delete floor plan error:', error);
    res.status(500).json({ error: 'Failed to delete floor plan' });
  }
};

// Get all presets
export const getPresets = async (req: Request, res: Response) => {
  try {
    const presets = await prisma.floorPlanPreset.findMany({
      orderBy: { createdAt: 'desc' },
    });

    res.json(presets);
  } catch (error) {
    console.error('Get presets error:', error);
    res.status(500).json({ error: 'Failed to get presets' });
  }
};

// Save preset
export const savePreset = async (req: Request, res: Response) => {
  try {
    const { name, data } = req.body;

    const preset = await prisma.floorPlanPreset.create({
      data: { name, data },
    });

    res.status(201).json(preset);
  } catch (error) {
    console.error('Save preset error:', error);
    res.status(500).json({ error: 'Failed to save preset' });
  }
};

// Delete preset
export const deletePreset = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.floorPlanPreset.delete({ where: { id } });

    res.json({ message: 'Preset deleted successfully' });
  } catch (error) {
    console.error('Delete preset error:', error);
    res.status(500).json({ error: 'Failed to delete preset' });
  }
};
