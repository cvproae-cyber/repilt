import { useListBroadcasts, useCreateBroadcast, useListTemplates } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { Plus, Megaphone, CheckCircle2, Clock, XCircle, Users } from "lucide-react";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";

export default function Broadcasts() {
  const { data: broadcasts, isLoading, refetch } = useListBroadcasts();
  const { data: templates } = useListTemplates();
  const { mutate: createBroadcast, isPending } = useCreateBroadcast();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    channel: "whatsapp",
    message: "",
    templateId: "",
  });

  const handleSubmit = () => {
    if (!formData.name || !formData.message) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }

    createBroadcast({ data: formData }, {
      onSuccess: () => {
        toast({ title: "Broadcast created successfully" });
        setIsDialogOpen(false);
        setFormData({ name: "", channel: "whatsapp", message: "", templateId: "" });
        refetch();
      }
    });
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'sent': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'sending': return <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />;
      case 'scheduled': return <Clock className="w-4 h-4 text-secondary" />;
      case 'failed': return <XCircle className="w-4 h-4 text-destructive" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="p-8 space-y-6 flex-1 overflow-hidden flex flex-col">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Broadcast Campaigns</h1>
          <p className="text-muted-foreground">Mass messaging and automated outreach.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground font-semibold">
              <Plus className="w-4 h-4 mr-2" /> New Broadcast
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create Broadcast Campaign</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Campaign Name</label>
                <Input 
                  placeholder="e.g. Eid Discount 2025" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="bg-sidebar border-border"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Channel</label>
                <Select value={formData.channel} onValueChange={(v) => setFormData({...formData, channel: v})}>
                  <SelectTrigger className="bg-sidebar border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    <SelectItem value="instagram">Instagram</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Template (Optional)</label>
                <Select value={formData.templateId} onValueChange={(v) => setFormData({...formData, templateId: v})}>
                  <SelectTrigger className="bg-sidebar border-border">
                    <SelectValue placeholder="Select a template..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (Custom Message)</SelectItem>
                    {templates?.map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Message Content</label>
                <Textarea 
                  placeholder="Type your message here..." 
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  className="bg-sidebar border-border"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="border-border">Cancel</Button>
              <Button onClick={handleSubmit} disabled={isPending} className="bg-primary text-primary-foreground">
                {isPending ? "Creating..." : "Create Broadcast"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Sent</CardTitle>
            <Megaphone className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{broadcasts?.reduce((acc, b) => acc + (b.sentCount || 0), 0) || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Delivery Rate</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {broadcasts?.length ? Math.round(
                (broadcasts.reduce((acc, b) => acc + (b.deliveredCount || 0), 0) / 
                 Math.max(broadcasts.reduce((acc, b) => acc + (b.sentCount || 0), 1), 1)) * 100
              ) : 0}%
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Read Rate</CardTitle>
            <Users className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
               {broadcasts?.length ? Math.round(
                (broadcasts.reduce((acc, b) => acc + (b.readCount || 0), 0) / 
                 Math.max(broadcasts.reduce((acc, b) => acc + (b.deliveredCount || 0), 1), 1)) * 100
              ) : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="flex-1 overflow-hidden flex flex-col bg-card border-border">
        <div className="overflow-auto flex-1">
          <Table>
            <TableHeader className="bg-sidebar sticky top-0 z-10">
              <TableRow className="hover:bg-transparent border-border">
                <TableHead>Campaign Name</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Sent</TableHead>
                <TableHead className="text-right">Delivered</TableHead>
                <TableHead className="text-right">Read</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(4).fill(0).map((_, i) => (
                  <TableRow key={i} className="border-border">
                    <TableCell><div className="h-5 w-32 bg-sidebar rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-5 w-8 bg-sidebar rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-5 w-20 bg-sidebar rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-5 w-12 bg-sidebar rounded animate-pulse ml-auto" /></TableCell>
                    <TableCell><div className="h-5 w-12 bg-sidebar rounded animate-pulse ml-auto" /></TableCell>
                    <TableCell><div className="h-5 w-12 bg-sidebar rounded animate-pulse ml-auto" /></TableCell>
                    <TableCell><div className="h-5 w-24 bg-sidebar rounded animate-pulse" /></TableCell>
                  </TableRow>
                ))
              ) : broadcasts?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    No broadcast campaigns found. Create one to get started.
                  </TableCell>
                </TableRow>
              ) : (
                broadcasts?.map((b) => (
                  <TableRow key={b.id} className="border-border hover:bg-sidebar-accent/50 transition-colors">
                    <TableCell className="font-medium text-foreground">{b.name}</TableCell>
                    <TableCell>
                      {b.channel === 'whatsapp' ? <FaWhatsapp className="text-[#25D366] text-lg" /> :
                       b.channel === 'instagram' ? <FaInstagram className="text-pink-500 text-lg" /> :
                       <div className="flex gap-1"><FaWhatsapp className="text-[#25D366]" /><FaInstagram className="text-pink-500" /></div>}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(b.status)}
                        <span className="capitalize text-sm">{b.status}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">{b.sentCount || 0}</TableCell>
                    <TableCell className="text-right font-medium text-green-500">{b.deliveredCount || 0}</TableCell>
                    <TableCell className="text-right font-medium text-secondary">{b.readCount || 0}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(b.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
