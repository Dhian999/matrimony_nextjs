import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Heart, User, Settings, MessageCircle, Eye, Users } from "lucide-react"
import Link from "next/link"

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single()

  // Get match counts
  const { count: mutualMatchesCount } = await supabase
    .from("matches")
    .select("*", { count: "exact" })
    .eq("user_id", data.user.id)
    .eq("status", "mutual")

  const { count: receivedLikesCount } = await supabase
    .from("matches")
    .select("*", { count: "exact" })
    .eq("matched_user_id", data.user.id)
    .eq("status", "liked")

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-8 w-8 text-rose-600" />
            <h1 className="text-2xl font-bold text-gray-900">MatrimonyApp</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Welcome, {profile?.first_name}!</span>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Dashboard</h2>
          <p className="text-gray-600">Manage your profile and connect with potential matches</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-rose-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-rose-600" />
                My Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-600">View and manage your matrimony profile</p>
              <div className="flex gap-2">
                <Button asChild className="flex-1 bg-rose-600 hover:bg-rose-700">
                  <Link href="/dashboard/profile/edit">Edit Profile</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/dashboard/profile">
                    <Eye className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-rose-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-600" />
                Browse Matches
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">Discover compatible profiles based on your preferences</p>
              <Button asChild className="w-full bg-rose-600 hover:bg-rose-700">
                <Link href="/dashboard/browse">View Matches</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-rose-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-rose-600" />
                My Matches
                {(mutualMatchesCount || receivedLikesCount) && (
                  <span className="bg-rose-100 text-rose-700 text-xs px-2 py-1 rounded-full">
                    {(mutualMatchesCount || 0) + (receivedLikesCount || 0)}
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">View mutual matches and people who liked you</p>
              <Button asChild className="w-full bg-green-600 hover:bg-green-700">
                <Link href="/dashboard/matches">View Matches</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-rose-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-rose-600" />
                Messages
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">Connect with your matches and start conversations</p>
              <Button asChild className="w-full bg-blue-600 hover:bg-blue-700">
                <Link href="/dashboard/messages">View Messages</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
