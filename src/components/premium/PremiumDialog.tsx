'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Crown, TrendingUp, Bell, FileDown, Sparkles, Check } from 'lucide-react'
import { loadStripe } from '@stripe/stripe-js'
import { toast } from 'sonner'

interface PremiumDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
}

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '')

export function PremiumDialog({ open, onOpenChange, userId }: PremiumDialogProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleUpgrade = async () => {
    setIsLoading(true)
    
    try {
      // Criar sessão de checkout do Stripe
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID,
        }),
      })

      const { sessionId } = await response.json()
      
      // Redirecionar para checkout do Stripe
      const stripe = await stripePromise
      if (stripe) {
        const { error } = await stripe.redirectToCheckout({ sessionId })
        if (error) {
          toast.error('Erro ao processar pagamento')
          console.error(error)
        }
      }
    } catch (error) {
      toast.error('Erro ao iniciar pagamento')
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-3 rounded-full">
              <Crown className="w-8 h-8 text-white" />
            </div>
          </div>
          <DialogTitle className="text-center text-2xl">
            Desbloqueie o Premium
          </DialogTitle>
          <DialogDescription className="text-center">
            Você atingiu o limite de 3 treinos gratuitos
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Preço */}
          <div className="text-center py-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg">
            <div className="text-4xl font-bold text-purple-600 dark:text-purple-400">
              R$ 9,90
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              por mês
            </div>
          </div>

          {/* Benefícios */}
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="bg-green-100 dark:bg-green-900/30 p-1 rounded-full mt-0.5">
                <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <div className="font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  Treinos Ilimitados
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Acesso completo a todos os exercícios
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-green-100 dark:bg-green-900/30 p-1 rounded-full mt-0.5">
                <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <div className="font-semibold flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  Gráficos Semanais
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Visualize sua evolução detalhada
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-green-100 dark:bg-green-900/30 p-1 rounded-full mt-0.5">
                <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <div className="font-semibold flex items-center gap-2">
                  <Bell className="w-4 h-4 text-cyan-600" />
                  Lembretes Diários
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Notificações para manter sua rotina
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-green-100 dark:bg-green-900/30 p-1 rounded-full mt-0.5">
                <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <div className="font-semibold flex items-center gap-2">
                  <FileDown className="w-4 h-4 text-orange-600" />
                  Exportação PDF
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Baixe relatórios do seu progresso
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-green-100 dark:bg-green-900/30 p-1 rounded-full mt-0.5">
                <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <div className="font-semibold">
                  Sem Anúncios
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Experiência limpa e focada
                </p>
              </div>
            </div>
          </div>

          {/* Botões */}
          <div className="space-y-2 pt-4">
            <Button
              onClick={handleUpgrade}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-semibold"
            >
              {isLoading ? 'Processando...' : 'Assinar Premium'}
            </Button>
            <Button
              onClick={() => onOpenChange(false)}
              variant="ghost"
              className="w-full"
            >
              Continuar com versão gratuita
            </Button>
          </div>

          <p className="text-xs text-center text-gray-500 dark:text-gray-400">
            Cancele a qualquer momento. Sem taxas ocultas.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
