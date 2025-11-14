'use client'

import { Training } from '@/lib/types'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface ProgressChartsProps {
  trainings: Training[]
}

export function ProgressCharts({ trainings }: ProgressChartsProps) {
  // Preparar dados para gráficos semanais
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return date.toISOString().split('T')[0]
  })

  const weeklyData = last7Days.map(date => {
    const dayTrainings = trainings.filter(t => 
      t.created_at.split('T')[0] === date
    )
    
    const avgMood = dayTrainings.length > 0
      ? dayTrainings.reduce((sum, t) => sum + t.mood_after, 0) / dayTrainings.length
      : 0

    const totalDuration = dayTrainings.reduce((sum, t) => sum + t.duration, 0)

    return {
      date: new Date(date).toLocaleDateString('pt-BR', { weekday: 'short' }),
      humor: Math.round(avgMood * 10) / 10,
      treinos: dayTrainings.length,
      minutos: totalDuration
    }
  })

  return (
    <div className="space-y-8">
      {/* Gráfico de Humor */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Evolução do Humor</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 10]} />
            <Tooltip />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="humor" 
              stroke="#8b5cf6" 
              strokeWidth={2}
              name="Humor (0-10)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de Treinos */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Frequência de Treinos</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="treinos" fill="#3b82f6" name="Treinos" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de Tempo */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Tempo de Treino (minutos)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="minutos" fill="#06b6d4" name="Minutos" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
