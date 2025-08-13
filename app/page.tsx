"use client";

import { useState, useEffect } from "react";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { RequestBuilder } from "@/components/request-builder";
import { ResponseViewer } from "@/components/response-viewer";
import { HistorySidebar } from "@/components/history-sidebar";
import { Header } from "@/components/header";
import { RestRequest, RestResponse, RequestHistoryItem } from "@/shared/api";

const defaultRequest: RestRequest = {
  method: 'GET',
  url: 'https://jsonplaceholder.typicode.com/posts/1',
  headers: [
    { key: 'Content-Type', value: 'application/json', enabled: true },
    { key: '', value: '', enabled: false }
  ],
  params: [
    { key: '', value: '', enabled: false }
  ],
  body: '',
  bodyType: 'none'
};

export default function HomePage() {
  const [currentRequest, setCurrentRequest] = useState<RestRequest>(defaultRequest);
  const [currentResponse, setCurrentResponse] = useState<RestResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [historyItems, setHistoryItems] = useState<RequestHistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(true);

  const executeRequest = async (request: RestRequest, saveToHistory = true) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/requests/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ request, saveToHistory }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      setCurrentResponse(result.response);
      
      if (result.historyItem && saveToHistory) {
        setHistoryItems(prev => [result.historyItem, ...prev]);
      }
    } catch (error) {
      console.error('Failed to execute request:', error);
      setCurrentResponse({
        status: 0,
        statusText: 'Network Error',
        headers: {},
        data: { error: error instanceof Error ? error.message : 'Unknown error' },
        duration: 0,
        size: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadHistoryItem = (item: RequestHistoryItem) => {
    setCurrentRequest(item.request);
    setCurrentResponse(item.response || null);
  };

  useEffect(() => {
    // Load initial history
    const loadHistory = async () => {
      try {
        const response = await fetch('/api/requests/history?limit=50');
        if (response.ok) {
          const data = await response.json();
          setHistoryItems(data.items);
        }
      } catch (error) {
        console.error('Failed to load history:', error);
      }
    };
    loadHistory();
  }, []);

  return (
    <div className="h-screen flex flex-col bg-background">
      <Header />
      
      <div className="flex-1 flex overflow-hidden">
        <ResizablePanelGroup direction="horizontal" className="flex-1">
          {isHistoryOpen && (
            <>
              <ResizablePanel defaultSize={20} minSize={15} maxSize={35}>
                <HistorySidebar
                  items={historyItems}
                  onSelectItem={loadHistoryItem}
                  onClose={() => setIsHistoryOpen(false)}
                />
              </ResizablePanel>
              <ResizableHandle />
            </>
          )}
          
          <ResizablePanel defaultSize={isHistoryOpen ? 80 : 100}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={50} minSize={30}>
                <RequestBuilder
                  request={currentRequest}
                  onRequestChange={setCurrentRequest}
                  onExecute={executeRequest}
                  isLoading={isLoading}
                  onToggleHistory={() => setIsHistoryOpen(!isHistoryOpen)}
                  isHistoryOpen={isHistoryOpen}
                />
              </ResizablePanel>
              
              <ResizableHandle />
              
              <ResizablePanel defaultSize={50} minSize={30}>
                <ResponseViewer
                  response={currentResponse}
                  isLoading={isLoading}
                />
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
