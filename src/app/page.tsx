'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Slider } from '@/components/ui/slider'
import { Brain, LogIn, UserPlus, AlertCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import type { RegisterFormData, LoginFormData } from '@/lib/types'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export default function Home() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [supabaseConfigured, setSupabaseConfigured] = useState(false)
  
  // Register form state
  const [registerData, setRegisterData] = useState<RegisterFormData>({
    name: '',
    email: '',
    password: '',
    initial_stress_level: 5
  })

  // Login form state
  const [loginData, setLoginData] = useState<LoginFormData>({
    email: '',
    password: ''
  })

  useEffect(() => {
    // Verificar se Supabase está configurado
    setSupabaseConfigured(!!supabase)
  }, [])

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!supabase) {
      toast.error('Supabase não configurado. Configure nas integrações.')
      return
    }
    
    setIsLoading(true)

    try {
      // Criar usuário no Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: registerData.email,
        password: registerData.password,
        options: {
          data: {
            name: registerData.name,
            initial_stress_level: registerData.initial_stress_level,
          }
        }
      })

      if (authError) throw authError

      if (!authData.user) {
        throw new Error('Erro ao criar usuário')
      }

      // Tentar criar perfil do usuário na tabela users (com verificação de duplicação)
      try {
        // Verificar se usuário já existe
        const { data: existingUser } = await supabase
          .from('users')
          .select('id')
          .eq('id', authData.user.id)
          .single()

        // Só inserir se não existir
        if (!existingUser) {
          const { error: profileError } = await supabase
            .from('users')
            .insert([
              {
                id: authData.user.id,
                email: registerData.email,
                name: registerData.name,
                initial_stress_level: registerData.initial_stress_level,
              }
            ])

          // Se houver erro de permissão ou duplicação, continuar mesmo assim
          if (profileError && !profileError.message.includes('permission') && profileError.code !== '23505') {
            console.error('Erro ao criar perfil:', profileError)
          }
        }
      } catch (profileError) {
        console.error('Erro ao criar perfil:', profileError)
        // Continuar mesmo com erro - dados estão no metadata
      }

      toast.success('Conta criada com sucesso! Você já pode fazer login.')
      
      // Salvar dados do usuário no localStorage
      if (authData.user?.id) {
        localStorage.setItem('userId', authData.user.id)
        localStorage.setItem('userName', registerData.name)
        localStorage.setItem('userEmail', registerData.email)
        localStorage.setItem('userStressLevel', registerData.initial_stress_level.toString())
        
        // Redirecionar para dashboard
        setTimeout(() => {
          router.push('/dashboard')
        }, 1000)
      }
    } catch (error: any) {
      console.error('Erro no cadastro:', error)
      
      // Mensagens de erro mais amigáveis
      if (error.message.includes('already registered')) {
        toast.error('Este e-mail já está cadastrado. Faça login.')
      } else if (error.message.includes('Invalid email')) {
        toast.error('E-mail inválido. Verifique e tente novamente.')
      } else if (error.message.includes('Password')) {
        toast.error('A senha deve ter pelo menos 6 caracteres.')
      } else {
        toast.error(error.message || 'Erro ao criar conta')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!supabase) {
      toast.error('Supabase não configurado. Configure nas integrações.')
      return
    }
    
    setIsLoading(true)

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: loginData.email,
        password: loginData.password,
      })

      if (authError) {
        // Mensagens de erro mais amigáveis
        if (authError.message.includes('Invalid login credentials')) {
          throw new Error('E-mail ou senha incorretos. Verifique e tente novamente.')
        } else if (authError.message.includes('Email not confirmed')) {
          throw new Error('Confirme seu e-mail antes de fazer login. Verifique sua caixa de entrada.')
        } else {
          throw authError
        }
      }

      if (!authData.user) {
        throw new Error('Erro ao fazer login')
      }

      toast.success('Login realizado com sucesso!')
      
      // Buscar dados do usuário
      try {
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('id', authData.user.id)
          .single()

        if (userData) {
          localStorage.setItem('userId', userData.id)
          localStorage.setItem('userName', userData.name)
          localStorage.setItem('userEmail', userData.email)
          localStorage.setItem('userStressLevel', userData.initial_stress_level.toString())
        } else {
          // Usar dados do metadata se não houver na tabela
          localStorage.setItem('userId', authData.user.id)
          localStorage.setItem('userName', authData.user.user_metadata?.name || 'Usuário')
          localStorage.setItem('userEmail', authData.user.email || '')
          localStorage.setItem('userStressLevel', authData.user.user_metadata?.initial_stress_level?.toString() || '5')
        }
      } catch (error) {
        // Usar dados do metadata se houver erro
        localStorage.setItem('userId', authData.user.id)
        localStorage.setItem('userName', authData.user.user_metadata?.name || 'Usuário')
        localStorage.setItem('userEmail', authData.user.email || '')
        localStorage.setItem('userStressLevel', authData.user.user_metadata?.initial_stress_level?.toString() || '5')
      }
      
      router.push('/dashboard')
    } catch (error: any) {
      console.error('Erro no login:', error)
      toast.error(error.message || 'Erro ao fazer login')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="bg-gradient-to-br from-purple-500 to-blue-600 p-3 rounded-2xl shadow-lg">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              MindHabit+
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Treine sua mente, monitore seu bem-estar
          </p>
        </div>

        {/* Supabase Warning */}
        {!supabaseConfigured && (
          <Alert className="mb-6 border-orange-200 bg-orange-50 dark:bg-orange-900/20">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <AlertTitle className="text-orange-800 dark:text-orange-200">
              Configuração necessária
            </AlertTitle>
            <AlertDescription className="text-orange-700 dark:text-orange-300">
              Conecte sua conta Supabase em <strong>Configurações → Integrações</strong> para usar o app.
            </AlertDescription>
          </Alert>
        )}

        {/* Auth Forms */}
        <Card className="shadow-2xl border-0">
          <CardHeader>
            <CardTitle>Bem-vindo</CardTitle>
            <CardDescription>
              Entre na sua conta ou crie uma nova para começar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">
                  <LogIn className="w-4 h-4 mr-2" />
                  Login
                </TabsTrigger>
                <TabsTrigger value="register">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Cadastro
                </TabsTrigger>
              </TabsList>

              {/* Login Tab */}
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">E-mail</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="seu@email.com"
                      value={loginData.email}
                      onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                      required
                      disabled={!supabaseConfigured}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Senha</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={loginData.password}
                      onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                      required
                      disabled={!supabaseConfigured}
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700"
                    disabled={isLoading || !supabaseConfigured}
                  >
                    {isLoading ? 'Entrando...' : 'Entrar'}
                  </Button>
                </form>
              </TabsContent>

              {/* Register Tab */}
              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-name">Nome completo</Label>
                    <Input
                      id="register-name"
                      type="text"
                      placeholder="Seu nome"
                      value={registerData.name}
                      onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                      required
                      disabled={!supabaseConfigured}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-email">E-mail</Label>
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="seu@email.com"
                      value={registerData.email}
                      onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                      required
                      disabled={!supabaseConfigured}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-password">Senha</Label>
                    <Input
                      id="register-password"
                      type="password"
                      placeholder="••••••••"
                      value={registerData.password}
                      onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                      required
                      minLength={6}
                      disabled={!supabaseConfigured}
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="stress-level">
                      Nível inicial de estresse: {registerData.initial_stress_level}
                    </Label>
                    <Slider
                      id="stress-level"
                      min={1}
                      max={10}
                      step={1}
                      value={[registerData.initial_stress_level]}
                      onValueChange={(value) => 
                        setRegisterData({ ...registerData, initial_stress_level: value[0] })
                      }
                      className="w-full"
                      disabled={!supabaseConfigured}
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Baixo (1)</span>
                      <span>Alto (10)</span>
                    </div>
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700"
                    disabled={isLoading || !supabaseConfigured}
                  >
                    {isLoading ? 'Criando conta...' : 'Criar conta'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Cuide da sua saúde mental com treinos personalizados
        </p>
      </div>
    </div>
  )
}
