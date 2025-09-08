"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Heart, User, Send, ArrowLeft, MessageCircle } from "lucide-react"
import Link from "next/link"

interface Message {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  is_read: boolean
  created_at: string
}

interface Conversation {
  user_id: string
  profile: {
    id: string
    first_name: string
    last_name: string
    profile_image_url: string
  }
  last_message: Message | null
  unread_count: number
}

export default function MessagesPage() {
  const [user, setUser] = useState<any>(null)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getConversations = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      setUser(user)

      // Get mutual matches to show as potential conversations
      const { data: mutualMatches } = await supabase
        .from("matches")
        .select(`
          matched_user_id,
          profile:profiles!matches_matched_user_id_fkey(id, first_name, last_name, profile_image_url)
        `)
        .eq("user_id", user.id)
        .eq("status", "mutual")

      // Get conversations with last message and unread count
      const conversationsData: Conversation[] = []

      for (const match of mutualMatches || []) {
        // Get last message
        const { data: lastMessage } = await supabase
          .from("messages")
          .select("*")
          .or(
            `and(sender_id.eq.${user.id},receiver_id.eq.${match.matched_user_id}),and(sender_id.eq.${match.matched_user_id},receiver_id.eq.${user.id})`,
          )
          .order("created_at", { ascending: false })
          .limit(1)
          .single()

        // Get unread count
        const { count: unreadCount } = await supabase
          .from("messages")
          .select("*", { count: "exact" })
          .eq("sender_id", match.matched_user_id)
          .eq("receiver_id", user.id)
          .eq("is_read", false)

        conversationsData.push({
          user_id: match.matched_user_id,
          profile: match.profile,
          last_message: lastMessage,
          unread_count: unreadCount || 0,
        })
      }

      // Sort by last message time
      conversationsData.sort((a, b) => {
        if (!a.last_message && !b.last_message) return 0
        if (!a.last_message) return 1
        if (!b.last_message) return -1
        return new Date(b.last_message.created_at).getTime() - new Date(a.last_message.created_at).getTime()
      })

      setConversations(conversationsData)
      setLoading(false)
    }

    getConversations()
  }, [router, supabase])

  const loadMessages = async (userId: string) => {
    if (!user) return

    const { data: messagesData } = await supabase
      .from("messages")
      .select("*")
      .or(`and(sender_id.eq.${user.id},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user.id})`)
      .order("created_at", { ascending: true })

    setMessages(messagesData || [])

    // Mark messages as read
    await supabase
      .from("messages")
      .update({ is_read: true })
      .eq("sender_id", userId)
      .eq("receiver_id", user.id)
      .eq("is_read", false)
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !user) return

    try {
      const { error } = await supabase.from("messages").insert({
        sender_id: user.id,
        receiver_id: selectedConversation,
        content: newMessage.trim(),
      })

      if (error) throw error

      setNewMessage("")
      loadMessages(selectedConversation)
    } catch (error) {
      console.error("Error sending message:", error)
      alert("Error sending message. Please try again.")
    }
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    } else {
      return date.toLocaleDateString()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <MessageCircle className="h-8 w-8 text-rose-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading your messages...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-8 w-8 text-rose-600" />
            <h1 className="text-2xl font-bold text-gray-900">MatrimonyApp</h1>
          </div>
          <Button variant="outline" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Dashboard
            </Link>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Messages</h2>
            <p className="text-gray-600">Chat with your matches</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 h-[600px]">
            {/* Conversations List */}
            <Card className="border-rose-100">
              <CardHeader>
                <CardTitle>Conversations</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[500px]">
                  {conversations.length === 0 ? (
                    <div className="p-6 text-center">
                      <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">No conversations yet</p>
                      <Button asChild size="sm" className="bg-rose-600 hover:bg-rose-700">
                        <Link href="/dashboard/matches">View Matches</Link>
                      </Button>
                    </div>
                  ) : (
                    conversations.map((conversation) => (
                      <div
                        key={conversation.user_id}
                        className={`p-4 border-b cursor-pointer hover:bg-rose-50 ${
                          selectedConversation === conversation.user_id ? "bg-rose-50" : ""
                        }`}
                        onClick={() => {
                          setSelectedConversation(conversation.user_id)
                          loadMessages(conversation.user_id)
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center">
                            {conversation.profile.profile_image_url ? (
                              <img
                                src={conversation.profile.profile_image_url || "/placeholder.svg"}
                                alt="Profile"
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <User className="h-6 w-6 text-rose-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">
                              {conversation.profile.first_name} {conversation.profile.last_name}
                            </p>
                            <p className="text-sm text-gray-600 truncate">
                              {conversation.last_message ? conversation.last_message.content : "Start a conversation"}
                            </p>
                          </div>
                          <div className="text-right">
                            {conversation.last_message && (
                              <p className="text-xs text-gray-500">
                                {formatTime(conversation.last_message.created_at)}
                              </p>
                            )}
                            {conversation.unread_count > 0 && (
                              <div className="w-5 h-5 bg-rose-600 text-white text-xs rounded-full flex items-center justify-center mt-1">
                                {conversation.unread_count}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Chat Area */}
            <div className="lg:col-span-2">
              <Card className="border-rose-100 h-full">
                {selectedConversation ? (
                  <>
                    <CardHeader className="border-b">
                      <CardTitle>
                        {conversations.find((c) => c.user_id === selectedConversation)?.profile.first_name}{" "}
                        {conversations.find((c) => c.user_id === selectedConversation)?.profile.last_name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col h-[500px] p-0">
                      <ScrollArea className="flex-1 p-4">
                        <div className="space-y-4">
                          {messages.map((message) => (
                            <div
                              key={message.id}
                              className={`flex ${message.sender_id === user?.id ? "justify-end" : "justify-start"}`}
                            >
                              <div
                                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                  message.sender_id === user?.id
                                    ? "bg-rose-600 text-white"
                                    : "bg-gray-100 text-gray-900"
                                }`}
                              >
                                <p className="text-sm">{message.content}</p>
                                <p
                                  className={`text-xs mt-1 ${
                                    message.sender_id === user?.id ? "text-rose-100" : "text-gray-500"
                                  }`}
                                >
                                  {formatTime(message.created_at)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                      <div className="border-t p-4">
                        <div className="flex gap-2">
                          <Input
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
                            className="border-rose-200 focus:border-rose-400"
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                sendMessage()
                              }
                            }}
                          />
                          <Button onClick={sendMessage} className="bg-rose-600 hover:bg-rose-700">
                            <Send className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </>
                ) : (
                  <CardContent className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <MessageCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">Select a conversation to start messaging</p>
                    </div>
                  </CardContent>
                )}
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
