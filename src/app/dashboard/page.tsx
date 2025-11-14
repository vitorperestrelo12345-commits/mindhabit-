'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Brain, 
  Plus, 
  TrendingUp, 
  Calendar, 
  Clock, 
  Smile, 
  LogOut,
  Activity,
  AlertCircle,
  Crown,
  Dumbbell,
  Heart,
  Zap,
  FileDown
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import type { User, Training } from '@/lib/types'
import { TrainingDialog } from './components/TrainingDialog'
import { ProgressCharts } from './components/ProgressCharts'
import { PremiumDialog } from '@/components/premium/PremiumDialog'
import { trainingPlans, type ExerciseLevel } from '@/lib/training-plans'
import jsPDF from 'jspdf'

const FREE_TRAINING_LIMIT = 3

export default function Dashboard() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [user, setUser] = useState<User | null>(null)
  const [trainings, setTrainings] = useState<Training[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showTrainingDialog, setShowTrainingDialog] = useState(false)
  const [showPremiumDialog, setShowPremiumDialog] = useState(false)
  const [supabaseConfigured, setSupabaseConfigured] = useState(false)
  const [isPremium, setIsPremium] = useState(false)
  const [selectedLevel, setSelectedLevel] = useState<ExerciseLevel>('basico')

  useEffect(() => {
    // Verificar se Supabase está configurado
    if (!supabase) {
      setSupabaseConfigured(false)
      setIsLoading(false)
      return
    }
    
    setSupabaseConfigured(true)
    loadUserData()

    // Verificar se voltou do checkout do Stripe
    const sessionId = searchParams.get('session_id')
    if (sessionId) {
      toast.success('Pagamento realizado com sucesso! Bem-vindo ao Premium! 🎉')
      setIsPremium(true)
      // Limpar URL
      window.history.replaceState({}, '', '/dashboard')
    }
  }, [searchParams])

  const loadUserData = async () => {
    if (!supabase) return
    
    try {
      const userId = localStorage.getItem('userId')
      
      if (!userId) {
        router.push('/')
        return
      }

      // Carregar dados do usuário do localStorage primeiro (fallback)
      const localUser = {
        id: userId,
        name: localStorage.getItem('userName') || 'Usuário',
        email: localStorage.getItem('userEmail') || '',
        initial_stress_level: parseInt(localStorage.getItem('userStressLevel') || '5'),
        created_at: new Date().toISOString(),
        is_premium: false
      }

      // Tentar carregar do banco
      try {
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('id', userId)
          .single()

        if (userData && !userError) {
          setUser(userData)
          setIsPremium(userData.is_premium || false)
        } else {
          setUser(localUser as User)
          setIsPremium(false)
        }
      } catch {
        setUser(localUser as User)
        setIsPremium(false)
      }

      // Carregar treinos do usuário
      try {
        const { data: trainingsData, error: trainingsError } = await supabase
          .from('trainings')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })

        if (trainingsError) {
          console.error('Erro ao carregar treinos:', trainingsError)
          setTrainings([])
        } else {
          // Adaptar dados do schema para o formato esperado
          const adaptedTrainings = (trainingsData || []).map(t => ({
            ...t,
            exercise: t.exercise_type || t.exercise || 'Treino',
            mood_after: typeof t.mood_after === 'string' ? parseInt(t.mood_after) : t.mood_after
          }))
          setTrainings(adaptedTrainings)
        }
      } catch (error) {
        console.error(error)
        setTrainings([])
      }
    } catch (error: any) {
      console.error(error)
      toast.error('Erro ao carregar dados')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('userId')
    localStorage.removeItem('userName')
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userStressLevel')
    if (supabase) {
      supabase.auth.signOut()
    }
    router.push('/')
    toast.success('Logout realizado com sucesso')
  }

  const handleNewTraining = () => {
    // Verificar limite de treinos gratuitos
    if (!isPremium && trainings.length >= FREE_TRAINING_LIMIT) {
      setShowPremiumDialog(true)
      return
    }
    setShowTrainingDialog(true)
  }

  const handleTrainingAdded = () => {
    loadUserData()
    setShowTrainingDialog(false)
    toast.success('Treino registrado com sucesso!')
    
    // Verificar se atingiu o limite após adicionar
    if (!isPremium && trainings.length + 1 >= FREE_TRAINING_LIMIT) {
      setTimeout(() => {
        setShowPremiumDialog(true)
      }, 1000)
    }
  }

  const exportToPDF = () => {
    if (!isPremium) {
      toast.error('Recurso exclusivo para membros Premium')
      return
    }

    const doc = new jsPDF()
    
    // Título
    doc.setFontSize(20)
    doc.text('MindHabit+ - Relatório de Progresso', 20, 20)
    
    // Informações do usuário
    doc.setFontSize(12)
    doc.text(`Nome: ${user?.name}`, 20, 40)
    doc.text(`Total de Treinos: ${trainings.length}`, 20, 50)
    doc.text(`Humor Médio: ${avgMood}/10`, 20, 60)
    doc.text(`Tempo Total: ${totalDuration} minutos`, 20, 70)
    
    // Histórico
    doc.setFontSize(14)
    doc.text('Histórico de Treinos:', 20, 90)
    
    doc.setFontSize(10)
    let yPos = 100
    trainings.slice(0, 20).forEach((training, index) => {
      const date = new Date(training.created_at).toLocaleDateString('pt-BR')
      doc.text(
        `${index + 1}. ${training.exercise} - ${training.duration}min - Humor: ${training.mood_after}/10 - ${date}`,
        20,
        yPos
      )
      yPos += 10
    })
    
    doc.save('mindhabit-relatorio.pdf')
    toast.success('Relatório exportado com sucesso!')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Brain className="w-12 h-12 animate-pulse mx-auto mb-4 text-purple-600" />
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!supabaseConfigured) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900 flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              Configuração necessária
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="border-orange-200 bg-orange-50 dark:bg-orange-900/20">
              <AlertCircle className="h-4 w-4 text-orange-600" />
              <AlertTitle className="text-orange-800 dark:text-orange-200">
                Supabase não configurado
              </AlertTitle>
              <AlertDescription className="text-orange-700 dark:text-orange-300">
                Para usar o dashboard, você precisa conectar sua conta Supabase em <strong>Configurações → Integrações</strong>.
              </AlertDescription>
            </Alert>
            <Button 
              onClick={() => router.push('/')}
              variant="outline"
              className="w-full"
            >
              Voltar para login
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!user) return null

  const avgMood = trainings.length > 0
    ? (trainings.reduce((sum, t) => sum + t.mood_after, 0) / trainings.length).toFixed(1)
    : '0'

  const totalDuration = trainings.reduce((sum, t) => sum + t.duration, 0)

  const filteredExercises = trainingPlans.filter(ex => ex.level === selectedLevel)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-purple-500 to-blue-600 p-2 rounded-xl">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                MindHabit+
              </h1>
              {isPremium && (
                <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0">
                  <Crown className="w-3 h-3 mr-1" />
                  Premium
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              {isPremium && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={exportToPDF}
                  className="gap-2"
                >
                  <FileDown className="w-4 h-4" />
                  Exportar PDF
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* User Profile Section */}
        <Card className="mb-8 shadow-xl border-0">
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <Avatar className="w-20 h-20 border-4 border-purple-200">
                <AvatarImage src={user.photo_url} />
                <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-600 text-white text-2xl">
                  {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <CardTitle className="text-2xl mb-1">{user.name}</CardTitle>
                <CardDescription className="text-base">{user.email}</CardDescription>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge variant="secondary" className="gap-1">
                    <Activity className="w-3 h-3" />
                    Estresse inicial: {user.initial_stress_level}/10
                  </Badge>
                  <Badge variant="secondary" className="gap-1">
                    <Calendar className="w-3 h-3" />
                    Membro desde {new Date(user.created_at).toLocaleDateString('pt-BR')}
                  </Badge>
                  {!isPremium && (
                    <Badge variant="outline" className="gap-1">
                      <Zap className="w-3 h-3" />
                      {FREE_TRAINING_LIMIT - trainings.length} treinos restantes
                    </Badge>
                  )}
                </div>
              </div>
              {!isPremium && (
                <Button
                  onClick={() => setShowPremiumDialog(true)}
                  className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 gap-2"
                >
                  <Crown className="w-4 h-4" />
                  Upgrade Premium
                </Button>
              )}
            </div>
          </CardHeader>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card className="shadow-lg border-0">
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Total de Treinos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-purple-600">{trainings.length}</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0">
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Tempo Total
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-600">{totalDuration} min</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0">
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Smile className="w-4 h-4" />
                Humor Médio
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-cyan-600">{avgMood}/10</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section - Premium Only */}
        {isPremium && trainings.length > 0 && (
          <Card className="mb-8 shadow-xl border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Gráficos Semanais
                <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0">
                  <Crown className="w-3 h-3 mr-1" />
                  Premium
                </Badge>
              </CardTitle>
              <CardDescription>
                Visualize sua evolução detalhada ao longo do tempo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProgressCharts trainings={trainings} />
            </CardContent>
          </Card>
        )}

        {/* Training Plans */}
        <Card className="mb-8 shadow-xl border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5" />
              Planos de Treino
            </CardTitle>
            <CardDescription>
              Escolha exercícios de acordo com seu nível
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={selectedLevel} onValueChange={(v) => setSelectedLevel(v as ExerciseLevel)}>
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="basico">Básico</TabsTrigger>
                <TabsTrigger value="intermediario">Intermediário</TabsTrigger>
                <TabsTrigger value="avancado">Avançado</TabsTrigger>
              </TabsList>

              <TabsContent value={selectedLevel} className="space-y-4">
                {filteredExercises.map((exercise) => (
                  <Card key={exercise.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg flex items-center gap-2">
                            {exercise.type === 'meditacao' ? (
                              <Heart className="w-5 h-5 text-pink-500" />
                            ) : (
                              <Brain className="w-5 h-5 text-purple-500" />
                            )}
                            {exercise.name}
                          </CardTitle>
                          <CardDescription className="mt-1">
                            {exercise.description}
                          </CardDescription>
                        </div>
                        <Badge variant="secondary" className="ml-2">
                          <Clock className="w-3 h-3 mr-1" />
                          {exercise.duration} min
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Instruções:
                        </p>
                        <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600 dark:text-gray-400">
                          {exercise.instructions.map((instruction, idx) => (
                            <li key={idx}>{instruction}</li>
                          ))}
                        </ol>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Training History */}
        <Card className="shadow-xl border-0">
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <CardTitle>Histórico de Treinos</CardTitle>
                <CardDescription>
                  Seus treinos mais recentes
                </CardDescription>
              </div>
              <Button 
                onClick={handleNewTraining}
                className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 gap-2"
              >
                <Plus className="w-4 h-4" />
                Novo Treino
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {trainings.length === 0 ? (
              <div className="text-center py-12">
                <Activity className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500 mb-4">Nenhum treino registrado ainda</p>
                <Button 
                  onClick={handleNewTraining}
                  variant="outline"
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Registrar primeiro treino
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {trainings.slice(0, 10).map((training) => (
                  <div 
                    key={training.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex-1 mb-3 sm:mb-0">
                      <h4 className="font-semibold text-lg mb-1">{training.exercise}</h4>
                      <div className="flex flex-wrap gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {training.duration} min
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(training.created_at).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </div>
                    <Badge 
                      variant="secondary"
                      className="gap-1"
                    >
                      <Smile className="w-3 h-3" />
                      Humor: {training.mood_after}/10
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Training Dialog */}
      {user && (
        <TrainingDialog
          open={showTrainingDialog}
          onOpenChange={setShowTrainingDialog}
          userId={user.id}
          onTrainingAdded={handleTrainingAdded}
        />
      )}

      {/* Premium Dialog */}
      {user && (
        <PremiumDialog
          open={showPremiumDialog}
          onOpenChange={setShowPremiumDialog}
          userId={user.id}
        />
      )}
    </div>
  )
}
