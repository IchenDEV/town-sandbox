export const locationPositions: Record<string, { x: number; y: number }> = {
  // Central area
  town_square: { x: 50, y: 50 },

  // North - parks and nature
  park: { x: 25, y: 28 },
  zoo: { x: 12, y: 25 },
  museum: { x: 38, y: 22 },
  mountain: { x: 8, y: 18 },
  beach: { x: 88, y: 18 },

  // East side - services
  bank: { x: 72, y: 35 },
  hospital: { x: 88, y: 42 },
  police: { x: 75, y: 55 },
  school: { x: 82, y: 65 },

  // West side - residential
  residential: { x: 15, y: 55 },
  gym: { x: 22, y: 68 },
  library: { x: 35, y: 65 },

  // South - commerce
  cafe: { x: 45, y: 75 },
  market: { x: 62, y: 72 },
  shop: { x: 78, y: 78 },
  restaurant: { x: 55, y: 85 },
  theater: { x: 28, y: 82 },

  // Special locations
  stock_exchange: { x: 65, y: 45 },
  job_center: { x: 85, y: 55 },
  real_estate: { x: 12, y: 72 },

  // New types - spread throughout
  apartment: { x: 22, y: 42 },
  office: { x: 55, y: 35 },
  fast_food: { x: 72, y: 82 },
  chinese_restaurant: { x: 38, y: 78 },
  western_restaurant: { x: 48, y: 62 },
};
