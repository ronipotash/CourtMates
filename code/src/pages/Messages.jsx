import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Message } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MessageSquare, 
  Send,
  Search,
  Circle,
  CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";

export default function Messages() {
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadMessagesData();
  }, []);

  const loadMessagesData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      
      // Load user's conversations
      const userMessages = await Message.list('-created_date', 100);
      
      // Group messages by thread_id
      const conversationMap = {};
      userMessages.forEach(msg => {
        if (!conversationMap[msg.thread_id]) {
          conversationMap[msg.thread_id] = {
            thread_id: msg.thread_id,
            messages: [],
            lastMessage: msg,
            unreadCount: 0
          };
        }
        conversationMap[msg.thread_id].messages.push(msg);
        if (!msg.is_read && msg.sender_id !== userData.id) {
          conversationMap[msg.thread_id].unreadCount++;
        }
      });

      setConversations(Object.values(conversationMap));
      
      // Auto-select first conversation
      if (Object.keys(conversationMap).length > 0) {
        const firstThread = Object.keys(conversationMap)[0];
        setActiveConversation(firstThread);
        setMessages(conversationMap[firstThread].messages);
      }
      
    } catch (error) {
      console.error("Error loading messages:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !activeConversation) return;
    
    try {
      await Message.create({
        thread_id: activeConversation,
        sender_id: user.id,
        content: newMessage.trim(),
        message_type: 'text'
      });
      
      setNewMessage('');
      loadMessagesData();
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const selectConversation = (threadId) => {
    setActiveConversation(threadId);
    const conversation = conversations.find(c => c.thread_id === threadId);
    if (conversation) {
      setMessages(conversation.messages);
    }
  };

  const locale = user?.locale || 'he';
  const isRTL = locale === 'he';

  const t = (key) => {
    const translations = {
      messages: { he: "הודעות", en: "Messages" },
      search_conversations: { he: "חפש שיחות...", en: "Search conversations..." },
      type_message: { he: "הקלד הודעה...", en: "Type a message..." },
      send: { he: "שלח", en: "Send" },
      no_conversations: { he: "אין שיחות", en: "No conversations" },
      select_conversation: { he: "בחר שיחה", en: "Select a conversation" },
      you: { he: "את/ה", en: "You" },
      now: { he: "עכשיו", en: "now" }
    };
    return translations[key]?.[locale] || key;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-4 md:p-8 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('messages')}</h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
          
          {/* Conversations List */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder={t('search_conversations')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-1 max-h-[500px] overflow-y-auto">
                {conversations.length > 0 ? (
                  conversations.map((conversation) => (
                    <div
                      key={conversation.thread_id}
                      onClick={() => selectConversation(conversation.thread_id)}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors border-b ${
                        activeConversation === conversation.thread_id ? 'bg-orange-50 border-orange-200' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center text-white font-medium">
                          M
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-gray-900">Thread #{conversation.thread_id.slice(-4)}</p>
                            {conversation.unreadCount > 0 && (
                              <Badge className="bg-orange-500 text-white rounded-full text-xs">
                                {conversation.unreadCount}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 truncate">{conversation.lastMessage.content}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>{t('no_conversations')}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card className="lg:col-span-2">
            {activeConversation ? (
              <>
                <CardHeader className="border-b">
                  <CardTitle>Thread #{activeConversation.slice(-4)}</CardTitle>
                </CardHeader>
                <CardContent className="p-0 flex flex-col h-[500px]">
                  {/* Messages */}
                  <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender_id === user.id ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[70%] p-3 rounded-lg ${
                            message.sender_id === user.id
                              ? 'bg-orange-500 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <p>{message.content}</p>
                          <div className={`flex items-center gap-1 mt-1 text-xs ${
                            message.sender_id === user.id ? 'text-orange-100' : 'text-gray-500'
                          }`}>
                            <span>{new Date(message.created_date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            {message.sender_id === user.id && (
                              message.is_read ? 
                                <CheckCircle className="w-3 h-3" /> : 
                                <Circle className="w-3 h-3" />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t">
                    <div className="flex gap-2">
                      <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder={t('type_message')}
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                        className="flex-1"
                      />
                      <Button 
                        onClick={sendMessage}
                        className="bg-orange-500 hover:bg-orange-600"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </>
            ) : (
              <CardContent className="flex items-center justify-center h-full">
                <div className="text-center text-gray-500">
                  <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>{t('select_conversation')}</p>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}