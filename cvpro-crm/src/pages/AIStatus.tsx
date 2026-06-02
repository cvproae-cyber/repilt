import { useGetGeminiStatus } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Cpu, KeyRound, AlertTriangle, CheckCircle, RefreshCcw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function AIStatus() {
  const { data, isLoading } = useGetGeminiStatus();

  return (
    <div className="p-8 space-y-8 flex-1 overflow-auto bg-background text-foreground">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI & Gemini Status</h1>
        <p className="text-muted-foreground">Monitor API key rotation and AI system health.</p>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-32 w-full bg-card" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array(5).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full bg-card" />
            ))}
          </div>
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-card border-border">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-4 bg-primary/10 rounded-full">
                  <Cpu className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total API Requests</p>
                  <h3 className="text-3xl font-bold">{data.totalRequests.toLocaleString()}</h3>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-4 bg-secondary/10 rounded-full">
                  <RefreshCcw className="h-8 w-8 text-secondary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Requests Today</p>
                  <h3 className="text-3xl font-bold">{data.requestsToday?.toLocaleString() || 0}</h3>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-4 bg-sidebar rounded-full border border-border">
                  <KeyRound className="h-8 w-8 text-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Key Index</p>
                  <h3 className="text-3xl font-bold">#{data.currentKeyIndex + 1}</h3>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Key Rotation Pool</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.keys.map((key) => {
                const isCurrent = key.index === data.currentKeyIndex;
                return (
                  <Card 
                    key={key.index} 
                    className={`bg-card border-border relative overflow-hidden transition-all ${
                      isCurrent ? 'ring-2 ring-primary border-transparent' : ''
                    }`}
                  >
                    {isCurrent && (
                      <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 rounded-bl-lg">
                        ACTIVE
                      </div>
                    )}
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <KeyRound className="h-4 w-4 text-muted-foreground" />
                        Gemini API Key #{key.index + 1}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between items-center">
                        <Badge variant={key.isActive ? "default" : "destructive"} className={key.isActive ? "bg-green-500/20 text-green-400 hover:bg-green-500/30" : ""}>
                          {key.isActive ? (
                            <span className="flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Operational</span>
                          ) : (
                            <span className="flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Exhausted</span>
                          )}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          Errors: <span className={key.errorCount && key.errorCount > 0 ? "text-destructive font-bold" : ""}>{key.errorCount || 0}</span>
                        </span>
                      </div>
                      
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Usage Quota</span>
                          <span className="font-medium text-foreground">{key.requestCount} / 1500 RPM</span>
                        </div>
                        <Progress value={(key.requestCount / 1500) * 100} className="h-2 bg-sidebar" />
                      </div>
                      
                      {key.lastUsed && (
                        <p className="text-xs text-muted-foreground">
                          Last used: {new Date(key.lastUsed).toLocaleTimeString()}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <div className="text-center p-12 text-muted-foreground">No Gemini status data available.</div>
      )}
    </div>
  );
}
