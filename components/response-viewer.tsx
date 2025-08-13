import { useState } from "react";
import { Copy, Download, CheckCircle, XCircle, Clock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RestResponse } from "@shared/api";
import { cn } from "@/lib/utils";

interface ResponseViewerProps {
  response: RestResponse | null;
  isLoading: boolean;
}

export function ResponseViewer({ response, isLoading }: ResponseViewerProps) {
  const [activeTab, setActiveTab] = useState("body");

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const getStatusColor = (status: number) => {
    if (status === 0) return 'bg-gray-100 text-gray-800 border-gray-300';
    if (status >= 200 && status < 300) return 'bg-green-100 text-green-800 border-green-300';
    if (status >= 300 && status < 400) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    if (status >= 400 && status < 500) return 'bg-orange-100 text-orange-800 border-orange-300';
    if (status >= 500) return 'bg-red-100 text-red-800 border-red-300';
    return 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const downloadResponse = () => {
    if (!response) return;
    
    const content = typeof response.data === 'string' 
      ? response.data 
      : JSON.stringify(response.data, null, 2);
    
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'response.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatJson = (data: any) => {
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full bg-card flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Sending request...</p>
        </div>
      </div>
    );
  }

  if (!response) {
    return (
      <div className="h-full bg-card flex items-center justify-center">
        <div className="text-center">
          <Zap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg font-medium text-muted-foreground">Ready to send a request</p>
          <p className="text-sm text-muted-foreground">Enter a URL and click Send to see the response</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Response Status */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {response.status === 0 ? (
              <XCircle className="h-5 w-5 text-destructive" />
            ) : response.status >= 200 && response.status < 300 ? (
              <CheckCircle className="h-5 w-5 text-success" />
            ) : (
              <XCircle className="h-5 w-5 text-destructive" />
            )}
            <span className="text-sm font-medium">Response</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => copyToClipboard(formatJson(response.data))}>
              <Copy className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={downloadResponse}>
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <Badge className={cn("border", getStatusColor(response.status))}>
            {response.status} {response.statusText}
          </Badge>
          
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            {formatDuration(response.duration)}
          </div>
          
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <span>Size:</span>
            {formatBytes(response.size)}
          </div>
        </div>
      </div>

      {/* Response Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <div className="px-4 pt-2">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="body">Response</TabsTrigger>
              <TabsTrigger value="headers">Headers</TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-auto">
            <TabsContent value="body" className="p-4 h-full">
              <div className="h-full">
                <Label className="text-sm font-medium">Response Body</Label>
                <Card className="mt-2 h-[calc(100%-2rem)]">
                  <pre className="p-4 text-sm font-mono overflow-auto h-full whitespace-pre-wrap break-words">
                    {formatJson(response.data)}
                  </pre>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="headers" className="p-4 space-y-3">
              <Label className="text-sm font-medium">Response Headers</Label>
              
              {Object.entries(response.headers).length === 0 ? (
                <Card className="p-4">
                  <p className="text-sm text-muted-foreground">No headers in response</p>
                </Card>
              ) : (
                <div className="space-y-2">
                  {Object.entries(response.headers).map(([key, value]) => (
                    <Card key={key} className="p-3">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="font-mono text-sm font-medium truncate">{key}</div>
                          <div className="font-mono text-sm text-muted-foreground break-all">{value}</div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(`${key}: ${value}`)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
