'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAppStore } from '@/stores/app-store'
import { useToast } from '@/components/ui/toast'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import { User, Phone, Store, Moon, Bell, Save } from 'lucide-react'

const profileSchema = z.object({
  businessName: z.string().min(1, 'Nome do negócio obrigatório'),
  ownerName: z.string().optional(),
  phone: z.string().optional(),
})

type ProfileFormData = z.infer<typeof profileSchema>

export default function ConfiguracoesPage() {
  const { settings, updateSettings, theme } = useAppStore()
  const toast = useToast()

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileFormData>({ resolver: zodResolver(profileSchema) })

  useEffect(() => {
    setValue('businessName', settings.businessName || '')
    setValue('ownerName', settings.ownerName || '')
    setValue('phone', settings.phone || '')
  }, [settings, setValue])

  const onSubmit = (data: ProfileFormData) => {
    updateSettings({
      businessName: data.businessName,
      ownerName: data.ownerName || '',
      phone: data.phone || '',
    })
    toast.success('Perfil atualizado com sucesso!')
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Perfil */}
      <div className="bg-card border border-app rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <User className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-app">Perfil do Negócio</h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-app">Nome do negócio *</label>
            <div className="relative">
              <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                placeholder="Ex: Doces da Maria"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                {...register('businessName')}
              />
            </div>
            {errors.businessName && (
              <p className="text-xs text-red-500">{errors.businessName.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-app">Seu nome</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                placeholder="Ex: Maria Silva"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                {...register('ownerName')}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-app">Telefone / WhatsApp</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="tel"
                placeholder="(11) 99999-9999"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border bg-[var(--input-bg)] border-[var(--input-border)] text-app placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                {...register('phone')}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-gradient-to-r from-brand-primary to-brand-secondary text-white rounded-xl hover:opacity-90 transition-all"
            >
              <Save className="w-4 h-4" />
              Salvar Perfil
            </button>
          </div>
        </form>
      </div>

      {/* Aparência */}
      <div className="bg-card border border-app rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <Moon className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-app">Aparência</h2>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-app">Modo escuro</p>
            <p className="text-xs text-muted mt-0.5">
              {theme === 'dark' ? 'Tema escuro ativado' : 'Tema claro ativado'}
            </p>
          </div>
          <ThemeToggle />
        </div>
      </div>

      {/* Notificações (visual apenas) */}
      <div className="bg-card border border-app rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <Bell className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-app">Notificações</h2>
        </div>

        <div className="space-y-4">
          {[
            { label: 'Entregas do dia', description: 'Alertas sobre pedidos com entrega hoje', enabled: true },
            { label: 'Pedidos atrasados', description: 'Notificação quando um pedido está em atraso', enabled: true },
            { label: 'Relatório semanal', description: 'Resumo financeiro toda segunda-feira', enabled: false },
          ].map(({ label, description, enabled }) => (
            <div key={label} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-app">{label}</p>
                <p className="text-xs text-muted">{description}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked={enabled} />
                <div className="w-10 h-5 bg-gray-300 peer-focus:ring-2 peer-focus:ring-brand-primary/30 rounded-full peer peer-checked:bg-gradient-to-r peer-checked:from-brand-primary peer-checked:to-brand-secondary transition-colors" />
                <div className="absolute left-0.5 top-0.5 bg-white w-4 h-4 rounded-full transition-all peer-checked:translate-x-5 shadow-sm" />
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Dados locais */}
      <div className="bg-card border border-app rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-3">
          <h2 className="font-semibold text-app">Dados do Aplicativo</h2>
        </div>
        <p className="text-sm text-muted mb-4">
          Todos os seus dados são salvos localmente neste dispositivo. Não é necessário criar conta ou fazer login.
        </p>
        <button
          onClick={() => {
            if (confirm('Tem certeza que deseja apagar todos os dados? Esta ação não pode ser desfeita.')) {
              const keys = Object.keys(localStorage).filter((k) => k.startsWith('conflix:'))
              keys.forEach((k) => localStorage.removeItem(k))
              window.location.reload()
            }
          }}
          className="px-4 py-2 text-sm font-medium border border-red-300 dark:border-red-800 text-red-500 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          Apagar todos os dados
        </button>
      </div>
    </div>
  )
}
