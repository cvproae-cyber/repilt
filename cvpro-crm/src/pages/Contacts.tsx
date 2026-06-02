import { useGetContactStats, useListContacts, useUpdateContact } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";
import { Search } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Contacts() {
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");
  
  const { data: stats, isLoading: statsLoading } = useGetContactStats();
  const { data: contacts, isLoading: contactsLoading, refetch } = useListContacts({
    search: search || undefined,
    stage: stageFilter !== "all" ? stageFilter : undefined,
  });

  const { mutate: updateContact } = useUpdateContact();
  const { toast } = useToast();

  const handleStageChange = (id: string, newStage: string) => {
    updateContact({ id, data: { stage: newStage } }, {
      onSuccess: () => {
        toast({ title: "Stage updated successfully" });
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to update stage", variant: "destructive" });
      }
    });
  };

  return (
    <div className="p-8 space-y-6 flex-1 overflow-hidden flex flex-col">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Contacts & Pipeline</h1>
        <p className="text-muted-foreground">Manage leads and track conversions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 shrink-0">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Contacts</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-24" /> : (
              <div className="text-2xl font-bold">{stats?.total || 0}</div>
            )}
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-24" /> : (
              <div className="text-2xl font-bold">{((stats?.conversionRate || 0) * 100).toFixed(1)}%</div>
            )}
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">New Today</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-24" /> : (
              <div className="text-2xl font-bold text-primary">{stats?.newToday || 0}</div>
            )}
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">New This Week</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-24" /> : (
              <div className="text-2xl font-bold text-secondary">{stats?.newThisWeek || 0}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4 shrink-0">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search contacts..." 
            className="pl-9 bg-card border-border"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={stageFilter} onValueChange={setStageFilter}>
          <SelectTrigger className="w-[180px] bg-card border-border">
            <SelectValue placeholder="Filter by Stage" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stages</SelectItem>
            <SelectItem value="lead">Lead</SelectItem>
            <SelectItem value="qualified">Qualified</SelectItem>
            <SelectItem value="cv_analyzed">CV Analyzed</SelectItem>
            <SelectItem value="offer_sent">Offer Sent</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="flex-1 overflow-hidden flex flex-col bg-card border-border">
        <div className="overflow-auto flex-1">
          <Table>
            <TableHeader className="bg-sidebar sticky top-0 z-10">
              <TableRow className="hover:bg-transparent border-border">
                <TableHead>Name</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Intent</TableHead>
                <TableHead>Language</TableHead>
                <TableHead>Added</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contactsLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <TableRow key={i} className="border-border">
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-8" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-8" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  </TableRow>
                ))
              ) : contacts?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No contacts found.
                  </TableCell>
                </TableRow>
              ) : (
                contacts?.map((contact) => (
                  <TableRow key={contact.id} className="border-border cursor-pointer hover:bg-sidebar-accent/50 transition-colors">
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span>{contact.name}</span>
                        <span className="text-xs text-muted-foreground">{contact.phone}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {contact.channel === 'whatsapp' ? <FaWhatsapp className="text-[#25D366] text-lg" /> :
                       contact.channel === 'instagram' ? <FaInstagram className="text-pink-500 text-lg" /> :
                       <div className="flex gap-1"><FaWhatsapp className="text-[#25D366]" /><FaInstagram className="text-pink-500" /></div>}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Select value={contact.stage} onValueChange={(val) => handleStageChange(contact.id, val)}>
                        <SelectTrigger className="h-8 w-[140px] text-xs bg-sidebar border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="lead">Lead</SelectItem>
                          <SelectItem value="qualified">Qualified</SelectItem>
                          <SelectItem value="cv_analyzed">CV Analyzed</SelectItem>
                          <SelectItem value="offer_sent">Offer Sent</SelectItem>
                          <SelectItem value="paid">Paid</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="follow_up">Follow Up</SelectItem>
                          <SelectItem value="lost">Lost</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      {contact.buyingIntentScore ? (
                        <Badge variant={contact.buyingIntentScore > 70 ? "default" : contact.buyingIntentScore > 40 ? "secondary" : "outline"}
                               className={contact.buyingIntentScore > 70 ? "bg-primary text-primary-foreground" : ""}>
                          {contact.buyingIntentScore}
                        </Badge>
                      ) : <span className="text-muted-foreground text-xs">-</span>}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="uppercase text-[10px]">{contact.language}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(contact.createdAt).toLocaleDateString()}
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
