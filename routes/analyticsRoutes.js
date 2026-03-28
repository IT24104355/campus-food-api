const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// 1. Total amount spent per student
router.get('/student-spending', async (req, res) => {
  try {
    const spending = await Order.aggregate([
      {
        $group: {
          _id: '$student',
          totalSpent: { $sum: '$totalPrice' },
          orderCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: '_id',
          as: 'studentInfo'
        }
      },
      { $unwind: '$studentInfo' },
      {
        $project: {
          _id: 1,
          totalSpent: 1,
          orderCount: 1,
          studentName: '$studentInfo.name',
          studentEmail: '$studentInfo.email'
        }
      },
      { $sort: { totalSpent: -1 } }
    ]);

    res.status(200).json({ success: true, data: spending });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 2. Top-selling menu items with quantity grouping
router.get('/top-items', async (req, res) => {
  try {
    const topItems = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.menuItem',
          totalQuantitySold: { $sum: '$items.quantity' }
        }
      },
      { $sort: { totalQuantitySold: -1 } },
      {
        $lookup: {
          from: 'menuitems',
          localField: '_id',
          foreignField: '_id',
          as: 'itemInfo'
        }
      },
      { $unwind: '$itemInfo' },
      {
        $project: {
          _id: 1,
          totalQuantitySold: 1,
          itemName: '$itemInfo.name',
          itemCategory: '$itemInfo.category',
          itemPrice: '$itemInfo.price'
        }
      }
    ]);

    res.status(200).json({ success: true, data: topItems });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 3. Daily order counts
router.get('/daily-orders', async (req, res) => {
  try {
    const dailyOrders = await Order.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$totalPrice' }
        }
      },
      { $sort: { _id: -1 } }
    ]);

    res.status(200).json({ success: true, data: dailyOrders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 4. Order summary with status breakdown
router.get('/order-summary', async (req, res) => {
  try {
    const statusSummary = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalRevenue: { $sum: '$totalPrice' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({ success: true, data: statusSummary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
