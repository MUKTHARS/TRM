import { NextResponse } from 'next/server';

// Mock price data - in production, this would fetch from your backend
const mockPriceData = [
  {
    metal: 'Gold',
    price: 2050.25,
    change: 15.30,
    changePercent: 0.75,
    high24h: 2065.50,
    low24h: 2035.00,
    volume: 125000,
    lastUpdate: new Date().toISOString(),
    symbol: 'XAU/USD',
    icon: '🥇'
  },
  {
    metal: 'Silver',
    price: 25.45,
    change: -0.85,
    changePercent: -3.23,
    high24h: 26.50,
    low24h: 25.20,
    volume: 89000,
    lastUpdate: new Date().toISOString(),
    symbol: 'XAG/USD',
    icon: '🥈'
  },
  {
    metal: 'Platinum',
    price: 1020.50,
    change: 8.75,
    changePercent: 0.86,
    high24h: 1025.00,
    low24h: 1010.25,
    volume: 45000,
    lastUpdate: new Date().toISOString(),
    symbol: 'XPT/USD',
    icon: '🏅'
  },
  {
    metal: 'Palladium',
    price: 1250.00,
    change: -12.50,
    changePercent: -0.99,
    high24h: 1265.00,
    low24h: 1245.00,
    volume: 23000,
    lastUpdate: new Date().toISOString(),
    symbol: 'XPD/USD',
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