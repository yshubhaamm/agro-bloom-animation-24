import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FloatingIcons from "@/components/animations/FloatingIcons";
import ChatMessage from "@/components/escalation/ChatMessage";
import ChatInput from "@/components/escalation/ChatInput";
import CropPriceChart from "@/components/escalation/CropPriceChart";
import { 
  MessageSquare, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  Clock,
  CheckCircle,
  Phone,
  Mail,
  Activity
} from "lucide-react";
import { toast } from "sonner";

interface ChatMessageType {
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
}

const EscalationSystemPage = () => {
  const [messages, setMessages] = useState<ChatMessageType[]>([
    {
      id: '1',
      content: 'My wheat crop is showing signs of yellow rust disease. The leaves are turning yellow with orange pustules. This is affecting about 30% of my 5-acre field in Punjab. I need immediate expert advice.',
      sender: 'user',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      status: 'read',
      priority: 'high',
      userInfo: {
        name: 'Rajesh Kumar',
        location: 'Punjab, India',
        cropType: 'Wheat'
      }
    },
    {
      id: '2',
      content: 'Hello Rajesh, thank you for reaching out. Yellow rust in wheat is indeed serious. Based on your description, I recommend:\n\n1. Apply a fungicide spray with Propiconazole immediately\n2. Increase field ventilation by removing excess plant density\n3. Monitor weather conditions - high humidity worsens the spread\n4. Send us photos of affected plants for precise diagnosis\n\nPlease update us on the situation in 48 hours.',
      sender: 'admin',
      timestamp: new Date(Date.now() - 3000000).toISOString(),
      status: 'read',
      priority: 'high'
    },
    {
      id: '3',
      content: 'Thank you for the quick response! I have applied the fungicide as suggested. The spread seems to have slowed down. I will update you in 2 days with photos and progress report.',
      sender: 'user',
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      status: 'delivered',
      priority: 'medium',
      userInfo: {
        name: 'Rajesh Kumar',
        location: 'Punjab, India',
        cropType: 'Wheat'
      }
    }
  ]);

  const [activeChats, setActiveChats] = useState([
    { id: '1', name: 'Rajesh Kumar', issue: 'Wheat rust disease', priority: 'high', unread: 0, lastMessage: '2 hours ago' },
    { id: '2', name: 'Priya Sharma', issue: 'Rice pest control', priority: 'medium', unread: 2, lastMessage: '1 day ago' },
    { id: '3', name: 'Amit Patel', issue: 'Soil pH problems', priority: 'low', unread: 0, lastMessage: '3 days ago' },
    { id: '4', name: 'Sunita Devi', issue: 'Cotton bollworm', priority: 'critical', unread: 1, lastMessage: '30 minutes ago' }
  ]);

  const [selectedChat, setSelectedChat] = useState('1');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (content: string, priority?: string) => {
    const newMessage: ChatMessageType = {
      id: Date.now().toString(),
      content,
      sender: 'admin',
      timestamp: new Date().toISOString(),
      status: 'pending',
      priority: priority as any
    };

    setMessages(prev => [...prev, newMessage]);
    
    // Simulate message delivery
    setTimeout(() => {
      setMessages(prev => 
        prev.map(msg => 
          msg.id === newMessage.id 
            ? { ...msg, status: 'delivered' as const }
            : msg
        )
      );
    }, 1000);

    toast.success("Response sent to Flutter app");
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'high': return 'bg-orange-500';
      case 'critical': return 'bg-red-500 animate-pulse';
      default: return 'bg-muted';
    }
  };

  const stats = [
    { label: 'Active Chats', value: '24', icon: MessageSquare, color: 'text-blue-600' },
    { label: 'Resolved Today', value: '18', icon: CheckCircle, color: 'text-green-600' },
    { label: 'Pending Issues', value: '6', icon: Clock, color: 'text-yellow-600' },
    { label: 'Critical Alerts', value: '2', icon: AlertTriangle, color: 'text-red-600' }
  ];

  return (
    <div className="min-h-screen bg-gradient-primary relative">
      <FloatingIcons />
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="animate-slide-up">
          <h1 className="text-4xl font-bold text-center mb-8 text-white">
            Agricultural Support Dashboard
          </h1>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card 
                  key={stat.label}
                  className="shadow-floating bg-white/90 backdrop-blur-sm animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                        <p className="text-2xl font-bold">{stat.value}</p>
                      </div>
                      <Icon className={`h-8 w-8 ${stat.color}`} />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Tabs defaultValue="chat" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 bg-white/90 backdrop-blur-sm">
              <TabsTrigger value="chat" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Chat Support
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Price Analytics
              </TabsTrigger>
              <TabsTrigger value="contacts" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Emergency Contacts
              </TabsTrigger>
            </TabsList>

            <TabsContent value="chat">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
                {/* Chat List */}
                <Card className="shadow-floating bg-white/90 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Active Conversations</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="space-y-1 max-h-[500px] overflow-y-auto">
                      {activeChats.map((chat) => (
                        <div
                          key={chat.id}
                          onClick={() => setSelectedChat(chat.id)}
                          className={`p-4 cursor-pointer border-b hover:bg-muted/50 transition-colors ${
                            selectedChat === chat.id ? 'bg-primary/5 border-l-4 border-l-primary' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium text-sm">{chat.name}</h4>
                            {chat.unread > 0 && (
                              <Badge variant="destructive" className="h-5 w-5 p-0 text-xs">
                                {chat.unread}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">{chat.issue}</p>
                          <div className="flex items-center justify-between">
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${getPriorityColor(chat.priority)} text-white border-none`}
                            >
                              {chat.priority}
                            </Badge>
                            <span className="text-xs text-muted-foreground">{chat.lastMessage}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Chat Messages */}
                <Card className="lg:col-span-2 shadow-floating bg-white/90 backdrop-blur-sm flex flex-col">
                  <CardHeader className="pb-3 border-b">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {activeChats.find(chat => chat.id === selectedChat)?.name || 'Select a conversation'}
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-green-500" />
                        <span className="text-xs text-muted-foreground">Online</span>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="flex-1 p-0 flex flex-col">
                    <div className="flex-1 overflow-y-auto max-h-[400px]">
                      {messages.map((message) => (
                        <ChatMessage key={message.id} message={message} />
                      ))}
                      <div ref={messagesEndRef} />
                    </div>
                    
                    <ChatInput onSendMessage={handleSendMessage} isAdmin={true} />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="analytics">
              <Card className="shadow-floating bg-white/90 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Real-time Crop Price Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CropPriceChart />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contacts">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="shadow-floating bg-white/90 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-red-700">
                      <AlertTriangle className="h-5 w-5" />
                      Emergency Escalation
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 rounded-lg bg-red-50 border border-red-200">
                      <h3 className="font-bold text-red-800 mb-3">Critical Agricultural Emergency</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-red-600" />
                          <span className="font-medium">Emergency Hotline: 1-800-AGRI-911</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-red-600" />
                          <span>emergency@agritech.com</span>
                        </div>
                        <Button className="w-full mt-3 bg-red-600 hover:bg-red-700">
                          <Phone className="h-4 w-4 mr-2" />
                          Call Emergency Line
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-floating bg-white/90 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-blue-700">
                      <Users className="h-5 w-5" />
                      Expert Support Team
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                      <h3 className="font-bold text-blue-800 mb-3">Agricultural Specialists</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-blue-600" />
                          <span>Support Line: 1-800-AGRI-HELP</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-blue-600" />
                          <span>support@agritech.com</span>
                        </div>
                        <div className="text-xs text-blue-600 mt-2">
                          Available 24/7 for crop emergencies
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default EscalationSystemPage;