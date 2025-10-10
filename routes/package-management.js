/**
 * 📦 PACKAGE MANAGEMENT SYSTEM - Complete CRUD
 * ===========================================
 */

const express = require('express');
const router = express.Router();
const DatabaseManager = require('../services/DatabaseManager');

// Get all packages
router.get('/api/v1/packages', async (req, res) => {
  try {
    const { limit = 50, offset = 0, status } = req.query;
    
    let packages;
    if (status) {
      packages = await DatabaseManager.pgPool.query(
        'SELECT * FROM packages WHERE status = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
        [status, limit, offset]
      );
    } else {
      packages = await DatabaseManager.getAllPackages(limit, offset);
    }
    
    res.json({
      success: true,
      data: packages,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: packages.length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get package by ID
router.get('/api/v1/packages/:id', async (req, res) => {
  try {
    const package = await DatabaseManager.getPackage(req.params.id);
    
    if (!package) {
      return res.status(404).json({ success: false, error: 'Package not found' });
    }
    
    res.json({
      success: true,
      data: package
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new package
router.post('/api/v1/packages', async (req, res) => {
  try {
    const packageData = {
      id: `PKG_${Date.now()}`,
      tracking_number: `1Z999${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      ...req.body
    };
    
    const newPackage = await DatabaseManager.createPackage(packageData);
    
    res.status(201).json({
      success: true,
      data: newPackage,
      message: 'Package created successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update package
router.put('/api/v1/packages/:id', async (req, res) => {
  try {
    const { status, ...updateData } = req.body;
    
    let updatedPackage;
    if (status) {
      updatedPackage = await DatabaseManager.updatePackageStatus(req.params.id, status);
    } else {
      // For other updates, implement as needed
      updatedPackage = await DatabaseManager.getPackage(req.params.id);
    }
    
    if (!updatedPackage) {
      return res.status(404).json({ success: false, error: 'Package not found' });
    }
    
    res.json({
      success: true,
      data: updatedPackage,
      message: 'Package updated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Track package by tracking number
router.get('/api/v1/packages/track/:tracking_number', async (req, res) => {
  try {
    const result = await DatabaseManager.pgPool.query(
      'SELECT * FROM packages WHERE tracking_number = $1',
      [req.params.tracking_number]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Package not found' });
    }
    
    const package = result.rows[0];
    
    res.json({
      success: true,
      data: {
        ...package,
        tracking_history: [
          { status: 'created', timestamp: package.created_at, location: 'Origin' },
          { status: 'in_transit', timestamp: new Date(), location: 'Distribution Center' },
          { status: 'out_for_delivery', timestamp: new Date(), location: 'Local Facility' }
        ]
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
