"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { ProfileEditForm } from "@/components/profile-edit-form"
import { Button } from "@/components/ui/button"
import { Heart, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function EditProfilePage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [preferences, setPreferences] = useState<any>(null)
  const [interests, setInterests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      setUser(user)

      // Get profile data
      const { data: profileData } = await supabase.from("profiles").select("*").eq("id", user.id).single()

      const { data: preferencesData } = await supabase.from("preferences").select("*").eq("user_id", user.id).single()

      const { data: interestsData } = await supabase.from("interests").select("*").eq("user_id", user.id)

      setProfile(profileData)
      setPreferences(preferencesData)
      setInterests(interestsData || [])
      setLoading(false)
    }

    getProfile()
  }, [router, supabase])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <Heart className="h-8 w-8 text-rose-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading your profile...</p>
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
            <Link href="/dashboard/profile">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Profile
            </Link>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Edit Profile</h2>
            <p className="text-gray-600">Update your information to get better matches</p>
          </div>

          <ProfileEditForm user={user} profile={profile} preferences={preferences} interests={interests} />
        </div>
      </main>
    </div>
  )
}
