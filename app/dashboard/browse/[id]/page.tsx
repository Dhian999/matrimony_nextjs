import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Heart, User, MapPin, Briefcase, GraduationCap, Ruler, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { ProfileActions } from "@/components/profile-actions"

export default async function ViewProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get the profile being viewed
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", id).single()

  if (!profile) {
    redirect("/dashboard/browse")
  }

  // Get interests for this profile
  const { data: interests } = await supabase.from("interests").select("*").eq("user_id", id)

  // Check if there's an existing match record
  const { data: existingMatch } = await supabase
    .from("matches")
    .select("*")
    .eq("user_id", data.user.id)
    .eq("matched_user_id", id)
    .single()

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-8 w-8 text-rose-600" />
            <h1 className="text-2xl font-bold text-gray-900">MatrimonyApp</h1>
          </div>
          <Button variant="outline" asChild>
            <Link href="/dashboard/browse">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Browse
            </Link>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Profile Card */}
            <div className="lg:col-span-1">
              <Card className="border-rose-100">
                <CardHeader className="text-center">
                  <div className="w-32 h-32 mx-auto mb-4 bg-rose-100 rounded-full flex items-center justify-center">
                    {profile.profile_image_url ? (
                      <img
                        src={profile.profile_image_url || "/placeholder.svg"}
                        alt="Profile"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-16 w-16 text-rose-600" />
                    )}
                  </div>
                  <CardTitle className="text-xl">
                    {profile.first_name} {profile.last_name}
                  </CardTitle>
                  <p className="text-gray-600">{calculateAge(profile.date_of_birth)} years old</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  {profile.location && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-rose-600" />
                      <span>{profile.location}</span>
                    </div>
                  )}
                  {profile.occupation && (
                    <div className="flex items-center gap-2 text-sm">
                      <Briefcase className="h-4 w-4 text-rose-600" />
                      <span>{profile.occupation}</span>
                    </div>
                  )}
                  {profile.education && (
                    <div className="flex items-center gap-2 text-sm">
                      <GraduationCap className="h-4 w-4 text-rose-600" />
                      <span>{profile.education}</span>
                    </div>
                  )}
                  {profile.height && (
                    <div className="flex items-center gap-2 text-sm">
                      <Ruler className="h-4 w-4 text-rose-600" />
                      <span>{profile.height} cm</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <ProfileActions
                currentUserId={data.user.id}
                profileId={id}
                existingMatch={existingMatch}
                profileName={`${profile.first_name} ${profile.last_name}`}
              />
            </div>

            {/* Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Information */}
              <Card className="border-rose-100">
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Gender</label>
                    <p className="capitalize">{profile.gender}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Religion</label>
                    <p>{profile.religion || "Not specified"}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Caste</label>
                    <p>{profile.caste || "Not specified"}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Date of Birth</label>
                    <p>{new Date(profile.date_of_birth).toLocaleDateString()}</p>
                  </div>
                </CardContent>
              </Card>

              {/* About */}
              <Card className="border-rose-100">
                <CardHeader>
                  <CardTitle>About {profile.first_name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed">
                    {profile.bio || `${profile.first_name} hasn't added a bio yet.`}
                  </p>
                </CardContent>
              </Card>

              {/* Interests */}
              <Card className="border-rose-100">
                <CardHeader>
                  <CardTitle>Interests & Hobbies</CardTitle>
                </CardHeader>
                <CardContent>
                  {interests && interests.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {interests.map((interest) => (
                        <Badge key={interest.id} variant="secondary" className="bg-rose-100 text-rose-700">
                          {interest.interest_name}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600">{profile.first_name} hasn't added any interests yet.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
