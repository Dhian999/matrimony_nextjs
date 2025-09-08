import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Heart, Users, Shield, MessageCircle } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-8 w-8 text-rose-600" />
            <h1 className="text-2xl font-bold text-gray-900">MatrimonyApp</h1>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link href="/auth/login">Login</Link>
            </Button>
            <Button asChild className="bg-rose-600 hover:bg-rose-700">
              <Link href="/auth/sign-up">Join Now</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-6 text-balance">Find Your Perfect Life Partner</h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto text-pretty">
            Join thousands of families who have found their soulmates through our trusted matrimony platform
          </p>
          <Button size="lg" asChild className="bg-rose-600 hover:bg-rose-700 text-lg px-8 py-3">
            <Link href="/auth/sign-up">Start Your Journey</Link>
          </Button>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="text-center border-rose-100">
            <CardHeader>
              <Users className="h-12 w-12 text-rose-600 mx-auto mb-4" />
              <CardTitle className="text-lg">Verified Profiles</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>All profiles are manually verified for authenticity and safety</CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center border-rose-100">
            <CardHeader>
              <Shield className="h-12 w-12 text-rose-600 mx-auto mb-4" />
              <CardTitle className="text-lg">Privacy Protected</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Your personal information is secure with advanced privacy controls</CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center border-rose-100">
            <CardHeader>
              <Heart className="h-12 w-12 text-rose-600 mx-auto mb-4" />
              <CardTitle className="text-lg">Smart Matching</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>AI-powered compatibility matching based on your preferences</CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center border-rose-100">
            <CardHeader>
              <MessageCircle className="h-12 w-12 text-rose-600 mx-auto mb-4" />
              <CardTitle className="text-lg">Secure Communication</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Connect safely with potential matches through our platform</CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center bg-white rounded-2xl p-12 shadow-lg border border-rose-100">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">Ready to Find Your Soulmate?</h3>
          <p className="text-gray-600 mb-8 text-lg">
            Join our community of serious individuals looking for meaningful relationships
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild className="bg-rose-600 hover:bg-rose-700">
              <Link href="/auth/sign-up">Create Free Profile</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/auth/login">Already a Member?</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
