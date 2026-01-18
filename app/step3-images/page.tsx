'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function Step3Images() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [generatedImages, setGeneratedImages] = useState<string[]>([])
  const [hasImportedData, setHasImportedData] = useState(false)
  
  const [prompts, setPrompts] = useState<string[]>(['', '', '', '', ''])

  // ✅ استرجاع الـ History عند التحميل
  useEffect(() => {
    const savedData = sessionStorage.getItem('step3-history')
    if (savedData) {
      const history = JSON.parse(savedData)
      setPrompts(history.prompts || prompts)
      setGeneratedImages(history.generatedImages || [])
      setCurrentImageIndex(history.currentImageIndex || 0)
    }
  }, [])

  // ✅ حفظ الـ History عند أي تغيير
  useEffect(() => {
    if (prompts.some(p => p) || generatedImages.some(img => img)) {
      const history = {
        prompts,
        generatedImages,
        currentImageIndex
      }
      sessionStorage.setItem('step3-history', JSON.stringify(history))
    }
  }, [prompts, generatedImages, currentImageIndex])

  useEffect(() => {
    const fromStep2 = searchParams.get('from') === 'step2'
    if (fromStep2) {
      handleImportFromStep2()
    }
  }, [searchParams])

  const handleImportFromStep2 = () => {
    const step2Data = sessionStorage.getItem('step2-output')
    if (step2Data) {
      const data = JSON.parse(step2Data)
      
      const importedPrompts = data.scenes.map((scene: any) => {
        return `${scene.title}\n\n${scene.description}`
      })
      
      setPrompts(importedPrompts)
      setHasImportedData(true)
    }
  }

  const generateImage = async (sceneIndex: number) => {
    if (!prompts[sceneIndex] || !prompts[sceneIndex].trim()) {
      alert('يرجى إدخال البرومبت أولاً')
      return
    }

    setLoading(true)
    
    try {
      const tempScene = {
        sceneNumber: sceneIndex + 1,
        title: `مشهد ${sceneIndex + 1}`,
        description: prompts[sceneIndex]
      }

      const requestBody = {
        scenes: [tempScene],
        sceneIndex: 0
      }
      
      console.log('📤 Generating image for scene:', sceneIndex, requestBody)
      
      const response = await fetch('http://localhost:5678/webhook/generate-scenes-images', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })
      
      if (!response.ok) {
        throw new Error('Failed to generate image')
      }
      
      const data = await response.json()
      console.log('📥 Image response:', data)
      
      let imageUrl = ''
      
      if (Array.isArray(data) && data.length > 0 && data[0].data && data[0].data.url) {
        imageUrl = data[0].data.url
      } else if (data.data && data.data.url) {
        imageUrl = data.data.url
      } else {
        throw new Error('Invalid image response format')
      }
      
      const updatedImages = [...generatedImages]
      updatedImages[sceneIndex] = imageUrl
      setGeneratedImages(updatedImages)
      
      setLoading(false)
      
    } catch (error) {
      console.error('❌ Error generating image:', error)
      setLoading(false)
      alert('فشل توليد الصورة.')
    }
  }

  const handleGenerateImage = () => {
    generateImage(currentImageIndex)
  }

  const handleRegenerateImage = () => {
    generateImage(currentImageIndex)
  }

  const handleFinish = () => {
    const tempScenes = prompts.map((prompt, index) => ({
      sceneNumber: index + 1,
      title: `مشهد ${index + 1}`,
      description: prompt
    }))

    const step3Output = {
      scenes: tempScenes,
      prompts: prompts,
      generatedImages: generatedImages
    }
    
    sessionStorage.setItem('step3-output', JSON.stringify(step3Output))
    router.push('/step4-image-editing?from=step3')
  }

  const handlePreviousImage = () => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1)
    }
  }

  const handleNextImage = () => {
    if (currentImageIndex < 4) {
      setCurrentImageIndex(currentImageIndex + 1)
    }
  }

  const handlePromptChange = (value: string) => {
    const updatedPrompts = [...prompts]
    updatedPrompts[currentImageIndex] = value
    setPrompts(updatedPrompts)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">
            ← العودة للرئيسية
          </Link>
          <div className="bg-blue-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-blue-500/30">
            <span className="text-blue-300 font-semibold">الخطوة 3: توليد الصور</span>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-8">
          
          <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-700">
            <div className="text-4xl">🖼️</div>
            <div>
              <h1 className="text-2xl font-bold text-white">توليد الصور</h1>
              <p className="text-gray-400 text-sm">توليد صور واقعية من البرومبتات</p>
            </div>
          </div>

          {/* Import Button */}
          {!hasImportedData && (
            <div className="mb-6">
              <button
                onClick={handleImportFromStep2}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-all"
              >
                📥 استيراد المشاهد من الخطوة 2 (اختياري)
              </button>
            </div>
          )}

          {hasImportedData && (
            <div className="mb-6 bg-green-500/10 border-r-4 border-green-500 p-3 rounded">
              <p className="text-sm text-green-400 font-semibold">
                ✅ تم استيراد 5 برومبتات من الخطوة 2
              </p>
            </div>
          )}

          {/* Progress Bar */}
          <div className="bg-blue-500/10 border-r-4 border-blue-500 rounded p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-blue-300 font-semibold">
                🖼️ الصورة {currentImageIndex + 1} من 5
              </p>
              <span className="text-xs text-blue-400 font-medium">
                {generatedImages.filter(img => img).length} / 5 تم التوليد
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all"
                style={{ width: `${((generatedImages.filter(img => img).length) / 5) * 100}%` }}
              />
            </div>
          </div>

          {/* Current Scene */}
          <div className="grid lg:grid-cols-2 gap-6">
            
            {/* Left: Prompt Input */}
            <div>
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">
                    {currentImageIndex + 1}
                  </div>
                  <h4 className="flex-1 text-lg font-bold text-white text-right" dir="rtl">
                    البرومبت {currentImageIndex + 1}
                  </h4>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    وصف الصورة المطلوبة *
                  </label>
                  <textarea
                    value={prompts[currentImageIndex]}
                    onChange={(e) => handlePromptChange(e.target.value)}
                    className="w-full p-3 bg-slate-800 border-2 border-blue-500 text-white rounded-lg focus:border-blue-400 focus:outline-none min-h-[200px] text-sm text-right resize-none"
                    dir="rtl"
                    placeholder="أدخل وصف الصورة المطلوبة..."
                  />
                </div>

                {!generatedImages[currentImageIndex] ? (
                  <button 
                    onClick={handleGenerateImage}
                    disabled={loading || !prompts[currentImageIndex].trim()}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? '⏳ جاري التوليد...' : '🚀 توليد الصورة'}
                  </button>
                ) : (
                  <button 
                    onClick={handleRegenerateImage}
                    disabled={loading}
                    className="w-full py-3 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 transition-all disabled:opacity-50"
                  >
                    🔄 إعادة توليد الصورة
                  </button>
                )}
              </div>
            </div>

            {/* Right: Generated Image */}
            <div>
              <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden min-h-[400px]">
                {loading ? (
                  <div className="flex items-center justify-center h-[400px]">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                      <p className="text-gray-300 font-semibold">جاري توليد الصورة...</p>
                      <p className="text-gray-500 text-sm mt-2">قد يستغرق هذا دقيقة</p>
                    </div>
                  </div>
                ) : generatedImages[currentImageIndex] ? (
                  <img 
                    src={generatedImages[currentImageIndex]} 
                    alt={`Scene ${currentImageIndex + 1}`}
                    className="w-full h-auto"
                  />
                ) : (
                  <div className="flex items-center justify-center h-[400px]">
                    <div className="text-center text-gray-500">
                      <div className="text-6xl mb-4">🖼️</div>
                      <p className="mb-4 text-gray-400">لم يتم توليد الصورة بعد</p>
                      <p className="text-sm text-gray-600">اكتب البرومبت واضغط "توليد الصورة"</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Navigation & Actions */}
          <div className="mt-6 space-y-3">
            {/* Navigation */}
            <div className="flex gap-3">
              <button
                onClick={handlePreviousImage}
                disabled={currentImageIndex === 0 || loading}
                className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← السابق
              </button>
              <button
                onClick={handleNextImage}
                disabled={currentImageIndex === 4 || loading}
                className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                التالي →
              </button>
            </div>

            {/* Finish Button */}
            {generatedImages.filter(img => img).length === 5 && (
              <button
                onClick={handleFinish}
                className="w-full bg-green-600 text-white py-4 rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg"
              >
                ✓ حفظ والانتقال للخطوة 4
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  )
}