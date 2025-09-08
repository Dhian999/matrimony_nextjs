"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Formik, Form, Field, FieldArray } from "formik"
import * as Yup from "yup"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"

const profileValidationSchema = Yup.object({
  first_name: Yup.string().required("First name is required"),
  last_name: Yup.string().required("Last name is required"),
  date_of_birth: Yup.date().required("Date of birth is required"),
  gender: Yup.string().oneOf(["male", "female"]).required("Gender is required"),
  religion: Yup.string(),
  caste: Yup.string(),
  occupation: Yup.string(),
  education: Yup.string(),
  location: Yup.string(),
  height: Yup.number().min(100, "Height must be at least 100cm").max(250, "Height must be less than 250cm"),
  bio: Yup.string().max(500, "Bio must be less than 500 characters"),
  preferences: Yup.object({
    min_age: Yup.number().min(18, "Minimum age must be at least 18").max(100, "Age must be less than 100"),
    max_age: Yup.number().min(18, "Maximum age must be at least 18").max(100, "Age must be less than 100"),
    preferred_religion: Yup.string(),
    preferred_caste: Yup.string(),
    preferred_education: Yup.string(),
    preferred_location: Yup.string(),
    min_height: Yup.number().min(100, "Height must be at least 100cm").max(250, "Height must be less than 250cm"),
    max_height: Yup.number().min(100, "Height must be at least 100cm").max(250, "Height must be less than 250cm"),
  }),
  interests: Yup.array().of(Yup.string()),
})

interface ProfileEditFormProps {
  user: any
  profile: any
  preferences: any
  interests: any[]
}

