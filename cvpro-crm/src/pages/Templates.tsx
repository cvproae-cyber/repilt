import { useListTemplates, useCreateTemplate } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Code2, Globe2, Tag } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Templates() {
  const { data: templates, isLoading, refetch } = useListTemplates();
  const { mutate: createTemplate, isPending } = useCreateTemplate();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    language: "en",
    category: "sales",
    content: "",
  });

  const handleSubmit = () => {
    if (!formData.name || !formData.content) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }

    // Extract variables like {{name}} from content
    const variables = Array.from(formData.content.matchAll(/\{\{([^}]+)\}\}/g)).map(m => m[1]);

    createTemplate({ 
      data: { 
        ...formData,
        variables 
      } 
    }, {
      onSuccess: () => {
        toast({ title: "Template created successfully" });
        setIsDialogOpen(false);
        setFormData({ name: "", language: "en", category: "sales", content: "" });
        refetch();
      }
    });
  };

  return (
    <div className="p-8 space-y-6 flex-1 overflow-hidden flex flex-col bg-background text-foreground">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Message Templates</h1>
          <p className="text-muted-foreground">Manage pre-approved WhatsApp and Instagram templates.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground font-semibold">
              <Plus className="w-4 h-4 mr-2" /> New Template
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create Message Template</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Template Name</label>
                  <Input 
                    placeholder="e.g. cv_offer_ar" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_')})}
                    className="bg-sidebar border-border font-mono text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Language</label>
                  <Select value={formData.language} onValueChange={(v) => setFormData({...formData, language: v})}>
                    <SelectTrigger className="bg-sidebar border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English (en)</SelectItem>
                      <SelectItem value="ar">Arabic (ar)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <Select value={formData.category} onValueChange={(v) => setFormData({...formData, category: v})}>
                  <SelectTrigger className="bg-sidebar border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="sales">Sales</SelectItem>
                    <SelectItem value="support">Support</SelectItem>
                    <SelectItem value="utility">Utility</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Message Content</label>
                <div className="text-xs text-muted-foreground mb-2">Use {'{{variable_name}}'} for dynamic content.</div>
                <Textarea 
                  placeholder="Hi {{name}}, your CV analysis is ready..." 
                  rows={6}
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                  className="bg-sidebar border-border font-mono text-sm"
                  dir={formData.language === 'ar' ? 'rtl' : 'ltr'}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="border-border">Cancel</Button>
              <Button onClick={handleSubmit} disabled={isPending} className="bg-primary text-primary-foreground">
                {isPending ? "Creating..." : "Save Template"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 overflow-y-auto pb-8">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-[250px] w-full bg-card rounded-xl" />
          ))
        ) : templates?.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No templates found. Create your first template.
          </div>
        ) : (
          templates?.map((template) => (
            <Card key={template.id} className="bg-card border-border hover:border-primary/50 transition-colors flex flex-col">
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-base font-mono text-primary flex items-center gap-2">
                      <Code2 className="w-4 h-4" />
                      {template.name}
                    </CardTitle>
                    <CardDescription className="mt-1 flex gap-2">
                      <Badge variant="outline" className="text-[10px] uppercase bg-sidebar">
                        <Globe2 className="w-3 h-3 mr-1 inline" /> {template.language}
                      </Badge>
                      {template.category && (
                        <Badge variant="secondary" className="text-[10px] uppercase">
                          <Tag className="w-3 h-3 mr-1 inline" /> {template.category}
                        </Badge>
                      )}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4 flex-1">
                <div 
                  className="text-sm text-foreground bg-sidebar/50 p-3 rounded-md whitespace-pre-wrap font-mono leading-relaxed"
                  dir={template.language === 'ar' ? 'rtl' : 'ltr'}
                >
                  {template.content.split(/(\{\{[^}]+\}\})/).map((part, i) => {
                    if (part.startsWith('{{') && part.endsWith('}}')) {
                      return <span key={i} className="text-secondary font-bold bg-secondary/10 px-1 rounded">{part}</span>;
                    }
                    return part;
                  })}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
