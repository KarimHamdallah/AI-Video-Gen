'use client'

import { Suspense } from 'react'
import Step6VoicesContent from './Step6VoicesContent'

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-orange-500 border-t-transparent mx-auto mb-4"></div>
        <p className="text-white text-xl font-semibold">جاري التحميل...</p>
      </div>
    </div>
  )
}

export default function Step6Voices() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Step6VoicesContent />
    </Suspense>
  )
}