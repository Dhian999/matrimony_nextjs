"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Heart, User, MapPin, Briefcase, GraduationCap, Ruler, Filter, Search, ArrowLeft } from "lucide-react"
import Link from "next/link"

interface Profile {
  id: string
  first_name: string
  last_name: string
  date_of_birth: string
  gender: string
  religion: string
  caste: string
  occupation: string
  education: string
  location: string
  height: number
  bio: string
  profile_image_url: string
}

export default function BrowsePage() {
  const [user, setUser] = useState<any>(null)
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [filteredProfiles, setFilteredProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    minAge: "",
    maxAge: "",
    religion: "",
    education: "",
    location: "",
    minHeight: "",
    maxHeight: "",
  })
  const [searchTerm, setSearchTerm] = useState("")
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getProfiles = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      setUser(user)

      // Get all profiles except current user's profile
      const { data: profilesData, error } = await supabase
        .from("profiles")
        .select("*")
        .neq("id", user.id)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching profiles:", error)
      } else {
        setProfiles(profilesData || [])
        setFilteredProfiles(profilesData || [])
      }

      setLoading(false)
    }

    getProfiles()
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

  const applyFilters = () => {
    let filtered = profiles

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (profile) =>
          profile.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          profile.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          profile.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          profile.occupation?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Age filter
    if (filters.minAge || filters.maxAge) {
      filtered = filtered.filter((profile) => {
        const age = calculateAge(profile.date_of_birth)
        const minAge = filters.minAge ? Number.parseInt(filters.minAge) : 0
        const maxAge = filters.maxAge ? Number.parseInt(filters.maxAge) : 100
        return age >= minAge && age <= maxAge
      })
    }

    // Religion filter
    if (filters.religion) {
      filtered = filtered.filter((profile) => profile.religion?.toLowerCase().includes(filters.religion.toLowerCase()))
    }

    // Education filter
    if (filters.education) {
      filtered = filtered.filter((profile) =>
        profile.education?.toLowerCase().includes(filters.education.toLowerCase()),
      )
    }

    // Location filter
    if (filters.location) {
      filtered = filtered.filter((profile) => profile.location?.toLowerCase().includes(filters.location.toLowerCase()))
    }

    // Height filter
    if (filters.minHeight || filters.maxHeight) {
      filtered = filtered.filter((profile) => {
        if (!profile.height) return false
        const minHeight = filters.minHeight ? Number.parseInt(filters.minHeight) : 0
        const maxHeight = filters.maxHeight ? Number.parseInt(filters.maxHeight) : 300
        return profile.height >= minHeight && profile.height <= maxHeight
      })
    }

    setFilteredProfiles(filtered)
  }

  useEffect(() => {
    applyFilters()
  }, [searchTerm, filters, profiles])

  const clearFilters = () => {
    setFilters({
      minAge: "",
      maxAge: "",
      religion: "",
      education: "",
      location: "",
      minHeight: "",
      maxHeight: "",
    })
    setSearchTerm("")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <Heart className="h-8 w-8 text-rose-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading profiles...</p>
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
          <div className="flex items-center gap-4">
            <Button variant="outline" asChild>
              <Link href="/dashboard">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Browse Profiles</h2>
          <p className="text-gray-600">Discover potential matches based on your preferences</p>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name, location, or occupation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-rose-200 focus:border-rose-400"
              />
            </div>
            <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </Button>
          </div>

          {showFilters && (
            <Card className="border-rose-100">
              <CardHeader>
                <CardTitle className="text-lg">Filter Profiles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <Label>Min Age</Label>
                    <Input
                      type="number"
                      value={filters.minAge}
                      onChange={(e) => setFilters({ ...filters, minAge: e.target.value })}
                      className="border-rose-200 focus:border-rose-400"
                    />
                  </div>
                  <div>
                    <Label>Max Age</Label>
                    <Input
                      type="number"
                      value={filters.maxAge}
                      onChange={(e) => setFilters({ ...filters, maxAge: e.target.value })}
                      className="border-rose-200 focus:border-rose-400"
                    />
                  </div>
                  <div>
                    <Label>Religion</Label>
                    <Input
                      value={filters.religion}
                      onChange={(e) => setFilters({ ...filters, religion: e.target.value })}
                      className="border-rose-200 focus:border-rose-400"
                    />
                  </div>
                  <div>
                    <Label>Education</Label>
                    <Input
                      value={filters.education}
                      onChange={(e) => setFilters({ ...filters, education: e.target.value })}
                      className="border-rose-200 focus:border-rose-400"
                    />
                  </div>
                  <div>
                    <Label>Location</Label>
                    <Input
                      value={filters.location}
                      onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                      className="border-rose-200 focus:border-rose-400"
                    />
                  </div>
                  <div>
                    <Label>Min Height (cm)</Label>
                    <Input
                      type="number"
                      value={filters.minHeight}
                      onChange={(e) => setFilters({ ...filters, minHeight: e.target.value })}
                      className="border-rose-200 focus:border-rose-400"
                    />
                  </div>
                  <div>
                    <Label>Max Height (cm)</Label>
                    <Input
                      type="number"
                      value={filters.maxHeight}
                      onChange={(e) => setFilters({ ...filters, maxHeight: e.target.value })}
                      className="border-rose-200 focus:border-rose-400"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button variant="outline" onClick={clearFilters} className="w-full bg-transparent">
                      Clear Filters
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {filteredProfiles.length} of {profiles.length} profiles
          </p>
        </div>

        {/* Profile Grid */}
        {filteredProfiles.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No profiles found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your search criteria or filters</p>
            <Button variant="outline" onClick={clearFilters}>
              Clear All Filters
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfiles.map((profile) => (
              <Card key={profile.id} className="border-rose-100 hover:shadow-lg transition-shadow">
                <CardHeader className="text-center">
                  <div className="w-24 h-24 mx-auto mb-4 bg-rose-100 rounded-full flex items-center justify-center">
                    {profile.profile_image_url ? (
                      <img
                        src={profile.profile_image_url || "/placeholder.svg"}
                        alt="Profile"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-12 w-12 text-rose-600" />
                    )}
                  </div>
                  <CardTitle className="text-lg">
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
                  {profile.religion && (
                    <Badge variant="secondary" className="bg-rose-100 text-rose-700">
                      {profile.religion}
                    </Badge>
                  )}
                  <div className="pt-4">
                    <Button asChild className="w-full bg-rose-600 hover:bg-rose-700">
                      <Link href={`/dashboard/browse/${profile.id}`}>View Profile</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
