import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getDefaultSettings = async (req: Request, res: Response) => {
  try {
    let settings = await prisma.defaultServiceSettings.findFirst();

    if (!settings) {
      // Create default settings if none exist
      settings = await prisma.defaultServiceSettings.create({
        data: {
          maxCoversLunch: 50,
          maxCoversDinner: 80,
          lunchStartTime: '12:00',
          lunchEndTime: '15:00',
          dinnerStartTime: '18:00',
          dinnerEndTime: '22:00',
          isLunchAvailable: true,
          isDinnerAvailable: true,
        },
      });
    }

    res.json(settings);
  } catch (error) {
    console.error('Get default settings error:', error);
    res.status(500).json({ error: 'Failed to get default settings' });
  }
};

export const updateDefaultSettings = async (req: Request, res: Response) => {
  try {
    const updateData = req.body;

    let settings = await prisma.defaultServiceSettings.findFirst();

    if (!settings) {
      settings = await prisma.defaultServiceSettings.create({
        data: updateData,
      });
    } else {
      settings = await prisma.defaultServiceSettings.update({
        where: { id: settings.id },
        data: updateData,
      });
    }

    res.json(settings);
  } catch (error) {
    console.error('Update default settings error:', error);
    res.status(500).json({ error: 'Failed to update default settings' });
  }
};

export const getServiceSettings = async (req: Request, res: Response) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: 'Date is required' });
    }

    const settingsDate = new Date(date as string);
    
    let settings = await prisma.serviceSettings.findUnique({
      where: { date: settingsDate },
    });

    if (!settings) {
      // Return default settings if no specific date settings exist
      const defaultSettings = await prisma.defaultServiceSettings.findFirst();
      
      if (!defaultSettings) {
        return res.status(404).json({ error: 'No settings found' });
      }

      return res.json({
        date: settingsDate,
        ...defaultSettings,
        isCustom: false,
      });
    }

    res.json({ ...settings, isCustom: true });
  } catch (error) {
    console.error('Get service settings error:', error);
    res.status(500).json({ error: 'Failed to get service settings' });
  }
};

export const updateServiceSettings = async (req: Request, res: Response) => {
  try {
    const { date, ...updateData } = req.body;

    if (!date) {
      return res.status(400).json({ error: 'Date is required' });
    }

    const settingsDate = new Date(date);

    const settings = await prisma.serviceSettings.upsert({
      where: { date: settingsDate },
      update: updateData,
      create: {
        date: settingsDate,
        ...updateData,
      },
    });

    res.json(settings);
  } catch (error) {
    console.error('Update service settings error:', error);
    res.status(500).json({ error: 'Failed to update service settings' });
  }
};

export const getAvailability = async (req: Request, res: Response) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: 'Date is required' });
    }

    const bookingDate = new Date(date as string);
    const startOfDay = new Date(bookingDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(bookingDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Get all bookings for the date
    const bookings = await prisma.booking.findMany({
      where: {
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: { not: 'CANCELLED' },
      },
    });

    // Get settings
    const settings = await prisma.serviceSettings.findUnique({
      where: { date: bookingDate },
    });

    const defaultSettings = await prisma.defaultServiceSettings.findFirst();

    const maxCoversLunch = settings?.maxCoversLunch || defaultSettings?.maxCoversLunch || 50;
    const maxCoversDinner = settings?.maxCoversDinner || defaultSettings?.maxCoversDinner || 80;

    // Calculate covers by service
    const lunchBookings = bookings.filter(b => b.time < '17:00');
    const dinnerBookings = bookings.filter(b => b.time >= '17:00');

    const lunchCovers = lunchBookings.reduce((sum, b) => sum + b.partySize, 0);
    const dinnerCovers = dinnerBookings.reduce((sum, b) => sum + b.partySize, 0);

    res.json({
      date: bookingDate,
      lunch: {
        maxCovers: maxCoversLunch,
        bookedCovers: lunchCovers,
        availableCovers: maxCoversLunch - lunchCovers,
        bookingsCount: lunchBookings.length,
      },
      dinner: {
        maxCovers: maxCoversDinner,
        bookedCovers: dinnerCovers,
        availableCovers: maxCoversDinner - dinnerCovers,
        bookingsCount: dinnerBookings.length,
      },
    });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({ error: 'Failed to get availability' });
  }
};
