/**
 * Reports Controller
 * Handles analytics, predictions, and reporting
 */

const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Get daily dashboard data
 * GET /api/reports/daily-dashboard?date=YYYY-MM-DD (optional)
 */
const getDailyDashboard = async (req, res, next) => {
  try {
    // Use UTC dates to match data storage format
    // Allow date parameter for historical data viewing
    const dateParam = req.query.date;
    let todayStr;
    
    if (dateParam) {
      // Validate date format
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
        return errorResponse(res, 'Invalid date format. Use YYYY-MM-DD', 400);
      }
      todayStr = dateParam;
    } else {
      const now = new Date();
      todayStr = now.toISOString().split('T')[0];
    }
    
    const today = new Date(todayStr + 'T00:00:00.000Z');
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Today's preparation data (using date range to catch any timezone issues)
    const todayPreparations = await prisma.dailyPreparation.findMany({
      where: { 
        date: {
          gte: today,
          lt: tomorrow
        }
      },
      include: {
        meal: true,
        consumptions: true,
        wastes: true,
      },
    });

    // Calculate today's stats
    const todayStats = {
      totalPrepared: todayPreparations.reduce((sum, p) => sum + p.quantityPrepared, 0),
      totalConsumed: todayPreparations.reduce((sum, p) => {
        const consumption = p.consumptions[0];
        return sum + (consumption ? consumption.quantityConsumed : 0);
      }, 0),
      totalWaste: todayPreparations.reduce((sum, p) => {
        const waste = p.wastes[0];
        return sum + (waste ? waste.leftoverQuantity : 0);
      }, 0),
      avgWastePercent: 0,
      studentsServed: todayPreparations.reduce((sum, p) => {
        const consumption = p.consumptions[0];
        return sum + (consumption ? consumption.studentsServed : 0);
      }, 0),
    };

    if (todayStats.totalPrepared > 0) {
      todayStats.avgWastePercent = (todayStats.totalWaste / todayStats.totalPrepared) * 100;
    }

    // Last 7 days waste trend
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const weeklyWaste = await prisma.wasteLog.findMany({
      where: {
        date: {
          gte: sevenDaysAgo,
          lt: tomorrow,
        },
      },
      include: {
        preparation: true,
      },
      orderBy: { date: 'asc' },
    });

    // Group by date for chart
    const wasteByDate = {};
    weeklyWaste.forEach(w => {
      const dateKey = w.date.toISOString().split('T')[0];
      if (!wasteByDate[dateKey]) {
        wasteByDate[dateKey] = { date: dateKey, waste: 0, wastePercent: 0, count: 0 };
      }
      wasteByDate[dateKey].waste += w.leftoverQuantity;
      wasteByDate[dateKey].wastePercent += w.wastePercent;
      wasteByDate[dateKey].count += 1;
    });

    const wasteTrend = Object.values(wasteByDate).map(d => ({
      date: d.date,
      waste: parseFloat(d.waste.toFixed(2)),
      wastePercent: parseFloat((d.wastePercent / d.count).toFixed(2)),
    }));

    // Low stock alerts
    const allInventory = await prisma.inventory.findMany();
    const lowStockAlerts = allInventory.filter(item => item.stockQuantity <= item.minThreshold);

    // Last 7 days consumption for chart
    const weeklyConsumption = await prisma.dailyConsumption.findMany({
      where: {
        date: {
          gte: sevenDaysAgo,
          lt: tomorrow,
        },
      },
      include: {
        preparation: {
          include: {
            meal: true,
          },
        },
      },
      orderBy: { date: 'asc' },
    });

    const consumptionByDate = {};
    weeklyConsumption.forEach(c => {
      const dateKey = c.date.toISOString().split('T')[0];
      if (!consumptionByDate[dateKey]) {
        consumptionByDate[dateKey] = { date: dateKey, consumed: 0, students: 0 };
      }
      consumptionByDate[dateKey].consumed += c.quantityConsumed;
      consumptionByDate[dateKey].students += c.studentsServed;
    });

    const consumptionTrend = Object.values(consumptionByDate).map(d => ({
      date: d.date,
      consumed: parseFloat(d.consumed.toFixed(2)),
      students: d.students,
    }));

    const dashboard = {
      selectedDate: todayStr,
      todayStats: {
        totalPrepared: parseFloat(todayStats.totalPrepared.toFixed(2)),
        totalConsumed: parseFloat(todayStats.totalConsumed.toFixed(2)),
        totalWaste: parseFloat(todayStats.totalWaste.toFixed(2)),
        avgWastePercent: parseFloat(todayStats.avgWastePercent.toFixed(2)),
        studentsServed: todayStats.studentsServed,
      },
      wasteTrend,
      consumptionTrend,
      lowStockAlerts: lowStockAlerts.map(item => ({
        id: item.id,
        name: item.name,
        stockQuantity: item.stockQuantity,
        unit: item.unit,
        minThreshold: item.minThreshold,
      })),
    };

    // Debug logging
    console.log('=== Dashboard Debug ===');
    console.log('Selected Date:', todayStr, dateParam ? '(user selected)' : '(today)');
    console.log('Query Date (UTC):', today.toISOString());
    console.log('Tomorrow (UTC):', tomorrow.toISOString());
    console.log('Date range:', `${today.toISOString()} to ${tomorrow.toISOString()}`);
    console.log('Preparations found:', todayPreparations.length);
    if (todayPreparations.length > 0) {
      console.log('Sample prep dates:', todayPreparations.slice(0, 3).map(p => p.date.toISOString()));
    }
    console.log('Waste trend points:', wasteTrend.length);
    console.log('Consumption trend points:', consumptionTrend.length);
    console.log('Today Stats:', dashboard.todayStats);

    return successResponse(res, dashboard, 'Dashboard data retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get top wasted items
 * GET /api/reports/top-wasted-items?limit=5
 */
const getTopWastedItems = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 5;

    // Get waste logs with preparation details
    const wastes = await prisma.wasteLog.findMany({
      include: {
        preparation: true,
      },
    });

    // Group by item name and calculate total waste
    const wasteByItem = {};
    wastes.forEach(w => {
      const itemName = w.preparation.itemName;
      if (!wasteByItem[itemName]) {
        wasteByItem[itemName] = { itemName, totalWaste: 0, count: 0, avgWastePercent: 0 };
      }
      wasteByItem[itemName].totalWaste += w.leftoverQuantity;
      wasteByItem[itemName].avgWastePercent += w.wastePercent;
      wasteByItem[itemName].count += 1;
    });

    // Calculate averages and sort
    const topWasted = Object.values(wasteByItem)
      .map(item => ({
        itemName: item.itemName,
        totalWaste: parseFloat(item.totalWaste.toFixed(2)),
        avgWastePercent: parseFloat((item.avgWastePercent / item.count).toFixed(2)),
        occurrences: item.count,
      }))
      .sort((a, b) => b.totalWaste - a.totalWaste)
      .slice(0, limit);

    return successResponse(res, topWasted, 'Top wasted items retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get monthly waste report
 * GET /api/reports/monthly-waste?month=2024-01
 */
const getMonthlyWaste = async (req, res, next) => {
  try {
    const { month } = req.query;

    // Default to current month if not provided
    const now = new Date();
    const targetMonth = month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    const [year, monthNum] = targetMonth.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0, 23, 59, 59);

    // Get all waste logs for the month
    const wastes = await prisma.wasteLog.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        preparation: {
          include: {
            meal: true,
          },
        },
      },
      orderBy: { date: 'asc' },
    });

    // Get all consumption for the month
    const consumptions = await prisma.dailyConsumption.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    // Calculate totals
    const totalWaste = wastes.reduce((sum, w) => sum + w.leftoverQuantity, 0);
    const totalConsumed = consumptions.reduce((sum, c) => sum + c.quantityConsumed, 0);
    const avgWastePercent = wastes.length > 0 
      ? wastes.reduce((sum, w) => sum + w.wastePercent, 0) / wastes.length 
      : 0;

    // Group by meal type
    const wasteByMeal = {};
    wastes.forEach(w => {
      const mealType = w.preparation.meal.mealType;
      if (!wasteByMeal[mealType]) {
        wasteByMeal[mealType] = { mealType, waste: 0, count: 0 };
      }
      wasteByMeal[mealType].waste += w.leftoverQuantity;
      wasteByMeal[mealType].count += 1;
    });

    const report = {
      month: targetMonth,
      summary: {
        totalWaste: parseFloat(totalWaste.toFixed(2)),
        totalConsumed: parseFloat(totalConsumed.toFixed(2)),
        avgWastePercent: parseFloat(avgWastePercent.toFixed(2)),
        totalRecords: wastes.length,
      },
      wasteByMeal: Object.values(wasteByMeal).map(m => ({
        mealType: m.mealType,
        waste: parseFloat(m.waste.toFixed(2)),
        count: m.count,
      })),
    };

    console.log('📊 Monthly Waste Report:', {
      month: targetMonth,
      dateRange: `${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`,
      wastes: wastes.length,
      consumptions: consumptions.length,
      totalWaste,
      totalConsumed
    });

    return successResponse(res, report, 'Monthly waste report retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Predict next day demand
 * GET /api/reports/predict-demand
 * Uses 7-day moving average
 */
const predictDemand = async (req, res, next) => {
  try {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const today = new Date(todayStr + 'T00:00:00.000Z');
    
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Get last 7 days consumption grouped by item
    const consumptions = await prisma.dailyConsumption.findMany({
      where: {
        date: {
          gte: sevenDaysAgo,
          lt: today,
        },
      },
      include: {
        preparation: {
          include: {
            meal: true,
          },
        },
      },
    });

    // Group by item and calculate average
    const itemConsumption = {};
    consumptions.forEach(c => {
      const itemName = c.preparation.itemName;
      const mealType = c.preparation.meal.mealType;
      const key = `${mealType}-${itemName}`;
      
      if (!itemConsumption[key]) {
        itemConsumption[key] = {
          mealType,
          itemName,
          total: 0,
          count: 0,
          unit: c.preparation.unit,
        };
      }
      itemConsumption[key].total += c.quantityConsumed;
      itemConsumption[key].count += 1;
    });

    // Calculate predictions
    const predictions = Object.values(itemConsumption).map(item => ({
      mealType: item.mealType,
      itemName: item.itemName,
      predictedQuantity: parseFloat((item.total / item.count).toFixed(2)),
      unit: item.unit,
      basedOnDays: item.count,
      confidence: item.count >= 5 ? 'High' : item.count >= 3 ? 'Medium' : 'Low',
    }));

    return successResponse(res, {
      predictionDate: new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      method: '7-day moving average',
      predictions,
    }, 'Demand prediction generated successfully');
  } catch (error) {
    next(error);
  }
};

const getHistory7Days = async (req, res, next) => {
  try {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const today = new Date(todayStr + 'T00:00:00.000Z');
    
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Get all data for last 7 days using dailyPreparation table
    const preparations = await prisma.dailyPreparation.findMany({
      where: {
        date: {
          gte: sevenDaysAgo,
          lt: today
        }
      },
      include: {
        meal: true,
        consumptions: true,
        wastes: true
      },
      orderBy: { date: 'desc' }
    });

    // Group by date
    const historyMap = {};
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i - 1);
      const dateStr = date.toISOString().split('T')[0];
      
      historyMap[dateStr] = {
        date: dateStr,
        preparations: [],
        consumptions: [],
        wastes: [],
        stats: {
          totalPrepared: 0,
          totalConsumed: 0,
          totalWaste: 0,
          wastePercent: 0,
          studentsServed: 0
        }
      };
    }

    // Populate data from dailyPreparation
    preparations.forEach(prep => {
      const dateStr = prep.date.toISOString().split('T')[0];
      if (historyMap[dateStr]) {
        historyMap[dateStr].preparations.push({
          id: prep.id,
          itemName: prep.itemName,
          quantityPrepared: prep.quantityPrepared,
          unit: prep.unit,
          meal: {
            mealType: prep.meal.type,
            name: prep.meal.name
          }
        });
        historyMap[dateStr].stats.totalPrepared += prep.quantityPrepared;

        // Add consumption data
        if (prep.consumptions && prep.consumptions.length > 0) {
          prep.consumptions.forEach(cons => {
            historyMap[dateStr].consumptions.push({
              id: cons.id,
              itemName: prep.itemName,
              quantityConsumed: cons.quantityConsumed,
              studentsServed: cons.studentsServed,
              unit: prep.unit,
              meal: {
                mealType: prep.meal.type,
                name: prep.meal.name
              }
            });
            historyMap[dateStr].stats.totalConsumed += cons.quantityConsumed;
            historyMap[dateStr].stats.studentsServed += cons.studentsServed;
          });
        }

        // Add waste data
        if (prep.wastes && prep.wastes.length > 0) {
          prep.wastes.forEach(waste => {
            historyMap[dateStr].wastes.push({
              id: waste.id,
              itemName: prep.itemName,
              leftoverQuantity: waste.leftoverQuantity,
              reason: waste.reason,
              unit: prep.unit,
              meal: {
                mealType: prep.meal.type,
                name: prep.meal.name
              }
            });
            historyMap[dateStr].stats.totalWaste += waste.leftoverQuantity;
          });
        }
      }
    });

    // Calculate waste percentages
    Object.keys(historyMap).forEach(dateStr => {
      const day = historyMap[dateStr];
      if (day.stats.totalPrepared > 0) {
        day.stats.wastePercent = (day.stats.totalWaste / day.stats.totalPrepared) * 100;
      }
    });

    const historyArray = Object.values(historyMap);
    return successResponse(res, historyArray, 'History fetched successfully');
  } catch (error) {
    next(error);
  }
};

