import { useState } from "react";
import { Send, Plus, Trash2, History, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { RestRequest, HttpMethod } from "@shared/api";
import { cn } from "@/lib/utils";

interface RequestBuilderProps {
  request: RestRequest;
  onRequestChange: (request: RestRequest) => void;
  onExecute: (request: RestRequest) => void;
  isLoading: boolean;
  onToggleHistory: () => void;
  isHistoryOpen: boolean;
}

const methods: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];

export function RequestBuilder({
  request,
  onRequestChange,
  onExecute,
  isLoading,
  onToggleHistory,
  isHistoryOpen
}: RequestBuilderProps) {
  const [activeTab, setActiveTab] = useState("headers");

  const updateRequest = (updates: Partial<RestRequest>) => {
    onRequestChange({ ...request, ...updates });
  };

  const addHeader = () => {
    const newHeaders = [...request.headers, { key: '', value: '', enabled: true }];
    updateRequest({ headers: newHeaders });
  };

  const updateHeader = (index: number, field: 'key' | 'value' | 'enabled', value: string | boolean) => {
    const newHeaders = [...request.headers];
    newHeaders[index] = { ...newHeaders[index], [field]: value };
    updateRequest({ headers: newHeaders });
  };

  const removeHeader = (index: number) => {
    const newHeaders = request.headers.filter((_, i) => i !== index);
    updateRequest({ headers: newHeaders });
  };

  const addParam = () => {
    const newParams = [...request.params, { key: '', value: '', enabled: true }];
    updateRequest({ params: newParams });
  };

  const updateParam = (index: number, field: 'key' | 'value' | 'enabled', value: string | boolean) => {
    const newParams = [...request.params];
    newParams[index] = { ...newParams[index], [field]: value };
    updateRequest({ params: newParams });
  };

  const removeParam = (index: number) => {
    const newParams = request.params.filter((_, i) => i !== index);
    updateRequest({ params: newParams });
  };

  const handleExecute = () => {
    if (!request.url.trim() || isLoading) return;
    onExecute(request);
  };

  const getMethodColor = (method: HttpMethod) => {
    switch (method) {
      case 'GET': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'POST': return 'text-green-600 bg-green-50 border-green-200';
      case 'PUT': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'DELETE': return 'text-red-600 bg-red-50 border-red-200';
      case 'PATCH': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Request Line */}
      <div className="p-4 border-b">
        <div className="flex items-center gap-2 mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleHistory}
            className="shrink-0"
          >
            <History className="h-4 w-4 mr-2" />
            {isHistoryOpen ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          </Button>
          <div className="text-sm font-medium">Request Builder</div>
        </div>
        
        <div className="flex gap-2">
          <Select
            value={request.method}
            onValueChange={(value) => updateRequest({ method: value as HttpMethod })}
          >
            <SelectTrigger className={cn("w-32 font-mono font-medium", getMethodColor(request.method))}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {methods.map((method) => (
                <SelectItem key={method} value={method}>
                  <span className={cn("font-mono font-medium", getMethodColor(method).split(' ')[0])}>
                    {method}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Input
            value={request.url}
            onChange={(e) => updateRequest({ url: e.target.value })}
            placeholder="Enter request URL"
            className="flex-1 font-mono"
          />
          
          <Button
            onClick={handleExecute}
            disabled={!request.url.trim() || isLoading}
            className="shrink-0"
          >
            <Send className="h-4 w-4 mr-2" />
            {isLoading ? 'Sending...' : 'Send'}
          </Button>
        </div>
      </div>

      {/* Request Details */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <div className="px-4 pt-2">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="params">Params</TabsTrigger>
              <TabsTrigger value="headers">Headers</TabsTrigger>
              <TabsTrigger value="body">Body</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-auto">
            <TabsContent value="params" className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Query Parameters</Label>
                <Button variant="ghost" size="sm" onClick={addParam}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              {request.params.map((param, index) => (
                <Card key={index} className="p-3">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={param.enabled}
                      onCheckedChange={(checked) => updateParam(index, 'enabled', checked)}
                    />
                    <Input
                      value={param.key}
                      onChange={(e) => updateParam(index, 'key', e.target.value)}
                      placeholder="Key"
                      className="flex-1"
                    />
                    <Input
                      value={param.value}
                      onChange={(e) => updateParam(index, 'value', e.target.value)}
                      placeholder="Value"
                      className="flex-1"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeParam(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="headers" className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Headers</Label>
                <Button variant="ghost" size="sm" onClick={addHeader}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              {request.headers.map((header, index) => (
                <Card key={index} className="p-3">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={header.enabled}
                      onCheckedChange={(checked) => updateHeader(index, 'enabled', checked)}
                    />
                    <Input
                      value={header.key}
                      onChange={(e) => updateHeader(index, 'key', e.target.value)}
                      placeholder="Header"
                      className="flex-1"
                    />
                    <Input
                      value={header.value}
                      onChange={(e) => updateHeader(index, 'value', e.target.value)}
                      placeholder="Value"
                      className="flex-1"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeHeader(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="body" className="p-4 space-y-4">
              <div>
                <Label className="text-sm font-medium">Body Type</Label>
                <Select
                  value={request.bodyType}
                  onValueChange={(value) => updateRequest({ bodyType: value as any })}
                >
                  <SelectTrigger className="w-48 mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="form-data">Form Data</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {request.bodyType !== 'none' && (
                <div>
                  <Label className="text-sm font-medium">Request Body</Label>
                  <Textarea
                    value={request.body || ''}
                    onChange={(e) => updateRequest({ body: e.target.value })}
                    placeholder={request.bodyType === 'json' ? '{\n  "key": "value"\n}' : 'Enter request body...'}
                    className="mt-2 font-mono text-sm min-h-48"
                  />
                </div>
              )}
            </TabsContent>

            <TabsContent value="settings" className="p-4 space-y-4">
              <div>
                <Label className="text-sm font-medium">Request Settings</Label>
                <Separator className="mt-2 mb-4" />
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm">Request Name</Label>
                    <Input
                      value={request.name || ''}
                      onChange={(e) => updateRequest({ name: e.target.value })}
                      placeholder="Optional request name"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
