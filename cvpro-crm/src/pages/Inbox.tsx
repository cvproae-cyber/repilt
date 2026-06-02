import { 
  useListConversations, 
  useGetConversation, 
  useListMessages,
  useSendMessage,
  useUpdateConversation,
  useGetContact
} from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { 
  Search, Bot, User, Send, MessageSquare,
  MoreVertical, CheckCircle, Tag, Phone, Globe, Info
} from "lucide-react";
import { FaWhatsapp as FaWa, FaInstagram as FaIg } from "react-icons/fa";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useRealtimeInbox } from "@/hooks/useRealtimeInbox";

export default function Inbox() {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { isAITyping } = useRealtimeInbox(selectedId);

  const { data: conversations, isLoading: listLoading } = useListConversations();
  
  const { data: conversation, isLoading: convLoading, refetch: refetchConv } = useGetConversation(selectedId!, {
    query: { enabled: !!selectedId, queryKey: ['conversation', selectedId] }
  });

  const { data: messages, isLoading: msgLoading, refetch: refetchMsgs } = useListMessages(selectedId!, {
    query: { enabled: !!selectedId, queryKey: ['messages', selectedId] }
  });

  const { data: contact } = useGetContact(conversation?.contactId!, {
    query: { enabled: !!conversation?.contactId, queryKey: ['contact', conversation?.contactId] }
  });

  const { mutate: sendMessage, isPending: sending } = useSendMessage();
  const { mutate: updateConv } = useUpdateConversation();

  const filteredConversations = conversations?.filter(c => 
    c.contactName.toLowerCase().includes(search.toLowerCase()) ||
    c.contactPhone?.includes(search)
  ) || [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isAITyping]);

  const handleSend = () => {
    if (!messageText.trim() || !selectedId) return;
    
    sendMessage({ 
      id: selectedId, 
      data: { content: messageText, type: "text" } 
    }, {
      onSuccess: () => {
        setMessageText("");
        refetchMsgs();
      },
      onError: () => toast({ title: "Failed to send message", variant: "destructive" })
    });
  };

  const toggleAI = () => {
    if (!selectedId || !conversation) return;
    const newAiState = !conversation.aiEnabled;
    updateConv({
      id: selectedId,
      data: { aiEnabled: newAiState }
    }, {
      onSuccess: () => {
        toast({ title: newAiState ? "AI Agent Activated" : "Human Takeover Active" });
        refetchConv();
      }
    });
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-background text-foreground">
      
      {/* Left Sidebar - Conversation List */}
      <div className="w-[380px] flex flex-col border-r border-border bg-card shrink-0">
        <div className="p-4 border-b border-border space-y-4">
          <h2 className="font-bold text-xl tracking-tight">Inbox</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search conversations..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-sidebar border-border"
            />
          </div>
        </div>
        
        <ScrollArea className="flex-1">
          {listLoading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="p-4 border-b border-border space-y-3">
                <div className="flex justify-between"><Skeleton className="h-5 w-24" /><Skeleton className="h-4 w-8" /></div>
                <Skeleton className="h-4 w-full" />
              </div>
            ))
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">No conversations found.</div>
          ) : (
            filteredConversations.map(conv => (
              <div 
                key={conv.id} 
                onClick={() => setSelectedId(conv.id)}
                className={cn(
                  "p-4 border-b border-border cursor-pointer hover:bg-sidebar transition-colors",
                  selectedId === conv.id ? "bg-sidebar border-l-4 border-l-primary" : "border-l-4 border-l-transparent"
                )}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-semibold text-sm truncate pr-2">{conv.contactName}</span>
                  <div className="flex gap-1 shrink-0">
                    {conv.aiEnabled ? (
                      <Badge variant="secondary" className="bg-primary/20 text-primary hover:bg-primary/20 text-[9px] px-1 h-4">AI</Badge>
                    ) : (
                      <Badge variant="outline" className="text-[9px] px-1 h-4">HUMAN</Badge>
                    )}
                    {conv.channel === 'whatsapp' ? <FaWa className="text-[#25D366]" /> : <FaIg className="text-pink-500" />}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">{conv.lastMessagePreview || "No messages"}</p>
                <div className="mt-2 flex justify-between items-center text-[10px] text-muted-foreground">
                  <span className="capitalize">{conv.status}</span>
                  {conv.unreadCount ? (
                    <span className="bg-secondary text-secondary-foreground rounded-full w-4 h-4 flex items-center justify-center font-bold">
                      {conv.unreadCount}
                    </span>
                  ) : conv.lastMessageAt ? (
                    <span>{new Date(conv.lastMessageAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </ScrollArea>
      </div>

      {/* Center - Chat Area */}
      <div className="flex-1 flex flex-col bg-sidebar/30">
        {selectedId ? (
          <>
            {/* Chat Header */}
            <div className="h-16 px-6 border-b border-border flex items-center justify-between bg-card shrink-0">
              {convLoading ? <Skeleton className="h-6 w-48" /> : (
                <div className="flex items-center gap-3">
                  <div className="font-semibold text-lg flex items-center gap-2">
                    {conversation?.contactName}
                    {conversation?.channel === 'whatsapp' ? <FaWa className="text-[#25D366]" /> : <FaIg className="text-pink-500" />}
                  </div>
                  <Badge variant="outline" className="capitalize">{conversation?.status}</Badge>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Button 
                  variant={conversation?.aiEnabled ? "outline" : "default"} 
                  size="sm"
                  onClick={toggleAI}
                  className={!conversation?.aiEnabled ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border-primary text-primary hover:bg-primary/10"}
                >
                  {conversation?.aiEnabled ? (
                    <><User className="w-4 h-4 mr-2" /> Take Over (Human)</>
                  ) : (
                    <><Bot className="w-4 h-4 mr-2" /> Release to AI</>
                  )}
                </Button>
                <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
              {msgLoading ? (
                <div className="space-y-4 flex flex-col">
                  <Skeleton className="h-16 w-[60%] rounded-2xl rounded-tl-sm self-start" />
                  <Skeleton className="h-16 w-[60%] rounded-2xl rounded-tr-sm self-end" />
                </div>
              ) : messages?.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground">No messages in this conversation.</div>
              ) : (
                messages?.map((msg, i) => {
                  const isOutbound = msg.direction === 'outbound';
                  return (
                    <div key={msg.id} className={cn("flex flex-col max-w-[75%]", isOutbound ? "self-end items-end ml-auto" : "self-start items-start")}>
                      <div className={cn(
                        "p-3 rounded-2xl text-sm relative group",
                        isOutbound 
                          ? "bg-primary text-primary-foreground rounded-tr-sm" 
                          : "bg-card border border-border text-card-foreground rounded-tl-sm"
                      )}>
                        {msg.content}
                        
                        {/* Status for outbound */}
                        {isOutbound && (
                          <div className="text-[10px] opacity-70 mt-1 flex justify-end items-center gap-1">
                            {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            {msg.status === 'read' ? <CheckCircle className="w-3 h-3 text-secondary" /> : 
                             msg.status === 'delivered' ? <CheckCircle className="w-3 h-3" /> : null}
                          </div>
                        )}
                        {/* Time for inbound */}
                        {!isOutbound && (
                          <div className="text-[10px] text-muted-foreground mt-1 flex justify-start">
                            {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                        )}
                      </div>
                      {/* Sender label */}
                      <span className="text-[10px] text-muted-foreground mt-1 px-1 flex items-center gap-1">
                        {isOutbound ? (msg.isAI ? <><Bot className="w-3 h-3"/> AI Agent</> : <><User className="w-3 h-3"/> Human Agent</>) : conversation?.contactName}
                      </span>
                    </div>
                  );
                })
              )}

              {/* AI Typing Indicator */}
              {isAITyping && (
                <div className="flex flex-col max-w-[75%] self-start items-start">
                  <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-card border border-border flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-2 h-2 rounded-full bg-primary animate-bounce" />
                  </div>
                  <span className="text-[10px] text-muted-foreground mt-1 px-1 flex items-center gap-1">
                    <Bot className="w-3 h-3" /> Sarah is typing…
                  </span>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-card border-t border-border">
              <div className="relative flex items-end gap-2">
                <Textarea 
                  placeholder={conversation?.aiEnabled ? "Take over to send a message..." : "Type your message..."}
                  className="min-h-[80px] max-h-[160px] resize-none bg-sidebar border-border pr-12"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  disabled={conversation?.aiEnabled}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                />
                <Button 
                  size="icon" 
                  className="absolute right-3 bottom-3 h-8 w-8 bg-primary hover:bg-primary/90 text-primary-foreground"
                  onClick={handleSend}
                  disabled={!messageText.trim() || sending || conversation?.aiEnabled}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              {conversation?.aiEnabled && (
                <div className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <Info className="w-3 h-3" /> AI is currently handling this conversation. Take over to send manual messages.
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-4">
            <MessageSquare className="w-16 h-16 opacity-20" />
            <p>Select a conversation to view</p>
          </div>
        )}
      </div>

      {/* Right Sidebar - Contact Info */}
      {selectedId && (
        <div className="w-[300px] border-l border-border bg-card shrink-0 flex flex-col">
          <div className="p-4 border-b border-border">
            <h3 className="font-semibold text-lg">Contact Details</h3>
          </div>
          
          <ScrollArea className="flex-1 p-4">
            {convLoading ? (
              <div className="space-y-6">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-48 w-full" />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-20 h-20 bg-primary/20 rounded-full mx-auto flex items-center justify-center text-primary text-2xl font-bold">
                    {contact?.name?.substring(0,2).toUpperCase() || "U"}
                  </div>
                  <h2 className="font-bold text-xl">{contact?.name}</h2>
                  <div className="flex justify-center gap-2">
                    <Badge className="bg-secondary text-secondary-foreground">{contact?.stage?.replace('_', ' ')}</Badge>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground flex items-center gap-2"><Phone className="w-3 h-3" /> Phone</div>
                    <div className="text-sm font-mono">{contact?.phone || "N/A"}</div>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground flex items-center gap-2"><Globe className="w-3 h-3" /> Language & Country</div>
                    <div className="text-sm uppercase">{contact?.language || "EN"} • {contact?.country || "UAE"}</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground">Buying Intent Score</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-sidebar rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary" 
                          style={{ width: `${contact?.buyingIntentScore || 0}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold">{contact?.buyingIntentScore || 0}</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border">
                    <div className="text-xs text-muted-foreground flex items-center gap-2"><Tag className="w-3 h-3" /> Tags</div>
                    <div className="flex flex-wrap gap-1">
                      {contact?.tags?.length ? contact.tags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-[10px] bg-sidebar">{tag}</Badge>
                      )) : <span className="text-xs text-muted-foreground">No tags</span>}
                    </div>
                  </div>
                  
                  {contact?.notes && (
                    <div className="space-y-1 pt-2 border-t border-border">
                      <div className="text-xs text-muted-foreground">Notes</div>
                      <p className="text-sm text-foreground bg-sidebar p-2 rounded-md whitespace-pre-wrap">
                        {contact.notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