const deleteDayData = async (req, res, next) => {
  try {
    const { date } = req.query;
    
    if (!date) {
      return res.status(400).json({ 
        success: false, 
        message: 'Date is required' 
      });
    }

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Delete all data for the specified date
    const [deletedWastes, deletedConsumptions, deletedPreparations] = await prisma.$transaction([
      prisma.waste.deleteMany({
        where: {
          wasteDate: {
            gte: targetDate,
            lt: nextDay
          }
        }
      }),
      prisma.consumption.deleteMany({
        where: {
          date: {
            gte: targetDate,
            lt: nextDay
          }
        }
      }),
      prisma.preparation.deleteMany({
        where: {
          prepDate: {
            gte: targetDate,
            lt: nextDay
          }
        }
      })
    ]);

    return successResponse(res, {
      deletedWastes: deletedWastes.count,
      deletedConsumptions: deletedConsumptions.count,
      deletedPreparations: deletedPreparations.count
    }, 'Day data deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Enhanced ML-based waste prediction and recommendations
 * GET /api/reports/ml-predictions
 * Uses multiple algorithms: Linear Regression, Exponential Moving Average, Seasonal Pattern Analysis
 */
const getMLPredictions = async (req, res, next) => {
  try {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const today = new Date(todayStr + 'T00:00:00.000Z');
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const sixtyDaysAgo = new Date(today);
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60); // Extended to 60 days for better pattern recognition

    // Get last 60 days of waste data (including today)
    const wasteData = await prisma.wasteLog.findMany({
      where: {
        date: {
          gte: sixtyDaysAgo,
          lt: tomorrow
        }
      },
      include: {
        preparation: {
          include: {
            meal: true
          }
        }
      },
      orderBy: { date: 'asc' }
    });

    // Get last 60 days of consumption data (including today)
    const consumptionData = await prisma.dailyConsumption.findMany({
      where: {
        date: {
          gte: sixtyDaysAgo,
          lt: tomorrow
        }
      },
      include: {
        preparation: {
          include: {
            meal: true
          }
        }
      },
      orderBy: { date: 'asc' }
    });

    // Get preparation data for pattern analysis
    const preparationData = await prisma.dailyPreparation.findMany({
      where: {
        date: {
          gte: sixtyDaysAgo,
          lt: tomorrow
        }
      },
      include: {
        meal: true,
        consumptions: true,
        wastes: true
      },
      orderBy: { date: 'asc' }
    });

    // Calculate comprehensive daily statistics
    const dailyStats = {};
    preparationData.forEach(prep => {
      const dateKey = prep.date.toISOString().split('T')[0];
      if (!dailyStats[dateKey]) {
        dailyStats[dateKey] = { 
          totalWaste: 0, 
          totalPrepared: 0, 
          totalConsumed: 0,
          studentsServed: 0,
          count: 0,
          dayOfWeek: new Date(prep.date).getDay() // 0=Sunday, 6=Saturday
        };
      }
      dailyStats[dateKey].totalPrepared += prep.quantityPrepared;
      dailyStats[dateKey].count++;
      
      // Add consumption data
      prep.consumptions.forEach(cons => {
        dailyStats[dateKey].totalConsumed += cons.quantityConsumed;
        dailyStats[dateKey].studentsServed += cons.studentsServed;
      });
      
      // Add waste data
      prep.wastes.forEach(waste => {
        dailyStats[dateKey].totalWaste += waste.leftoverQuantity;
      });
    });

    const wastePercentages = Object.entries(dailyStats).map(([date, stats]) => ({
      date,
      wastePercent: stats.totalPrepared > 0 ? (stats.totalWaste / stats.totalPrepared) * 100 : 0,
      consumptionPercent: stats.totalPrepared > 0 ? (stats.totalConsumed / stats.totalPrepared) * 100 : 0,
      totalWaste: stats.totalWaste,
      totalPrepared: stats.totalPrepared,
      totalConsumed: stats.totalConsumed,
      studentsServed: stats.studentsServed,
      dayOfWeek: stats.dayOfWeek,
      efficiency: stats.totalPrepared > 0 ? parseFloat((100 - (stats.totalWaste / stats.totalPrepared) * 100).toFixed(2)) : 0
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    // ===== ALGORITHM 1: Linear Regression with Weighted Recent Data =====
    let linearPrediction = 0;
    let trend = 'stable';
    let trendStrength = 0;
    
    if (wastePercentages.length >= 7) {
      const n = wastePercentages.length;
      let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
      
      // Apply exponential weights (recent data has more importance)
      wastePercentages.forEach((item, index) => {
        const weight = Math.exp((index - n) / 10); // Exponential decay for older data
        const x = index * weight;
        const y = item.wastePercent * weight;
        sumX += x;
        sumY += y;
        sumXY += x * y;
        sumX2 += x * x;
      });
      
      const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
      const intercept = (sumY - slope * sumX) / n;
      trendStrength = slope;
      
      linearPrediction = Math.max(0, slope * n + intercept);
      
      // Enhanced trend determination
      if (slope > 0.8) trend = 'strongly_increasing';
      else if (slope > 0.3) trend = 'increasing';
      else if (slope < -0.8) trend = 'strongly_decreasing';
      else if (slope < -0.3) trend = 'decreasing';
      else trend = 'stable';
    }

    // ===== ALGORITHM 2: Exponential Moving Average (EMA) =====
    let emaPrediction = 0;
    if (wastePercentages.length > 0) {
      const alpha = 0.3; // Smoothing factor (higher = more weight to recent data)
      let ema = wastePercentages[0].wastePercent;
      
      for (let i = 1; i < wastePercentages.length; i++) {
        ema = alpha * wastePercentages[i].wastePercent + (1 - alpha) * ema;
      }
      emaPrediction = ema;
    }

    // ===== ALGORITHM 3: Day-of-Week Seasonal Pattern Analysis =====
    const tomorrowDayOfWeek = (new Date(tomorrow).getDay() + 6) % 7; // Adjust for 0=Sunday
    const dayOfWeekStats = {};
    
    wastePercentages.forEach(item => {
      const dow = item.dayOfWeek;
      if (!dayOfWeekStats[dow]) {
        dayOfWeekStats[dow] = { total: 0, count: 0, wastes: [] };
      }
      dayOfWeekStats[dow].total += item.wastePercent;
      dayOfWeekStats[dow].count++;
      dayOfWeekStats[dow].wastes.push(item.wastePercent);
    });

    let seasonalPrediction = 0;
    let seasonalConfidence = 0;
    
    if (dayOfWeekStats[tomorrowDayOfWeek]) {
      const dayStats = dayOfWeekStats[tomorrowDayOfWeek];
      seasonalPrediction = dayStats.total / dayStats.count;
      seasonalConfidence = dayStats.count >= 4 ? 'High' : dayStats.count >= 2 ? 'Medium' : 'Low';
      
      // Calculate standard deviation for confidence
      const mean = seasonalPrediction;
      const variance = dayStats.wastes.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / dayStats.count;
      const stdDev = Math.sqrt(variance);
      
      // Adjust confidence based on consistency
      if (stdDev > 10) seasonalConfidence = 'Low';
      else if (stdDev < 3) seasonalConfidence = 'Very High';
    }

    // ===== ALGORITHM 4: Student Attendance-Based Prediction =====
    let attendancePrediction = 0;
    if (wastePercentages.length >= 7) {
      const recentDays = wastePercentages.slice(-7);
      const avgStudents = recentDays.reduce((sum, item) => sum + item.studentsServed, 0) / recentDays.length;
      const avgWaste = recentDays.reduce((sum, item) => sum + item.wastePercent, 0) / recentDays.length;
      
      // Correlation: More students usually means less waste percentage
      const correlation = avgStudents > 0 ? avgWaste * (avgStudents / 100) : avgWaste;
      attendancePrediction = correlation;
    }

    // ===== ENSEMBLE PREDICTION: Combine all algorithms =====
    const predictions = [
      { method: 'Linear Regression', value: linearPrediction, weight: 0.35 },
      { method: 'Exponential Moving Average', value: emaPrediction, weight: 0.30 },
      { method: 'Seasonal Pattern', value: seasonalPrediction, weight: 0.25 },
      { method: 'Attendance-Based', value: attendancePrediction, weight: 0.10 }
    ].filter(p => p.value > 0);

    const ensemblePrediction = predictions.length > 0 
      ? predictions.reduce((sum, p) => sum + (p.value * p.weight), 0) / predictions.reduce((sum, p) => sum + p.weight, 0)
      : 0;

    const predictedWastePercent = Math.max(0, Math.min(100, ensemblePrediction)); // Clamp between 0-100%

    // ===== MEAL TYPE ANALYSIS WITH ADVANCED METRICS =====
    const mealWasteStats = {};
    preparationData.forEach(prep => {
      const mealType = prep.meal.mealType;
      if (!mealWasteStats[mealType]) {
        mealWasteStats[mealType] = { 
          totalWaste: 0, 
          totalPrepared: 0, 
          totalConsumed: 0,
          count: 0,
          items: new Set()
        };
      }
      mealWasteStats[mealType].totalPrepared += prep.quantityPrepared;
      mealWasteStats[mealType].count++;
      mealWasteStats[mealType].items.add(prep.itemName);
      
      prep.consumptions.forEach(cons => {
        mealWasteStats[mealType].totalConsumed += cons.quantityConsumed;
      });
      
      prep.wastes.forEach(waste => {
        mealWasteStats[mealType].totalWaste += waste.leftoverQuantity;
      });
    });

    const mealWasteAnalysis = Object.entries(mealWasteStats).map(([meal, stats]) => {
      const wastePercent = stats.totalPrepared > 0 ? (stats.totalWaste / stats.totalPrepared) * 100 : 0;
      const efficiency = 100 - wastePercent;
      
      return {
        mealType: meal,
        avgWastePercent: parseFloat(wastePercent.toFixed(2)),
        efficiency: parseFloat(efficiency.toFixed(2)),
        totalWaste: parseFloat(stats.totalWaste.toFixed(2)),
        totalPrepared: parseFloat(stats.totalPrepared.toFixed(2)),
        totalConsumed: parseFloat(stats.totalConsumed.toFixed(2)),
        occurrences: stats.count,
        uniqueItems: stats.items.size,
        trend: wastePercent > 15 ? 'needs_improvement' : wastePercent < 8 ? 'excellent' : 'good'
      };
    }).sort((a, b) => b.avgWastePercent - a.avgWastePercent);

    // ===== ITEM-LEVEL SMART PREDICTIONS WITH VARIANCE ANALYSIS =====
    const itemStats = {};
    preparationData.forEach(prep => {
      const itemName = prep.itemName;
      if (!itemStats[itemName]) {
        itemStats[itemName] = { 
          prepQuantities: [],
          consumptions: [], 
          wastes: [],
          totalPrepared: 0,
          totalConsumed: 0,
          totalWaste: 0,
          days: []
        };
      }
      
      itemStats[itemName].totalPrepared += prep.quantityPrepared;
      itemStats[itemName].prepQuantities.push(prep.quantityPrepared);
      itemStats[itemName].days.push(prep.date.toISOString().split('T')[0]);
      
      prep.consumptions.forEach(cons => {
        itemStats[itemName].totalConsumed += cons.quantityConsumed;
        itemStats[itemName].consumptions.push(cons.quantityConsumed);
      });
      
      prep.wastes.forEach(waste => {
        itemStats[itemName].totalWaste += waste.leftoverQuantity;
        itemStats[itemName].wastes.push(waste.leftoverQuantity);
      });
    });

    const itemPredictions = Object.entries(itemStats)
      .map(([item, stats]) => {
        const avgConsumption = stats.consumptions.length > 0 
          ? stats.totalConsumed / stats.consumptions.length 
          : 0;
        
        const avgWaste = stats.wastes.length > 0
          ? stats.totalWaste / stats.wastes.length
          : 0;
        
        const wastePercent = stats.totalPrepared > 0 
          ? (stats.totalWaste / stats.totalPrepared) * 100 
          : 0;
        
        // Calculate variance for confidence
        const mean = avgConsumption;
        const variance = stats.consumptions.length > 1
          ? stats.consumptions.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / stats.consumptions.length
          : 0;
        const stdDev = Math.sqrt(variance);
        const coefficientOfVariation = mean > 0 ? (stdDev / mean) * 100 : 0;
        
        // Smart prediction: Adjust based on waste pattern
        let predictedQuantity = avgConsumption;
        if (wastePercent > 20) {
          predictedQuantity = avgConsumption * 1.05; // Only 5% buffer for high waste items
        } else if (wastePercent > 10) {
          predictedQuantity = avgConsumption * 1.10; // 10% buffer for moderate waste
        } else {
          predictedQuantity = avgConsumption * 1.15; // 15% buffer for low waste items
        }
        
        return {
          itemName: item,
          predictedQuantity: parseFloat(predictedQuantity.toFixed(2)),
          avgConsumption: parseFloat(avgConsumption.toFixed(2)),
          avgWaste: parseFloat(avgWaste.toFixed(2)),
          wastePercent: parseFloat(wastePercent.toFixed(2)),
          consistency: coefficientOfVariation < 20 ? 'High' : coefficientOfVariation < 40 ? 'Medium' : 'Low',
          basedOnDays: stats.consumptions.length,
          reliability: stats.consumptions.length >= 14 ? 'Very High' : stats.consumptions.length >= 7 ? 'High' : 'Medium'
        };
      })
      .filter(item => item.avgConsumption > 0)
      .sort((a, b) => b.avgConsumption - a.avgConsumption)
      .slice(0, 15);

    // ===== ADVANCED SMART RECOMMENDATIONS ENGINE =====
    const recommendations = [];
    const actionItems = [];
    
    // Critical Waste Alert
    if (predictedWastePercent > 20) {
      recommendations.push({
        type: 'critical_waste_alert',
        priority: 'critical',
        message: `⚠️ CRITICAL: Predicted waste for tomorrow is ${predictedWastePercent.toFixed(1)}%. Immediate action required!`,
        action: 'Reduce preparation by 20-25% across all meals',
        impact: 'High cost savings potential',
        confidence: wastePercentages.length >= 14 ? 'High' : 'Medium'
      });
      actionItems.push('Review tomorrow\'s menu and reduce quantities significantly');
    } else if (predictedWastePercent > 15) {
      recommendations.push({
        type: 'high_waste_alert',
        priority: 'high',
        message: `Predicted waste for tomorrow: ${predictedWastePercent.toFixed(1)}%. Consider reducing preparation.`,
        action: 'Reduce preparation quantities by 10-15%',
        impact: 'Moderate cost savings',
        confidence: wastePercentages.length >= 14 ? 'High' : 'Medium'
      });
      actionItems.push('Adjust portion sizes for high-waste items');
    } else if (predictedWastePercent < 8) {
      recommendations.push({
        type: 'excellent_performance',
        priority: 'low',
        message: `🎉 Excellent! Predicted waste is only ${predictedWastePercent.toFixed(1)}%. Keep up the great work!`,
        action: 'Continue current practices',
        impact: 'Maintaining optimal efficiency',
        confidence: wastePercentages.length >= 14 ? 'Very High' : 'High'
      });
    }

    // Trend-based recommendations
    if (trend === 'strongly_increasing') {
      recommendations.push({
        type: 'urgent_trend_warning',
        priority: 'high',
        message: '📈 Waste trend is rapidly increasing. Urgent review needed!',
        action: 'Conduct immediate waste audit and adjust preparation strategies',
        impact: 'Prevent further waste escalation',
        confidence: 'High'
      });
      actionItems.push('Schedule team meeting to discuss waste reduction strategies');
    } else if (trend === 'increasing') {
      recommendations.push({
        type: 'trend_warning',
        priority: 'medium',
        message: 'Waste trend is gradually increasing. Review portion sizes and demand patterns.',
        action: 'Analyze last 2 weeks preparation vs consumption data',
        impact: 'Prevent waste from escalating',
        confidence: 'Medium'
      });
    } else if (trend === 'strongly_decreasing') {
      recommendations.push({
        type: 'excellent_trend',
        priority: 'low',
        message: '📉 Outstanding! Waste is decreasing rapidly. Document successful practices.',
        action: 'Continue and document current best practices',
        impact: 'Share learnings with team',
        confidence: 'High'
      });
    } else if (trend === 'decreasing') {
      recommendations.push({
        type: 'positive_trend',
        priority: 'low',
        message: 'Great! Waste trend is decreasing. Current practices are working.',
        action: 'Continue monitoring and maintain current approach',
        impact: 'Sustained waste reduction',
        confidence: 'Medium'
      });
    }

    // Meal-specific actionable recommendations
    mealWasteAnalysis.forEach(meal => {
      if (meal.avgWastePercent > 25) {
        recommendations.push({
          type: 'meal_critical',
          priority: 'critical',
          message: `🔴 ${meal.mealType}: Critical waste level at ${meal.avgWastePercent.toFixed(1)}%!`,
          action: `Reduce ${meal.mealType} preparation by 25-30%`,
          impact: `Save ~${(meal.totalWaste * 0.3).toFixed(2)} kg daily`,
          confidence: meal.occurrences >= 10 ? 'High' : 'Medium'
        });
        actionItems.push(`Focus on ${meal.mealType} - highest waste contributor`);
      } else if (meal.avgWastePercent > 15) {
        recommendations.push({
          type: 'meal_specific',
          priority: 'high',
          message: `🟡 ${meal.mealType}: Above target waste at ${meal.avgWastePercent.toFixed(1)}%`,
          action: `Reduce ${meal.mealType} portions by 15-20%`,
          impact: `Potential savings: ${(meal.totalWaste * 0.2).toFixed(2)} kg`,
          confidence: meal.occurrences >= 7 ? 'High' : 'Medium'
        });
      } else if (meal.avgWastePercent < 8) {
        recommendations.push({
          type: 'meal_excellence',
          priority: 'low',
          message: `🟢 ${meal.mealType}: Excellent efficiency at ${meal.avgWastePercent.toFixed(1)}% waste`,
          action: `Maintain ${meal.mealType} preparation practices`,
          impact: 'Use as benchmark for other meals',
          confidence: 'High'
        });
      }
    });

    // Item-specific recommendations
    const highWasteItems = itemPredictions.filter(item => item.wastePercent > 20).slice(0, 3);
    if (highWasteItems.length > 0) {
      recommendations.push({
        type: 'item_specific',
        priority: 'high',
        message: `Top waste items: ${highWasteItems.map(i => i.itemName).join(', ')}`,
        action: 'Reduce quantities for these specific items',
        impact: `Potential to save ${highWasteItems.reduce((sum, i) => sum + i.avgWaste, 0).toFixed(2)} kg daily`,
        confidence: 'High'
      });
      highWasteItems.forEach(item => {
        actionItems.push(`${item.itemName}: Prepare ${item.predictedQuantity} kg (instead of avg ${(item.avgConsumption + item.avgWaste).toFixed(2)} kg)`);
      });
    }

    // Seasonal/Day-of-week recommendation
    if (seasonalConfidence !== 'Low' && seasonalPrediction > 0) {
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const tomorrowName = dayNames[new Date(tomorrow).getDay()];
      
      recommendations.push({
        type: 'seasonal_insight',
        priority: 'medium',
        message: `Historical ${tomorrowName} pattern shows ${seasonalPrediction.toFixed(1)}% avg waste`,
        action: `Adjust preparation based on typical ${tomorrowName} demand`,
        impact: 'Better day-specific planning',
        confidence: seasonalConfidence
      });
    }

    // Calculate optimal preparation quantities with smart buffers
    const optimalPreparations = itemPredictions.slice(0, 10).map(item => {
      const reductionNeeded = item.wastePercent > 15;
      const bufferPercent = item.wastePercent > 20 ? 5 : item.wastePercent > 10 ? 10 : 15;
      
      return {
        itemName: item.itemName,
        currentAvg: item.avgConsumption,
        avgWaste: item.avgWaste,
        recommended: item.predictedQuantity,
        buffer: `${bufferPercent}%`,
        savings: reductionNeeded ? parseFloat(((item.avgWaste * 0.5).toFixed(2))) : 0,
        action: reductionNeeded ? 'Reduce' : 'Maintain',
        confidence: item.reliability
      };
    });

    // ===== ADVANCED INSIGHTS AND ANALYTICS =====
    const recentWeek = wastePercentages.slice(-7);
    const previousWeek = wastePercentages.slice(-14, -7);
    
    const recentAvgWaste = recentWeek.length > 0
      ? recentWeek.reduce((sum, item) => sum + item.wastePercent, 0) / recentWeek.length
      : 0;
    
    const previousAvgWaste = previousWeek.length > 0
      ? previousWeek.reduce((sum, item) => sum + item.wastePercent, 0) / previousWeek.length
      : 0;
    
    const weekOverWeekChange = previousAvgWaste > 0 
      ? ((recentAvgWaste - previousAvgWaste) / previousAvgWaste) * 100
      : 0;

    // Calculate efficiency score (0-100)
    const efficiencyScore = Math.max(0, Math.min(100, 100 - recentAvgWaste));
    
    // Performance rating
    let performanceRating = 'Poor';
    if (efficiencyScore >= 95) performanceRating = 'Excellent';
    else if (efficiencyScore >= 90) performanceRating = 'Very Good';
    else if (efficiencyScore >= 85) performanceRating = 'Good';
    else if (efficiencyScore >= 80) performanceRating = 'Fair';

    // Calculate total potential savings
    const totalPotentialSavings = itemPredictions.reduce((sum, item) => sum + (item.avgWaste * 0.5), 0);

    return successResponse(res, {
      prediction: {
        tomorrowWastePercent: parseFloat(predictedWastePercent.toFixed(2)),
        trend,
        trendStrength: parseFloat(trendStrength.toFixed(3)),
        confidence: wastePercentages.length >= 30 ? 'Very High' : wastePercentages.length >= 14 ? 'High' : wastePercentages.length >= 7 ? 'Medium' : 'Low',
        basedOnDays: wastePercentages.length,
        methods: {
          linear: parseFloat(linearPrediction.toFixed(2)),
          ema: parseFloat(emaPrediction.toFixed(2)),
          seasonal: parseFloat(seasonalPrediction.toFixed(2)),
          ensemble: parseFloat(ensemblePrediction.toFixed(2))
        },
        seasonalConfidence
      },
      performance: {
        efficiencyScore: parseFloat(efficiencyScore.toFixed(2)),
        rating: performanceRating,
        weekOverWeekChange: parseFloat(weekOverWeekChange.toFixed(2)),
        improvement: weekOverWeekChange < 0 ? 'Improving' : weekOverWeekChange > 0 ? 'Declining' : 'Stable'
      },
      wasteHistory: wastePercentages.slice(-21), // Last 3 weeks for better visualization
      mealWasteAnalysis,
      itemPredictions,
      optimalPreparations,
      recommendations: recommendations.sort((a, b) => {
        const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }),
      actionItems: actionItems.slice(0, 5), // Top 5 action items
      insights: {
        totalDataPoints: preparationData.length,
        analysisWindow: '60 days',
        avgDailyWaste: parseFloat(recentAvgWaste.toFixed(2)),
        avgDailyWasteLast30Days: wastePercentages.length > 0 
          ? parseFloat((wastePercentages.reduce((sum, item) => sum + item.wastePercent, 0) / wastePercentages.length).toFixed(2))
          : 0,
        bestPerformingMeal: mealWasteAnalysis.length > 0 ? mealWasteAnalysis[mealWasteAnalysis.length - 1].mealType : 'N/A',
        worstPerformingMeal: mealWasteAnalysis.length > 0 ? mealWasteAnalysis[0].mealType : 'N/A',
        totalWasteLast7Days: parseFloat(recentWeek.reduce((sum, item) => sum + item.totalWaste, 0).toFixed(2)),
        totalPreparedLast7Days: parseFloat(recentWeek.reduce((sum, item) => sum + item.totalPrepared, 0).toFixed(2)),
        avgStudentsServed: parseFloat((recentWeek.reduce((sum, item) => sum + item.studentsServed, 0) / Math.max(recentWeek.length, 1)).toFixed(0)),
        potentialSavings: {
          daily: parseFloat(totalPotentialSavings.toFixed(2)),
          weekly: parseFloat((totalPotentialSavings * 7).toFixed(2)),
          monthly: parseFloat((totalPotentialSavings * 30).toFixed(2))
        },
        dataQuality: {
          completeness: wastePercentages.length >= 30 ? 'Excellent' : wastePercentages.length >= 14 ? 'Good' : 'Fair',
          consistency: recentWeek.length >= 7 ? 'Good' : 'Limited'
        }
      },
      algorithms: {
        description: 'Multi-algorithm ensemble prediction system',
        methods: [
          'Weighted Linear Regression (exponential decay for time series)',
          'Exponential Moving Average (short-term trend)',
          'Seasonal Pattern Analysis (day-of-week correlation)',
          'Student Attendance-Based Prediction'
        ],
        weights: {
          linear: '35%',
          ema: '30%',
          seasonal: '25%',
          attendance: '10%'
        }
      }
    }, 'Enhanced ML predictions generated successfully');
  } catch (error) {
    console.error('ML Prediction Error:', error);
    next(error);
  }
};

module.exports = {
  getDailyDashboard,
  getTopWastedItems,
  getMonthlyWaste,
  predictDemand,
  getHistory7Days,
  deleteDayData,
  getMLPredictions,
};
