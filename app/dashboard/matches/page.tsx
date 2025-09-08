"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heart, User, MessageCircle, ArrowLeft, Clock, CheckCircle, Users } from "lucide-react"
import Link from "next/link"

interface Match {
  id: string
  user_id: string
  matched_user_id: string
  status: string
  created_at: string
  profile: {
    id: string
    first_name: string
    last_name: string
    date_of_birth: string
    occupation: string
    location: string
    profile_image_url: string
  }
}

export default function MatchesPage() {
  const [user, setUser] = useState<any>(null)
  const [mutualMatches, setMutualMatches] = useState<Match[]>([])
  const [sentLikes, setSentLikes] = useState<Match[]>([])
  const [receivedLikes, setReceivedLikes] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getMatches = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      setUser(user)

      // Get mutual matches
      const { data: mutualData } = await supabase
        .from("matches")
        .select(`
          *,
          profile:profiles!matches_matched_user_id_fkey(*)
        `)
        .eq("user_id", user.id)
        .eq("status", "mutual")
        .order("created_at", { ascending: false })

      // Get sent likes (waiting for response)
      const { data: sentData } = await supabase
        .from("matches")
        .select(`
          *,
          profile:profiles!matches_matched_user_id_fkey(*)
        `)
        .eq("user_id", user.id)
        .eq("status", "liked")
        .order("created_at", { ascending: false })

      // Get received likes (people who liked you)
      const { data: receivedData } = await supabase
        .from("matches")
        .select(`
          *,
          profile:profiles!matches_user_id_fkey(*)
        `)
        .eq("matched_user_id", user.id)
        .eq("status", "liked")
        .order("created_at", { ascending: false })

      setMutualMatches(mutualData || [])
      setSentLikes(sentData || [])
      setReceivedLikes(receivedData || [])
      setLoading(false)
    }

    getMatches()
  }, [router, supabase])

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  const handleLikeBack = async (matchId: string, profileId: string) => {
    try {
      // Create a like from current user to the person who liked them
      await supabase.from("matches").upsert({
        user_id: user.id,
        matched_user_id: profileId,
        status: "mutual",
      })

      // Update the original match to mutual
      await supabase.from("matches").update({ status: "mutual" }).eq("id", matchId)

      // Refresh the matches
      window.location.reload()
    } catch (error) {
      console.error("Error liking back:", error)
      alert("Error processing your like. Please try again.")
    }
  }

  const renderMatchCard = (match: Match, showActions = false) => (
    <Card key={match.id} className="border-rose-100">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center">
            {match.profile.profile_image_url ? (
              <img
                src={match.profile.profile_image_url || "/placeholder.svg"}
                alt="Profile"
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <User className="h-8 w-8 text-rose-600" />
            )}
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg">
              {match.profile.first_name} {match.profile.last_name}
            </CardTitle>
            <p className="text-gray-600 text-sm">
              {calculateAge(match.profile.date_of_birth)} years old
              {match.profile.location && ` • ${match.profile.location}`}
            </p>
            {match.profile.occupation && <p className="text-gray-500 text-sm">{match.profile.occupation}</p>}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex gap-2">
          <Button asChild variant="outline" className="flex-1 bg-transparent">
            <Link href={`/dashboard/browse/${match.profile.id}`}>View Profile</Link>
          </Button>
          {showActions ? (
            <Button
              onClick={() => handleLikeBack(match.id, match.profile.id)}
              className="flex-1 bg-rose-600 hover:bg-rose-700"
            >
              <Heart className="h-4 w-4 mr-2" />
              Like Back
            </Button>
          ) : (
            <Button className="flex-1 bg-green-600 hover:bg-green-700">
              <MessageCircle className="h-4 w-4 mr-2" />
              Message
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <Heart className="h-8 w-8 text-rose-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading your matches...</p>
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
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Matches</h2>
            <p className="text-gray-600">Connect with people who are interested in you</p>
          </div>

          <Tabs defaultValue="mutual" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="mutual" className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Mutual Matches
                {mutualMatches.length > 0 && (
                  <Badge variant="secondary" className="bg-green-100 text-green-700">
                    {mutualMatches.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="received" className="flex items-center gap-2">
                <Heart className="h-4 w-4" />
                Likes Received
                {receivedLikes.length > 0 && (
                  <Badge variant="secondary" className="bg-rose-100 text-rose-700">
                    {receivedLikes.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="sent" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Likes Sent
                {sentLikes.length > 0 && (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                    {sentLikes.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="mutual" className="space-y-4">
              {mutualMatches.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No mutual matches yet</h3>
                  <p className="text-gray-600 mb-4">Keep browsing profiles to find your perfect match!</p>
                  <Button asChild className="bg-rose-600 hover:bg-rose-700">
                    <Link href="/dashboard/browse">Browse Profiles</Link>
                  </Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">{mutualMatches.map((match) => renderMatchCard(match))}</div>
              )}
            </TabsContent>

            <TabsContent value="received" className="space-y-4">
              {receivedLikes.length === 0 ? (
                <div className="text-center py-12">
                  <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No likes received yet</h3>
                  <p className="text-gray-600 mb-4">Complete your profile to attract more matches!</p>
                  <Button asChild variant="outline">
                    <Link href="/dashboard/profile/edit">Complete Profile</Link>
                  </Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {receivedLikes.map((match) => renderMatchCard(match, true))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="sent" className="space-y-4">
              {sentLikes.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No likes sent yet</h3>
                  <p className="text-gray-600 mb-4">Start browsing profiles and like the ones you're interested in!</p>
                  <Button asChild className="bg-rose-600 hover:bg-rose-700">
                    <Link href="/dashboard/browse">Browse Profiles</Link>
                  </Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">{sentLikes.map((match) => renderMatchCard(match))}</div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
