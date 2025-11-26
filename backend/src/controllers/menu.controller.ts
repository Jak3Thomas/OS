import { Request, Response } from 'express';
import prisma from '../lib/prisma';

// Get all categories with items
export const getMenu = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.menuCategory.findMany({
      include: {
        items: {
          where: { available: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    res.json(categories);
  } catch (error) {
    console.error('Get menu error:', error);
    res.status(500).json({ error: 'Failed to get menu' });
  }
};

// Get menu by type (DRINKS, STARTERS, etc)
export const getMenuByType = async (req: Request, res: Response) => {
  try {
    const { type } = req.params;

    const categories = await prisma.menuCategory.findMany({
      where: { type: type as any },
      include: {
        items: {
          where: { available: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    res.json(categories);
  } catch (error) {
    console.error('Get menu by type error:', error);
    res.status(500).json({ error: 'Failed to get menu' });
  }
};

// Create category
export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, type, sortOrder } = req.body;

    const category = await prisma.menuCategory.create({
      data: { name, type, sortOrder: sortOrder || 0 },
      include: { items: true },
    });

    res.status(201).json(category);
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
};

// Update category
export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const category = await prisma.menuCategory.update({
      where: { id },
      data: updateData,
      include: { items: true },
    });

    res.json(category);
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
};

// Delete category
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.menuCategory.delete({ where: { id } });

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
};

// Create menu item
export const createMenuItem = async (req: Request, res: Response) => {
  try {
    const { categoryId, name, description, price, available, sortOrder } = req.body;

    const item = await prisma.menuItem.create({
      data: {
        categoryId,
        name,
        description,
        price: parseFloat(price),
        available: available !== undefined ? available : true,
        sortOrder: sortOrder || 0,
      },
      include: { category: true },
    });

    res.status(201).json(item);
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(500).json({ error: 'Failed to create menu item' });
  }
};

// Update menu item
export const updateMenuItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (updateData.price) {
      updateData.price = parseFloat(updateData.price);
    }

    const item = await prisma.menuItem.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    res.json(item);
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ error: 'Failed to update menu item' });
  }
};

// Delete menu item
export const deleteMenuItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.menuItem.delete({ where: { id } });

    res.json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ error: 'Failed to delete menu item' });
  }
};
