"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Heart, X, MessageCircle, Check } from "lucide-react"
import Link from "next/link"

interface ProfileActionsProps {
  currentUserId: string
  profileId: string
  existingMatch: any
  profileName: string
}

export function ProfileActions({ currentUserId, profileId, existingMatch, profileName }: ProfileActionsProps) {
  const [match, setMatch] = useState(existingMatch)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLike = async () => {
    setIsLoading(true)
    try {
      const { error } = await supabase.from("matches").upsert({
        user_id: currentUserId,
        matched_user_id: profileId,
        status: "liked",
      })

      if (error) throw error

      setMatch({ user_id: currentUserId, matched_user_id: profileId, status: "liked" })

      // Check if the other user has also liked this user (mutual match)
      const { data: mutualMatch } = await supabase
        .from("matches")
        .select("*")
        .eq("user_id", profileId)
        .eq("matched_user_id", currentUserId)
        .eq("status", "liked")
        .single()

      if (mutualMatch) {
        // Update both matches to mutual
        await supabase
          .from("matches")
          .update({ status: "mutual" })
          .eq("user_id", currentUserId)
          .eq("matched_user_id", profileId)

        await supabase
          .from("matches")
          .update({ status: "mutual" })
          .eq("user_id", profileId)
          .eq("matched_user_id", currentUserId)

        setMatch({ user_id: currentUserId, matched_user_id: profileId, status: "mutual" })
        alert(`🎉 It's a match with ${profileName}! You can now message each other.`)
      }
    } catch (error) {
      console.error("Error liking profile:", error)
      alert("Error processing your like. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handlePass = async () => {
    setIsLoading(true)
    try {
      const { error } = await supabase.from("matches").upsert({
        user_id: currentUserId,
        matched_user_id: profileId,
        status: "passed",
      })

      if (error) throw error

      setMatch({ user_id: currentUserId, matched_user_id: profileId, status: "passed" })
      router.push("/dashboard/browse")
    } catch (error) {
      console.error("Error passing profile:", error)
      alert("Error processing your action. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const getActionButtons = () => {
    if (!match) {
      return (
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handlePass}
            disabled={isLoading}
            className="flex-1 border-gray-300 hover:bg-gray-50 bg-transparent"
          >
            <X className="h-4 w-4 mr-2" />
            Pass
          </Button>
          <Button onClick={handleLike} disabled={isLoading} className="flex-1 bg-rose-600 hover:bg-rose-700">
            <Heart className="h-4 w-4 mr-2" />
            Like
          </Button>
        </div>
      )
    }

    switch (match.status) {
      case "liked":
        return (
          <div className="text-center space-y-3">
            <div className="flex items-center justify-center gap-2 text-rose-600">
              <Check className="h-5 w-5" />
              <span className="font-medium">You liked this profile</span>
            </div>
            <p className="text-sm text-gray-600">Waiting for them to like you back for a match!</p>
          </div>
        )
      case "mutual":
        return (
          <div className="space-y-3">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 text-green-600 mb-2">
                <Heart className="h-5 w-5 fill-current" />
                <span className="font-medium">It's a Match!</span>
              </div>
              <p className="text-sm text-gray-600">You both liked each other</p>
            </div>
            <Button asChild className="w-full bg-green-600 hover:bg-green-700">
              <Link href="/dashboard/messages">
                <MessageCircle className="h-4 w-4 mr-2" />
                Send Message
              </Link>
            </Button>
          </div>
        )
      case "passed":
        return (
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 text-gray-500">
              <X className="h-5 w-5" />
              <span className="font-medium">You passed on this profile</span>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <Card className="border-rose-100 mt-6">
      <CardContent className="pt-6">{getActionButtons()}</CardContent>
    </Card>
  )
}
