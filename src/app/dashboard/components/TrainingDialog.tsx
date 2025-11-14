'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import type { TrainingFormData } from '@/lib/types'

interface TrainingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  onTrainingAdded: () => void
}

export function TrainingDialog({ open, onOpenChange, userId, onTrainingAdded }: TrainingDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState<TrainingFormData>({
    exercise: '',
    duration: 30,
    mood_after: 5
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!supabase) {
      toast.error('Supabase não configurado')
      return
    }
    
    setIsLoading(true)

    try {
      const { error } = await supabase
        .from('trainings')
        .insert([
          {
            user_id: userId,
            exercise_type: formData.exercise, // Usando exercise_type que existe no schema
            duration: formData.duration,
            mood_after: formData.mood_after.toString() // Convertendo para string pois o schema espera text
          }
        ])

      if (error) throw error

      // Reset form
      setFormData({
        exercise: '',
        duration: 30,
        mood_after: 5
      })

      onTrainingAdded()
    } catch (error: any) {
      toast.error('Erro ao registrar treino')
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar Novo Treino</DialogTitle>
          <DialogDescription>
            Adicione os detalhes do seu treino mental
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="exercise">Exercício/Atividade</Label>
            <Input
              id="exercise"
              placeholder="Ex: Meditação, Respiração, Yoga..."
              value={formData.exercise}
              onChange={(e) => setFormData({ ...formData, exercise: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="duration">Duração (minutos)</Label>
            <Input
              id="duration"
              type="number"
              min="1"
              max="180"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
              required
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="mood">
              Como você se sente após o treino? {formData.mood_after}/10
            </Label>
            <Slider
              id="mood"
              min={1}
              max={10}
              step={1}
              value={[formData.mood_after]}
              onValueChange={(value) => setFormData({ ...formData, mood_after: value[0] })}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>😔 Mal (1)</span>
              <span>😊 Ótimo (10)</span>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700"
              disabled={isLoading}
            >
              {isLoading ? 'Salvando...' : 'Salvar Treino'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
