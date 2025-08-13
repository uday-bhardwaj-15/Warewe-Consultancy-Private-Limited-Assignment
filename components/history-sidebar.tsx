import { useState, useEffect } from "react";
import { Search, X, Trash2, Clock, CheckCircle, XCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { RequestHistoryItem } from "@shared/api";
import { cn } from "@/lib/utils";

interface HistorySidebarProps {
  items: RequestHistoryItem[];
  onSelectItem: (item: RequestHistoryItem) => void;
  onClose: () => void;
}

export function HistorySidebar({ items, onSelectItem, onClose }: HistorySidebarProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredItems, setFilteredItems] = useState<RequestHistoryItem[]>(items);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  
  const itemsPerPage = 20;
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredItems.slice(startIndex, endIndex);

  useEffect(() => {
    const filtered = items.filter(item => {
      const searchLower = searchTerm.toLowerCase();
      return (
        item.request.name?.toLowerCase().includes(searchLower) ||
        item.request.url.toLowerCase().includes(searchLower) ||
        item.request.method.toLowerCase().includes(searchLower)
      );
    });
    setFilteredItems(filtered);
    setCurrentPage(1);
  }, [searchTerm, items]);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString();
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'POST': return 'text-green-600 bg-green-50 border-green-200';
      case 'PUT': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'DELETE': return 'text-red-600 bg-red-50 border-red-200';
      case 'PATCH': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (item: RequestHistoryItem) => {
    if (!item.response) return <Clock className="h-3 w-3 text-muted-foreground" />;
    if (item.success) return <CheckCircle className="h-3 w-3 text-success" />;
    return <XCircle className="h-3 w-3 text-destructive" />;
  };

  const handleItemClick = (item: RequestHistoryItem) => {
    setSelectedItemId(item.id);
    onSelectItem(item);
  };

  const clearHistory = async () => {
    try {
      await fetch('/api/requests/history/all', { method: 'DELETE' });
      // Items will be updated from parent component
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  };

  const deleteItem = async (itemId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      await fetch(`/api/requests/history/${itemId}`, { method: 'DELETE' });
      // Items will be updated from parent component
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-sidebar border-r">
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-sidebar-foreground">History</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search requests..."
            className="pl-9 bg-sidebar-accent border-sidebar-border"
          />
        </div>
        
        {items.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearHistory}
            className="w-full mt-2 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All
          </Button>
        )}
      </div>

      {/* Items */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-2">
            {currentItems.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  {searchTerm ? 'No matching requests' : 'No requests yet'}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {currentItems.map((item) => (
                  <Card
                    key={item.id}
                    className={cn(
                      "p-3 cursor-pointer transition-colors hover:bg-sidebar-accent",
                      selectedItemId === item.id && "bg-sidebar-accent border-sidebar-primary"
                    )}
                    onClick={() => handleItemClick(item)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={cn("text-xs font-mono", getMethodColor(item.request.method))}>
                            {item.request.method}
                          </Badge>
                          {getStatusIcon(item)}
                          {item.response && (
                            <span className="text-xs text-muted-foreground">
                              {item.response.status}
                            </span>
                          )}
                        </div>
                        
                        <div className="text-sm font-medium text-sidebar-foreground truncate">
                          {item.request.name || 'Untitled Request'}
                        </div>
                        
                        <div className="text-xs text-muted-foreground truncate font-mono">
                          {item.request.url}
                        </div>
                        
                        <div className="text-xs text-muted-foreground mt-1">
                          {formatTime(item.timestamp)}
                        </div>
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 h-6 w-6 p-0"
                        onClick={(e) => deleteItem(item.id, e)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="border-t border-sidebar-border p-3">
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              {startIndex + 1}-{Math.min(endIndex, filteredItems.length)} of {filteredItems.length}
            </div>
            
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="h-7 w-7 p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <span className="text-xs text-muted-foreground px-2">
                {currentPage} / {totalPages}
              </span>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="h-7 w-7 p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
