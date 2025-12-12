import { NextResponse } from 'next/server';

// Mock price data - in production, this would fetch from your backend
const mockPriceData = [
  {
    metal: 'Gold',
    price: 1615.47,
    change: 12.05,
    changePercent: 0.75,
    high24h: 1627.60,
    low24h: 1602.55,
    volume: 125000,
    lastUpdate: new Date().toISOString(),
    symbol: 'XAU/GBP',
    icon: '🥇'
  },
  {
    metal: 'Silver',
    price: 20.04,
    change: -0.67,
    changePercent: -3.23,
    high24h: 20.87,
    low24h: 19.86,
    volume: 89000,
    lastUpdate: new Date().toISOString(),
    symbol: 'XAG/GBP',
    icon: '🥈'
  },
  {
    metal: 'Platinum',
    price: 804.34,
    change: 6.89,
    changePercent: 0.86,
    high24h: 807.75,
    low24h: 795.47,
    volume: 45000,
    lastUpdate: new Date().toISOString(),
    symbol: 'XPT/GBP',
    icon: '🏅'
  },
  {
    metal: 'Palladium',
    price: 984.75,
    change: -9.84,
    changePercent: -0.99,
    high24h: 996.96,
    low24h: 980.26,
    volume: 23000,
    lastUpdate: new Date().toISOString(),
    symbol: 'XPD/GBP',
    icon: '⚪'
  }
];

export async function GET() {
  try {
    // Simulate some price volatility
    const updatedPrices = mockPriceData.map(item => {
      const volatility = item.metal === 'Gold' ? 0.5 : 
                        item.metal === 'Silver' ? 1.2 : 
                        item.metal === 'Platinum' ? 0.8 : 1.0;
      
      const randomChange = (Math.random() - 0.5) * volatility;
      const newPrice = Math.max(0, item.price + randomChange);
      const originalPrice = item.price - item.change;
      const change = newPrice - originalPrice;
      const changePercent = (change / originalPrice) * 100;
      
      return {
        ...item,
        price: Math.round(newPrice * 100) / 100,
        change: Math.round(change * 100) / 100,
        changePercent: Math.round(changePercent * 100) / 100,
        lastUpdate: new Date().toISOString()
      };
    });

    return NextResponse.json({
      success: true,
      data: updatedPrices,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching prices:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch prices' },
      { status: 500 }
    );
  }
}