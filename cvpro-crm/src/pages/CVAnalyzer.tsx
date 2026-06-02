import { useAnalyzeCV } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useState } from "react";
import { Sparkles, FileText, CheckCircle, AlertCircle, TrendingUp } from "lucide-react";

export default function CVAnalyzer() {
  const [cvText, setCvText] = useState("");
  const { mutate: analyzeCV, isPending, data: result } = useAnalyzeCV();

  const handleAnalyze = () => {
    if (!cvText.trim()) return;
    analyzeCV({ data: { text: cvText } });
  };

  return (
    <div className="p-8 space-y-6 flex-1 overflow-auto flex flex-col lg:flex-row gap-8">
      <div className="flex-1 space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI CV Analyzer</h1>
          <p className="text-muted-foreground">Evaluate candidate CVs for Gulf market fit and generate personalized offers.</p>
        </div>
        
        <Card className="bg-card border-border flex-1 h-[calc(100vh-12rem)] flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              CV Content
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-4">
            <Textarea
              placeholder="Paste CV content here..."
              className="flex-1 resize-none bg-sidebar border-border font-mono text-sm leading-relaxed"
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
            />
            <Button 
              onClick={handleAnalyze} 
              disabled={isPending || !cvText.trim()}
              className="w-full h-12 text-md font-bold bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isPending ? (
                <>Analyzing CV...</>
              ) : (
                <><Sparkles className="mr-2 h-5 w-5" /> Analyze CV</>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="w-full lg:w-[500px] flex flex-col space-y-6">
        {!result ? (
          <div className="flex-1 border border-dashed border-border rounded-xl flex items-center justify-center bg-sidebar/30 text-muted-foreground p-8 text-center">
            Paste a CV and click Analyze to generate insights, scores, and a personalized sales pitch.
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="bg-card border-border overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <TrendingUp className="w-24 h-24" />
              </div>
              <CardHeader className="pb-2">
                <CardTitle>Overall Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-4">
                  <div className="text-6xl font-black text-primary">{result.score}</div>
                  <div className="text-sm text-muted-foreground mb-2">/ 100</div>
                </div>
                <Progress value={result.score} className="h-2 mt-4 bg-sidebar" />
                {result.gulfMarketFit && (
                  <div className="mt-4 flex justify-between text-sm">
                    <span className="text-muted-foreground">Gulf Market Fit</span>
                    <span className="font-bold text-secondary">{result.gulfMarketFit}%</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="py-3 px-4 bg-sidebar/50 border-b border-border">
                <CardTitle className="text-sm font-medium">Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                {Object.entries(result.breakdown).map(([key, value]) => (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="capitalize text-muted-foreground">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <span className="font-medium">{value}/100</span>
                    </div>
                    <Progress value={Number(value)} className="h-1.5 bg-sidebar" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary/20">
              <CardHeader className="py-3 px-4 border-b border-primary/10">
                <CardTitle className="text-sm font-medium flex items-center gap-2 text-primary">
                  <Sparkles className="w-4 h-4" /> AI Sales Pitch
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 text-sm leading-relaxed text-foreground">
                {result.salesPitch}
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardHeader className="py-3 px-4 bg-sidebar/50 border-b border-border">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-destructive" /> Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <ul className="space-y-2">
                  {result.suggestions?.map((s, i) => (
                    <li key={i} className="flex gap-2 text-sm text-muted-foreground items-start">
                      <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5 shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
