"use client"

import { useState, useEffect } from "react"
import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

const ADMIN_EMAIL = "m4sterhelisond4shii28113579@gmail.com"
const ADMIN_USERNAME = "whoisdsh"

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [language, setLanguage] = useState("pt-BR")
  const [isDev, setIsDev] = useState(false)
  const [isBooster, setIsBooster] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const devStatus = localStorage.getItem("isDev")
    const boosterStatus = localStorage.getItem("isBooster")
    setIsDev(devStatus === "true")
    setIsBooster(boosterStatus === "true")
    
    // Check if user is admin
    if (session?.user?.email === ADMIN_EMAIL || session?.user?.name === ADMIN_USERNAME) {
      setIsAdmin(true)
    }
  }, [session])

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" })
    onClose()
  }

  const toggleDev = () => {
    if (!isAdmin) return
    const newStatus = !isDev
    setIsDev(newStatus)
    localStorage.setItem("isDev", newStatus.toString())
    // Force page reload to apply changes
    window.location.reload()
  }

  const toggleBooster = () => {
    if (!isAdmin) return
    const newStatus = !isBooster
    setIsBooster(newStatus)
    localStorage.setItem("isBooster", newStatus.toString())
    // Force page reload to apply changes
    window.location.reload()
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      {/* Backdrop overlay escuro com blur */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-[9998] bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Modal */}
      <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-32 p-4 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="bg-[#0f0f0f]/95 rounded-2xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto border border-purple-500/50 shadow-2xl pointer-events-auto backdrop-blur-md">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Configurações</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors text-2xl"
          >
            ×
          </button>
        </div>

        {/* User Info */}
        {session && (
          <div className="glass-light rounded-xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold">
                {session.user?.name?.[0] || "U"}
              </div>
              <div>
                <p className="text-white font-semibold">{session.user?.name}</p>
                <p className="text-gray-400 text-sm">{session.user?.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* Language */}
        <div className="mb-6">
          <label className="text-gray-400 text-sm mb-2 block">Idioma</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full bg-[#1a1a1a] text-white px-4 py-3 rounded-xl border border-[#404249] focus:border-purple-500 focus:outline-none"
          >
            <option value="pt-BR">Português (Brasil)</option>
            <option value="en-US">English (US)</option>
            <option value="es-ES">Español</option>
          </select>
        </div>

        {/* Role Settings - Only for Admin */}
        {isAdmin && (
          <div className="mb-6">
            <label className="text-gray-400 text-sm mb-3 block">Modo de Desenvolvimento (Admin Only)</label>
            <div className="space-y-3">
              <div className="flex items-center justify-between glass-light rounded-xl p-4">
                <div>
                  <p className="text-white font-semibold">Modo Dev</p>
                  <p className="text-gray-400 text-xs">Acesso completo ao painel de desenvolvimento</p>
                </div>
                <button
                  onClick={toggleDev}
                  className={`w-14 h-8 rounded-full p-1 transition-colors ${isDev ? 'bg-purple-600' : 'bg-[#404249]'}`}
                >
                  <div className={`w-6 h-6 rounded-full bg-white transition-transform ${isDev ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>
              <div className="flex items-center justify-between glass-light rounded-xl p-4">
                <div>
                  <p className="text-white font-semibold">Modo Booster</p>
                  <p className="text-gray-400 text-xs">Acesso às funções de booster</p>
                </div>
                <button
                  onClick={toggleBooster}
                  className={`w-14 h-8 rounded-full p-1 transition-colors ${isBooster ? 'bg-purple-600' : 'bg-[#404249]'}`}
                >
                  <div className={`w-6 h-6 rounded-full bg-white transition-transform ${isBooster ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quick Links */}
        <div className="mb-6">
          <label className="text-gray-400 text-sm mb-3 block">Acesso Rápido</label>
          <div className="space-y-2">
            {(isAdmin || isDev) && (
              <button
                onClick={() => {
                  router.push("/admin")
                  onClose()
                }}
                className="w-full glass-light rounded-xl p-4 text-left hover:bg-white/10 transition-colors"
              >
                <p className="text-white font-semibold">Painel Admin</p>
                <p className="text-gray-400 text-xs">Ver impulsos concluídos</p>
              </button>
            )}
            {(isAdmin || isBooster || isDev) && (
              <button
                onClick={() => {
                  router.push("/booster")
                  onClose()
                }}
                className="w-full glass-light rounded-xl p-4 text-left hover:bg-white/10 transition-colors"
              >
                <p className="text-white font-semibold">Painel Booster</p>
                <p className="text-gray-400 text-xs">Gerenciar pedidos ativos</p>
              </button>
            )}
            {(isAdmin || isDev) && (
              <button
                onClick={() => {
                  router.push("/dev")
                  onClose()
                }}
                className="w-full glass-light rounded-xl p-4 text-left hover:bg-white/10 transition-colors"
              >
                <p className="text-white font-semibold">Painel Dev</p>
                <p className="text-gray-400 text-xs">Ferramentas de desenvolvimento</p>
              </button>
            )}
            <button
              onClick={() => {
                router.push("/profile")
                onClose()
              }}
              className="w-full glass-light rounded-xl p-4 text-left hover:bg-white/10 transition-colors"
            >
              <p className="text-white font-semibold">Perfil</p>
              <p className="text-gray-400 text-xs">Editar informações da conta</p>
            </button>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full py-3 bg-red-600/20 border border-red-600/50 text-red-400 rounded-xl font-semibold hover:bg-red-600/30 transition-colors"
        >
          Sair da Conta
        </button>
      </motion.div>
      </div>
    </AnimatePresence>
  )
}
