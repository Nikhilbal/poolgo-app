// PoolGoFareCalculator.js
// Rapido-inspired fare calculation engine for PoolGo
// Supports Bikes, Cars, Autos, and Delivery

// ─────────────────────────────────────────────
// CONFIGURABLE CONSTANTS — edit these anytime
// ─────────────────────────────────────────────

export const FARE_CONFIG = {
    bike: {
      baseFare: 15,           // ₹ flat base fare
      perKmRate: 6,           // ₹ per km
      perMinuteRate: 0.75,    // ₹ per minute
      waitingChargePerMin: 1, // ₹ per min after free window
      waitingFreeMinutes: 5,  // first 5 mins free waiting
      commissionPercent: 18,  // 18% platform commission
      subscriptionMonthly: 999, // driver subscription option
    },
    auto: {
      baseFare: 25,
      perKmRate: 10,
      perMinuteRate: 1.0,
      waitingChargePerMin: 1.5,
      waitingFreeMinutes: 5,
      commissionPercent: 15,
      subscriptionMonthly: 1499,
    },
    car: {
      baseFare: 50,
      perKmRate: 14,
      perMinuteRate: 1.5,
      waitingChargePerMin: 2,
      waitingFreeMinutes: 5,
      commissionPercent: 20,
      subscriptionMonthly: 1999,
    },
    suv: {
      baseFare: 70,
      perKmRate: 18,
      perMinuteRate: 2.0,
      waitingChargePerMin: 2.5,
      waitingFreeMinutes: 5,
      commissionPercent: 20,
      subscriptionMonthly: 2499,
    },
    delivery: {
      baseFare: 30,
      perKmRate: 8,
      perMinuteRate: 0.5,
      waitingChargePerMin: 1,
      waitingFreeMinutes: 3,
      commissionPercent: 12,
      subscriptionMonthly: null, // no subscription for delivery
    },
  };
  
  // Surge pricing rules
  export const SURGE_CONFIG = {
    peakMorning: { startHour: 8, endHour: 10, multiplier: 1.5 },
    peakEvening: { startHour: 17, endHour: 20, multiplier: 1.8 },
    lateNight:   { startHour: 23, endHour: 5,  multiplier: 1.4 },
    badWeather:  { multiplier: 1.6 },
    highDemand:  { multiplier: 2.0 },
  };
  
  // ─────────────────────────────────────────────
  // CORE FARE CALCULATOR
  // ─────────────────────────────────────────────
  
  /**
   * Calculate total fare for a PoolGo ride
   *
   * @param {Object} params
   * @param {string} params.vehicleType     - 'bike' | 'auto' | 'car' | 'suv' | 'delivery'
   * @param {number} params.distanceKm      - distance in kilometers
   * @param {number} params.durationMinutes - ride duration in minutes
   * @param {number} params.surgeMultiplier - 1.0 = normal, 1.5 = 50% surge
   * @param {number} params.waitingMinutes  - how long driver waited
   * @param {number} params.discountAmount  - flat ₹ discount (coupon etc.)
   * @param {number} params.passengers      - number of passengers (for carpooling)
   *
   * @returns {Object} Complete fare breakdown
   */
  export const calculateFare = ({
    vehicleType = 'car',
    distanceKm = 0,
    durationMinutes = 0,
    surgeMultiplier = 1.0,
    waitingMinutes = 0,
    discountAmount = 0,
    passengers = 1,
  }) => {
    const config = FARE_CONFIG[vehicleType.toLowerCase()];
  
    if (!config) {
      throw new Error(`Unknown vehicle type: ${vehicleType}`);
    }
  
    // Step 1 — Base fare
    const baseFare = config.baseFare;
  
    // Step 2 — Distance charge
    const distanceCharge = distanceKm * config.perKmRate;
  
    // Step 3 — Time charge
    const timeCharge = durationMinutes * config.perMinuteRate;
  
    // Step 4 — Waiting charge (only after free window)
    const billableWaiting = Math.max(0, waitingMinutes - config.waitingFreeMinutes);
    const waitingCharge = billableWaiting * config.waitingChargePerMin;
  
    // Step 5 — Subtotal before surge
    const subtotal = baseFare + distanceCharge + timeCharge + waitingCharge;
  
    // Step 6 — Apply surge multiplier
    const surgedAmount = subtotal * surgeMultiplier;
  
    // Step 7 — Apply discount (cannot reduce below base fare)
    const afterDiscount = Math.max(config.baseFare, surgedAmount - discountAmount);
  
    // Step 8 — Round up to nearest ₹
    const totalFare = Math.ceil(afterDiscount);
  
    // Step 9 — Per person fare (carpooling split)
    const farePerPerson = passengers > 1
      ? Math.ceil(totalFare / passengers)
      : totalFare;
  
    // Step 10 — GST (5% on ride fare)
    const gst = Math.ceil(totalFare * 0.05);
    const totalWithGST = totalFare + gst;
  
    return {
      vehicleType,
      distanceKm,
      durationMinutes,
      passengers,
  
      // Fare breakdown
      breakdown: {
        baseFare:       `₹${baseFare.toFixed(2)}`,
        distanceCharge: `₹${distanceCharge.toFixed(2)} (${distanceKm} km × ₹${config.perKmRate})`,
        timeCharge:     `₹${timeCharge.toFixed(2)} (${durationMinutes} min × ₹${config.perMinuteRate})`,
        waitingCharge:  `₹${waitingCharge.toFixed(2)} (${billableWaiting} billable mins)`,
        surgeApplied:   surgeMultiplier > 1
                          ? `${surgeMultiplier}x surge (+₹${(surgedAmount - subtotal).toFixed(2)})`
                          : 'No surge',
        discount:       discountAmount > 0 ? `-₹${discountAmount}` : 'No discount',
        gst:            `₹${gst} (5%)`,
      },
  
      // Final amounts
      subtotal,
      totalFare,
      totalWithGST,
      farePerPerson,
  
      // Surge info
      isSurge: surgeMultiplier > 1,
      surgeMultiplier,
    };
  };
  
  // ─────────────────────────────────────────────
  // DRIVER REVENUE CALCULATOR
  // ─────────────────────────────────────────────
  
  /**
   * Calculate how much the driver earns
   *
   * @param {number} totalFare       - total ride fare
   * @param {string} vehicleType     - vehicle type
   * @param {boolean} hasSubscription - true if driver is on subscription plan
   *
   * @returns {Object} Driver earnings breakdown
   */
  export const calculateDriverRevenue = ({
    totalFare,
    vehicleType = 'car',
    hasSubscription = false,
  }) => {
    const config = FARE_CONFIG[vehicleType.toLowerCase()];
  
    if (hasSubscription) {
      // Subscription driver keeps 100% of fare
      return {
        model: 'Subscription',
        grossFare: totalFare,
        platformFee: 0,
        driverEarning: totalFare,
        subscriptionCost: config.subscriptionMonthly,
        message: `Driver keeps 100% — pays ₹${config.subscriptionMonthly}/month subscription`,
      };
    }
  
    // Commission model
    const platformFee = Math.ceil(totalFare * (config.commissionPercent / 100));
    const driverEarning = totalFare - platformFee;
  
    return {
      model: 'Commission',
      grossFare: totalFare,
      commissionPercent: config.commissionPercent,
      platformFee,
      driverEarning,
      message: `Platform takes ${config.commissionPercent}% = ₹${platformFee}, driver earns ₹${driverEarning}`,
    };
  };
  
  // ─────────────────────────────────────────────
  // AUTO SURGE DETECTOR
  // ─────────────────────────────────────────────
  
  /**
   * Automatically detect surge based on current time
   *
   * @param {boolean} isBadWeather  - true if raining/storm
   * @param {boolean} isHighDemand  - true if demand is unusually high
   *
   * @returns {Object} { multiplier, reason }
   */
  export const detectSurge = (isBadWeather = false, isHighDemand = false) => {
    if (isHighDemand) {
      return { multiplier: SURGE_CONFIG.highDemand.multiplier, reason: 'High demand in your area' };
    }
  
    if (isBadWeather) {
      return { multiplier: SURGE_CONFIG.badWeather.multiplier, reason: 'Bad weather surcharge' };
    }
  
    const currentHour = new Date().getHours();
  
    if (currentHour >= 8 && currentHour < 10) {
      return { multiplier: SURGE_CONFIG.peakMorning.multiplier, reason: 'Morning peak hours (8–10 AM)' };
    }
  
    if (currentHour >= 17 && currentHour < 20) {
      return { multiplier: SURGE_CONFIG.peakEvening.multiplier, reason: 'Evening peak hours (5–8 PM)' };
    }
  
    if (currentHour >= 23 || currentHour < 5) {
      return { multiplier: SURGE_CONFIG.lateNight.multiplier, reason: 'Late night charges' };
    }
  
    return { multiplier: 1.0, reason: 'Normal pricing' };
  };
  
  // ─────────────────────────────────────────────
  // MONTHLY EARNINGS ESTIMATOR (for drivers)
  // ─────────────────────────────────────────────
  
  /**
   * Estimate monthly earnings for a driver
   *
   * @param {number} ridesPerDay       - average rides per day
   * @param {number} avgFarePerRide    - average fare per ride in ₹
   * @param {string} vehicleType       - vehicle type
   * @param {boolean} hasSubscription  - subscription or commission model
   *
   * @returns {Object} Monthly earnings estimate
   */
  export const estimateMonthlyEarnings = ({
    ridesPerDay = 10,
    avgFarePerRide = 120,
    vehicleType = 'bike',
    hasSubscription = false,
  }) => {
    const config = FARE_CONFIG[vehicleType];
    const workingDays = 26; // average working days per month
  
    const totalRides = ridesPerDay * workingDays;
    const grossEarnings = totalRides * avgFarePerRide;
  
    let netEarnings;
    let platformCost;
  
    if (hasSubscription && config.subscriptionMonthly) {
      netEarnings = grossEarnings - config.subscriptionMonthly;
      platformCost = config.subscriptionMonthly;
    } else {
      const commission = grossEarnings * (config.commissionPercent / 100);
      netEarnings = grossEarnings - commission;
      platformCost = commission;
    }
  
    return {
      vehicleType,
      model: hasSubscription ? 'Subscription' : 'Commission',
      workingDays,
      totalRides,
      grossEarnings: `₹${grossEarnings.toLocaleString('en-IN')}`,
      platformCost:  `₹${Math.ceil(platformCost).toLocaleString('en-IN')}`,
      netEarnings:   `₹${Math.ceil(netEarnings).toLocaleString('en-IN')}`,
      perDayEarning: `₹${Math.ceil(netEarnings / workingDays).toLocaleString('en-IN')}`,
    };
  };
  
  // ─────────────────────────────────────────────
  // CARPOOLING PRICE CALCULATOR
  // ─────────────────────────────────────────────
  
  /**
   * Calculate individual share price for carpooling
   *
   * @param {number} totalDistance  - total route distance in km
   * @param {string} vehicleType    - vehicle type
   * @param {number} passengers     - number of passengers sharing
   * @param {number} surgeMultiplier
   *
   * @returns {Object} Price per person breakdown
   */
  export const calculateCarpoolFare = ({
    totalDistance,
    vehicleType = 'car',
    passengers = 2,
    surgeMultiplier = 1.0,
  }) => {
    // Estimate duration from distance (avg 20 km/h in city traffic)
    const estimatedMinutes = Math.ceil((totalDistance / 20) * 60);
  
    const fullFare = calculateFare({
      vehicleType,
      distanceKm: totalDistance,
      durationMinutes: estimatedMinutes,
      surgeMultiplier,
      waitingMinutes: 0,
      discountAmount: 0,
      passengers: 1,
    });
  
    // Each person pays their share + small convenience fee
    const convenienceFee = 10;
    const farePerPerson = Math.ceil(fullFare.totalFare / passengers) + convenienceFee;
    const totalSavings = fullFare.totalFare - farePerPerson;
    const savingsPercent = Math.round((totalSavings / fullFare.totalFare) * 100);
  
    return {
      vehicleType,
      passengers,
      totalRouteDistance: totalDistance,
      estimatedDuration: `${estimatedMinutes} mins`,
      fullRideFare: fullFare.totalFare,
      farePerPerson,
      convenienceFee,
      savingsPerPerson: totalSavings,
      savingsPercent: `${savingsPercent}% cheaper than solo ride`,
      surgeMultiplier,
    };
  };