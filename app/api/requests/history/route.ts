import { NextRequest, NextResponse } from "next/server";
import { GetHistoryResponse } from "@/shared/api";

// Import the shared history storage
// In production, this would be replaced with a proper database
let requestHistory: any[] = [];

// Import from execute route (shared state)
try {
  const executeModule = require('../execute/route');
  if (executeModule.requestHistory) {
    requestHistory = executeModule.requestHistory;
  }
} catch (error) {
  // Module might not be loaded yet, use empty array
  requestHistory = [];
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const search = searchParams.get('search');
    
    let filteredHistory = requestHistory;
    
    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      filteredHistory = requestHistory.filter(item => 
        item.request.name?.toLowerCase().includes(searchLower) ||
        item.request.url.toLowerCase().includes(searchLower) ||
        item.request.method.toLowerCase().includes(searchLower)
      );
    }
    
    const total = filteredHistory.length;
    const startIndex = (page - 1) * limit;
    const items = filteredHistory.slice(startIndex, startIndex + limit);
    
    const response: GetHistoryResponse = {
      items,
      total,
      page,
      limit,
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error getting history:', error);
    return NextResponse.json(
      { 
        error: 'Failed to get history',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    requestHistory.length = 0; // Clear the array
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error clearing history:', error);
    return NextResponse.json(
      { 
        error: 'Failed to clear history',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
