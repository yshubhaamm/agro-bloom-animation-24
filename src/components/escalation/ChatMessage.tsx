import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { User, Bot, Clock, CheckCircle } from "lucide-react";

interface ChatMessageProps {
  message: {
    id: string;
    content: string;
    sender: 'user' | 'admin';
    timestamp: string;
    status?: 'pending' | 'delivered' | 'read';
    priority?: 'low' | 'medium' | 'high' | 'critical';
    userInfo?: {
      name: string;
      location: string;
      cropType: string;
    };
  };
}

const ChatMessage = ({ message }: ChatMessageProps) => {
  const isUser = message.sender === 'user';
  
  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'low': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'high': return 'bg-orange-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-muted';
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-3 w-3" />;
      case 'delivered': return <CheckCircle className="h-3 w-3" />;
      case 'read': return <CheckCircle className="h-3 w-3 text-green-500" />;
      default: return null;
    }
  };

  return (
    <div className={cn(
      "flex gap-3 p-4 animate-slide-up",
      isUser ? "flex-row-reverse" : "flex-row"
    )}>
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarFallback className={cn(
          isUser ? "bg-primary text-primary-foreground" : "bg-muted"
        )}>
          {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
        </AvatarFallback>
      </Avatar>
      
      <div className={cn(
        "flex flex-col max-w-[70%]",
        isUser ? "items-end" : "items-start"
      )}>
        <div className={cn(
          "rounded-lg px-4 py-2 shadow-sm",
          isUser 
            ? "bg-primary text-primary-foreground rounded-br-sm" 
            : "bg-muted rounded-bl-sm"
        )}>
          {message.userInfo && !isUser && (
            <div className="mb-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium">{message.userInfo.name}</span>
                {message.priority && (
                  <Badge variant="outline" className={cn("text-xs", getPriorityColor(message.priority))}>
                    {message.priority}
                  </Badge>
                )}
              </div>
              <div className="text-xs opacity-75">
                📍 {message.userInfo.location} • 🌾 {message.userInfo.cropType}
              </div>
            </div>
          )}
          
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        </div>
        
        <div className={cn(
          "flex items-center gap-1 mt-1 text-xs text-muted-foreground",
          isUser ? "flex-row-reverse" : "flex-row"
        )}>
          <span>{new Date(message.timestamp).toLocaleTimeString()}</span>
          {message.status && getStatusIcon(message.status)}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;