export function ProfileEditForm({ user, profile, preferences, interests }: ProfileEditFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newInterest, setNewInterest] = useState("")
  const router = useRouter()
  const supabase = createClient()

  const initialValues = {
    first_name: profile?.first_name || "",
    last_name: profile?.last_name || "",
    date_of_birth: profile?.date_of_birth || "",
    gender: profile?.gender || "",
    religion: profile?.religion || "",
    caste: profile?.caste || "",
    occupation: profile?.occupation || "",
    education: profile?.education || "",
    location: profile?.location || "",
    height: profile?.height || "",
    bio: profile?.bio || "",
    preferences: {
      min_age: preferences?.min_age || "",
      max_age: preferences?.max_age || "",
      preferred_religion: preferences?.preferred_religion || "",
      preferred_caste: preferences?.preferred_caste || "",
      preferred_education: preferences?.preferred_education || "",
      preferred_location: preferences?.preferred_location || "",
      min_height: preferences?.min_height || "",
      max_height: preferences?.max_height || "",
    },
    interests: interests.map((i) => i.interest_name) || [],
  }

  const handleSubmit = async (values: any) => {
    setIsSubmitting(true)

    try {
      // Update profile
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: user.id,
        email: user.email,
        first_name: values.first_name,
        last_name: values.last_name,
        date_of_birth: values.date_of_birth,
        gender: values.gender,
        religion: values.religion || null,
        caste: values.caste || null,
        occupation: values.occupation || null,
        education: values.education || null,
        location: values.location || null,
        height: values.height ? Number.parseInt(values.height) : null,
        bio: values.bio || null,
        updated_at: new Date().toISOString(),
      })

      if (profileError) throw profileError

      // Update preferences
      const { error: preferencesError } = await supabase.from("preferences").upsert({
        user_id: user.id,
        min_age: values.preferences.min_age ? Number.parseInt(values.preferences.min_age) : null,
        max_age: values.preferences.max_age ? Number.parseInt(values.preferences.max_age) : null,
        preferred_religion: values.preferences.preferred_religion || null,
        preferred_caste: values.preferences.preferred_caste || null,
        preferred_education: values.preferences.preferred_education || null,
        preferred_location: values.preferences.preferred_location || null,
        min_height: values.preferences.min_height ? Number.parseInt(values.preferences.min_height) : null,
        max_height: values.preferences.max_height ? Number.parseInt(values.preferences.max_height) : null,
        updated_at: new Date().toISOString(),
      })

      if (preferencesError) throw preferencesError

      // Delete existing interests
      await supabase.from("interests").delete().eq("user_id", user.id)

      // Insert new interests
      if (values.interests.length > 0) {
        const interestsToInsert = values.interests.map((interest: string) => ({
          user_id: user.id,
          interest_name: interest,
        }))

        const { error: interestsError } = await supabase.from("interests").insert(interestsToInsert)

        if (interestsError) throw interestsError
      }

      router.push("/dashboard/profile")
    } catch (error) {
      console.error("Error updating profile:", error)
      alert("Error updating profile. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Formik initialValues={initialValues} validationSchema={profileValidationSchema} onSubmit={handleSubmit}>
      {({ values, errors, touched, setFieldValue }) => (
        <Form className="space-y-6">
          {/* Basic Information */}
          <Card className="border-rose-100">
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="first_name">First Name *</Label>
                  <Field name="first_name">
                    {({ field }: any) => (
                      <Input
                        {...field}
                        className={`border-rose-200 focus:border-rose-400 ${
                          errors.first_name && touched.first_name ? "border-red-500" : ""
                        }`}
                      />
                    )}
                  </Field>
                  {errors.first_name && touched.first_name && (
                    <p className="text-sm text-red-600 mt-1">{errors.first_name}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="last_name">Last Name *</Label>
                  <Field name="last_name">
                    {({ field }: any) => (
                      <Input
                        {...field}
                        className={`border-rose-200 focus:border-rose-400 ${
                          errors.last_name && touched.last_name ? "border-red-500" : ""
                        }`}
                      />
                    )}
                  </Field>
                  {errors.last_name && touched.last_name && (
                    <p className="text-sm text-red-600 mt-1">{errors.last_name}</p>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date_of_birth">Date of Birth *</Label>
                  <Field name="date_of_birth">
                    {({ field }: any) => (
                      <Input
                        {...field}
                        type="date"
                        className={`border-rose-200 focus:border-rose-400 ${
                          errors.date_of_birth && touched.date_of_birth ? "border-red-500" : ""
                        }`}
                      />
                    )}
                  </Field>
                  {errors.date_of_birth && touched.date_of_birth && (
                    <p className="text-sm text-red-600 mt-1">{errors.date_of_birth}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="gender">Gender *</Label>
                  <Select value={values.gender} onValueChange={(value) => setFieldValue("gender", value)}>
                    <SelectTrigger className="border-rose-200 focus:border-rose-400">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.gender && touched.gender && <p className="text-sm text-red-600 mt-1">{errors.gender}</p>}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="religion">Religion</Label>
                  <Field name="religion">
                    {({ field }: any) => <Input {...field} className="border-rose-200 focus:border-rose-400" />}
                  </Field>
                </div>

                <div>
                  <Label htmlFor="caste">Caste</Label>
                  <Field name="caste">
                    {({ field }: any) => <Input {...field} className="border-rose-200 focus:border-rose-400" />}
                  </Field>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Professional Information */}
          <Card className="border-rose-100">
            <CardHeader>
              <CardTitle>Professional & Personal Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="occupation">Occupation</Label>
                  <Field name="occupation">
                    {({ field }: any) => <Input {...field} className="border-rose-200 focus:border-rose-400" />}
                  </Field>
                </div>

                <div>
                  <Label htmlFor="education">Education</Label>
                  <Field name="education">
                    {({ field }: any) => <Input {...field} className="border-rose-200 focus:border-rose-400" />}
                  </Field>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Field name="location">
                    {({ field }: any) => <Input {...field} className="border-rose-200 focus:border-rose-400" />}
                  </Field>
                </div>

                <div>
                  <Label htmlFor="height">Height (cm)</Label>
                  <Field name="height">
                    {({ field }: any) => (
                      <Input
                        {...field}
                        type="number"
                        className={`border-rose-200 focus:border-rose-400 ${
                          errors.height && touched.height ? "border-red-500" : ""
                        }`}
                      />
                    )}
                  </Field>
                  {errors.height && touched.height && <p className="text-sm text-red-600 mt-1">{errors.height}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="bio">About Me</Label>
                <Field name="bio">
                  {({ field }: any) => (
                    <Textarea
                      {...field}
                      rows={4}
                      className={`border-rose-200 focus:border-rose-400 ${
                        errors.bio && touched.bio ? "border-red-500" : ""
                      }`}
                      placeholder="Tell us about yourself, your interests, and what you're looking for..."
                    />
                  )}
                </Field>
                {errors.bio && touched.bio && <p className="text-sm text-red-600 mt-1">{errors.bio}</p>}
              </div>
            </CardContent>
          </Card>

          {/* Interests */}
          <Card className="border-rose-100">
            <CardHeader>
              <CardTitle>Interests & Hobbies</CardTitle>
            </CardHeader>
            <CardContent>
              <FieldArray name="interests">
                {({ push, remove }) => (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {values.interests.map((interest, index) => (
                        <Badge key={index} variant="secondary" className="bg-rose-100 text-rose-700">
                          {interest}
                          <button type="button" onClick={() => remove(index)} className="ml-2 hover:text-red-600">
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        value={newInterest}
                        onChange={(e) => setNewInterest(e.target.value)}
                        placeholder="Add an interest"
                        className="border-rose-200 focus:border-rose-400"
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            if (newInterest.trim() && !values.interests.includes(newInterest.trim())) {
                              push(newInterest.trim())
                              setNewInterest("")
                            }
                          }
                        }}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          if (newInterest.trim() && !values.interests.includes(newInterest.trim())) {
                            push(newInterest.trim())
                            setNewInterest("")
                          }
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </FieldArray>
            </CardContent>
          </Card>

          {/* Partner Preferences */}
          <Card className="border-rose-100">
            <CardHeader>
              <CardTitle>Partner Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="preferences.min_age">Minimum Age</Label>
                  <Field name="preferences.min_age">
                    {({ field }: any) => (
                      <Input {...field} type="number" className="border-rose-200 focus:border-rose-400" />
                    )}
                  </Field>
                </div>

                <div>
                  <Label htmlFor="preferences.max_age">Maximum Age</Label>
                  <Field name="preferences.max_age">
                    {({ field }: any) => (
                      <Input {...field} type="number" className="border-rose-200 focus:border-rose-400" />
                    )}
                  </Field>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="preferences.preferred_religion">Preferred Religion</Label>
                  <Field name="preferences.preferred_religion">
                    {({ field }: any) => <Input {...field} className="border-rose-200 focus:border-rose-400" />}
                  </Field>
                </div>

                <div>
                  <Label htmlFor="preferences.preferred_education">Preferred Education</Label>
                  <Field name="preferences.preferred_education">
                    {({ field }: any) => <Input {...field} className="border-rose-200 focus:border-rose-400" />}
                  </Field>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="preferences.preferred_location">Preferred Location</Label>
                  <Field name="preferences.preferred_location">
                    {({ field }: any) => <Input {...field} className="border-rose-200 focus:border-rose-400" />}
                  </Field>
                </div>

                <div>
                  <Label htmlFor="preferences.min_height">Minimum Height (cm)</Label>
                  <Field name="preferences.min_height">
                    {({ field }: any) => (
                      <Input {...field} type="number" className="border-rose-200 focus:border-rose-400" />
                    )}
                  </Field>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="bg-rose-600 hover:bg-rose-700">
              {isSubmitting ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  )
}
