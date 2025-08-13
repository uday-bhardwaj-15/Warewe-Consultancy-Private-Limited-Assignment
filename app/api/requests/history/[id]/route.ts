import { NextRequest, NextResponse } from "next/server";

// Import the shared history storage
// In production, this would be replaced with a proper database
let requestHistory: any[] = [];

// Import from execute route (shared state)
try {
  const executeModule = require('../../execute/route');
  if (executeModule.requestHistory) {
    requestHistory = executeModule.requestHistory;
  }
} catch (error) {
  // Module might not be loaded yet, use empty array
  requestHistory = [];
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    if (id === 'all') {
      requestHistory.length = 0; // Clear the array
    } else {
      const index = requestHistory.findIndex(item => item.id === id);
      if (index !== -1) {
        requestHistory.splice(index, 1);
      }
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting history:', error);
    return NextResponse.json(
      { 
        error: 'Failed to delete history',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
