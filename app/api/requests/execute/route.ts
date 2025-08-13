import { NextRequest, NextResponse } from "next/server";
import { 
  ExecuteRequestBody, 
  ExecuteRequestResponse, 
  RequestHistoryItem,
  RestRequest,
  RestResponse
} from "@/shared/api";

// In-memory storage for demo purposes
// In production, this would be replaced with a proper database
let requestHistory: RequestHistoryItem[] = [];
let idCounter = 1;

export async function POST(req: NextRequest) {
  try {
    const { request, saveToHistory = true } = await req.json() as ExecuteRequestBody;
    
    const startTime = Date.now();
    
    // Build the URL with query parameters
    const url = new URL(request.url);
    request.params
      .filter(p => p.enabled && p.key)
      .forEach(p => url.searchParams.append(p.key, p.value));
    
    // Build headers
    const headers: Record<string, string> = {};
    request.headers
      .filter(h => h.enabled && h.key)
      .forEach(h => headers[h.key] = h.value);
    
    // Prepare request options
    const fetchOptions: RequestInit = {
      method: request.method,
      headers,
    };
    
    // Add body for non-GET requests
    if (request.method !== 'GET' && request.body) {
      if (request.bodyType === 'json') {
        fetchOptions.body = request.body;
        headers['Content-Type'] = headers['Content-Type'] || 'application/json';
      } else {
        fetchOptions.body = request.body;
      }
    }
    
    let response: Response;
    let responseData: any;
    let error: Error | null = null;
    
    try {
      response = await fetch(url.toString(), fetchOptions);
      const responseText = await response.text();
      
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = responseText;
      }
    } catch (fetchError) {
      error = fetchError as Error;
      // Create a mock response for network errors
      response = {
        status: 0,
        statusText: 'Network Error',
        headers: new Headers(),
      } as Response;
      responseData = { error: error.message };
    }
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    // Create response object
    const restResponse: RestResponse = {
      status: response.status,
      statusText: response.statusText || (error ? 'Network Error' : 'OK'),
      headers: Object.fromEntries(response.headers?.entries() || []),
      data: responseData,
      duration,
      size: JSON.stringify(responseData).length,
    };
    
    let historyItem: RequestHistoryItem | undefined;
    
    // Save to history if requested
    if (saveToHistory) {
      historyItem = {
        id: (idCounter++).toString(),
        request: {
          ...request,
          timestamp: new Date().toISOString(),
        },
        response: restResponse,
        timestamp: new Date().toISOString(),
        success: !error && response.status >= 200 && response.status < 300,
      };
      
      requestHistory.unshift(historyItem);
      
      // Keep only last 1000 requests
      if (requestHistory.length > 1000) {
        requestHistory = requestHistory.slice(0, 1000);
      }
    }
    
    const result: ExecuteRequestResponse = {
      response: restResponse,
      historyItem,
    };
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error executing request:', error);
    return NextResponse.json(
      { 
        error: 'Failed to execute request',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// Export the history for other routes to access
export { requestHistory };
