export interface User {
  id: string
  email: string
  name: string
  initial_stress_level: number
  photo_url?: string
  created_at: string
}

export interface Training {
  id: string
  user_id: string
  exercise: string
  duration: number
  mood_after: number
  created_at: string
}

export interface RegisterFormData {
  name: string
  email: string
  password: string
  initial_stress_level: number
}

export interface LoginFormData {
  email: string
  password: string
}

export interface TrainingFormData {
  exercise: string
  duration: number
  mood_after: number
}
