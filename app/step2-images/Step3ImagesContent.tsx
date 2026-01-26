'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

type SceneSettings = {
  aspectRatio: string
  resolution: string
  imageSlots: Array<{
    url: string
    uploading: boolean
    hasUrl: boolean
  }>
}

export default function Step2Images() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [enhancing, setEnhancing] = useState(false)
  const [mode, setMode] = useState<'single' | 'multi'>('single')
  const [totalScenes, setTotalScenes] = useState(1)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [generatedImages, setGeneratedImages] = useState<string[]>([])
  
  const [prompts, setPrompts] = useState<string[]>([''])
  const [sceneSettings, setSceneSettings] = useState<SceneSettings[]>([
    {
      aspectRatio: '4:3',
      resolution: '2K',
      imageSlots: []
    }
  ])

  const [bulkGenerating, setBulkGenerating] = useState(false)
  const [bulkProgress, setBulkProgress] = useState(0)
  const [hasSavedScenes, setHasSavedScenes] = useState(false)

  const MAX_IMAGES = 14
  const IMGBB_API_KEY = '025813f6558b39d1223c0d2d3cf2f470'

  const aspectRatios = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9']
  const resolutions = ['1K', '2K', '4K']

  const isAnyImageUploading = sceneSettings[currentImageIndex]?.imageSlots.some(slot => slot.uploading) || false

  useEffect(() => {
    const scenesData = sessionStorage.getItem('scenes-output')
    if (scenesData) {
      try {
        const data = JSON.parse(scenesData)
        if (data.scenes && data.scenes.length > 0) {
          setHasSavedScenes(true)
        }
      } catch (error) {
        console.error('Error parsing scenes data:', error)
      }
    }
  }, [])

  const loadScenesFromStorage = () => {
    const scenesData = sessionStorage.getItem('scenes-output')
    if (scenesData) {
      try {
        const data = JSON.parse(scenesData)
        const scenes = data.scenes || []
        
        if (scenes.length > 0) {
          setMode('multi')
          setTotalScenes(scenes.length)
          
          const extractedPrompts = scenes.map((scene: any) => 
            scene.imageDescription || ''
          )
          setPrompts(extractedPrompts)
          setGeneratedImages(new Array(scenes.length).fill(''))
          
          const initialSettings: SceneSettings[] = scenes.map(() => ({
            aspectRatio: '4:3',
            resolution: '2K',
            imageSlots: []
          }))
          setSceneSettings(initialSettings)
          setCurrentImageIndex(0)
          
          console.log('✅ Loaded scenes:', scenes.length)
        } else {
          alert('لا توجد مشاهد محفوظة')
        }
      } catch (error) {
        console.error('❌ Error loading scenes:', error)
        alert('فشل تحميل المشاهد')
      }
    } else {
      alert('لا توجد مشاهد محفوظة')
    }
  }

  const handleImportScenes = () => {
    loadScenesFromStorage()
  }

  useEffect(() => {
    const fromStep1 = searchParams.get('from') === 'step1'
    
    if (fromStep1) {
      loadScenesFromStorage()
    } else {
      setMode('single')
      setTotalScenes(1)
      setPrompts([''])
      setGeneratedImages([''])
      setSceneSettings([{
        aspectRatio: '4:3',
        resolution: '2K',
        imageSlots: []
      }])
    }
  }, [searchParams])

  useEffect(() => {
    if (prompts.some(p => p) || generatedImages.some(img => img)) {
      const history = {
        mode,
        totalScenes,
        prompts,
        generatedImages,
        currentImageIndex,
        sceneSettings
      }
      sessionStorage.setItem('step2-images-history', JSON.stringify(history))
    }
  }, [mode, totalScenes, prompts, generatedImages, currentImageIndex, sceneSettings])

  useEffect(() => {
    const savedData = sessionStorage.getItem('step2-images-history')
    if (savedData && !searchParams.get('from')) {
      const history = JSON.parse(savedData)
      setMode(history.mode || 'single')
      setTotalScenes(history.totalScenes || 1)
      setPrompts(history.prompts || [''])
      setGeneratedImages(history.generatedImages || [''])
      setCurrentImageIndex(history.currentImageIndex || 0)
      setSceneSettings(history.sceneSettings || [{
        aspectRatio: '4:3',
        resolution: '2K',
        imageSlots: []
      }])
    }
  }, [])

  const uploadToImageBB = async (file: File, slotIndex: number): Promise<string> => {
    setSceneSettings(prev => {
      const updated = [...prev]
      const currentSlots = [...updated[currentImageIndex].imageSlots]
      currentSlots[slotIndex] = {
        ...currentSlots[slotIndex],
        uploading: true
      }
      updated[currentImageIndex] = {
        ...updated[currentImageIndex],
        imageSlots: currentSlots
      }
      return updated
    })
    
    try {
      const formData = new FormData()
      formData.append('image', file)
      
      const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
        method: 'POST',
        body: formData
      })
      
      if (!response.ok) throw new Error('Failed to upload image')
      
      const data = await response.json()
      const imageUrl = data.data.url
      
      setSceneSettings(prev => {
        const updated = [...prev]
        const currentSlots = [...updated[currentImageIndex].imageSlots]
        currentSlots[slotIndex] = {
          uploading: false,
          url: imageUrl,
          hasUrl: true
        }
        updated[currentImageIndex] = {
          ...updated[currentImageIndex],
          imageSlots: currentSlots
        }
        return updated
      })
      
      console.log('✅ Image uploaded successfully:', imageUrl)
      return imageUrl
      
    } catch (error) {
      console.error('❌ ImageBB upload error:', error)
      
      setSceneSettings(prev => {
        const updated = [...prev]
        const currentSlots = [...updated[currentImageIndex].imageSlots]
        currentSlots[slotIndex] = {
          ...currentSlots[slotIndex],
          uploading: false
        }
        updated[currentImageIndex] = {
          ...updated[currentImageIndex],
          imageSlots: currentSlots
        }
        return updated
      })
      
      alert('فشل رفع الصورة')
      throw error
    }
  }

  const handleAddImageSlot = () => {
    const currentSlots = sceneSettings[currentImageIndex]?.imageSlots || []
    if (currentSlots.length < MAX_IMAGES) {
      setSceneSettings(prev => {
        const updated = [...prev]
        updated[currentImageIndex] = {
          ...updated[currentImageIndex],
          imageSlots: [...currentSlots, { url: '', uploading: false, hasUrl: false }]
        }
        return updated
      })
    }
  }

  const handleUrlChange = (slotIndex: number, url: string) => {
    setSceneSettings(prev => {
      const updated = [...prev]
      const currentSlots = [...updated[currentImageIndex].imageSlots]
      currentSlots[slotIndex] = {
        ...currentSlots[slotIndex],
        url: url,
        hasUrl: url.trim() !== ''
      }
      updated[currentImageIndex] = {
        ...updated[currentImageIndex],
        imageSlots: currentSlots
      }
      return updated
    })
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, slotIndex: number) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    
    try {
      const file = files[0]
      await uploadToImageBB(file, slotIndex)
    } catch (error) {
      console.error('Error uploading file:', error)
    }
  }

  const handleRemoveImage = (slotIndex: number) => {
    setSceneSettings(prev => {
      const updated = [...prev]
      const currentSlots = updated[currentImageIndex].imageSlots.filter((_, index) => index !== slotIndex)
      updated[currentImageIndex] = {
        ...updated[currentImageIndex],
        imageSlots: currentSlots
      }
      return updated
    })
  }

  const handleAspectRatioChange = (value: string) => {
    setSceneSettings(prev => {
      const updated = [...prev]
      updated[currentImageIndex] = {
        ...updated[currentImageIndex],
        aspectRatio: value
      }
      return updated
    })
  }

  const handleResolutionChange = (value: string) => {
    setSceneSettings(prev => {
      const updated = [...prev]
      updated[currentImageIndex] = {
        ...updated[currentImageIndex],
        resolution: value
      }
      return updated
    })
  }

  const handleEnhancePrompt = async () => {
    if (!prompts[currentImageIndex]?.trim()) {
      alert('يرجى إدخال الوصف أولاً')
      return
    }

    setEnhancing(true)
    
    try {
      const response = await fetch('http://localhost:5678/webhook/enhance-prompt-for-image-gen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDescription: prompts[currentImageIndex]
        })
      })
      
      if (!response.ok) throw new Error('Failed to enhance prompt')
      
      const data = await response.json()
      let enhancedPrompt = ''
      
      if (Array.isArray(data) && data.length > 0 && data[0].CleanedPrompt) {
        enhancedPrompt = data[0].CleanedPrompt
      } else if (data.CleanedPrompt) {
        enhancedPrompt = data.CleanedPrompt
      } else {
        throw new Error('Invalid response format')
      }
      
      setPrompts(prev => {
        const updated = [...prev]
        updated[currentImageIndex] = enhancedPrompt
        return updated
      })
      
      setEnhancing(false)
      
    } catch (error) {
      console.error('❌ Error enhancing prompt:', error)
      setEnhancing(false)
      alert('فشل تحسين الوصف')
    }
  }

  const handleGenerateImage = async () => {
    if (!prompts[currentImageIndex]?.trim()) {
      alert('يرجى إدخال البرومبت أولاً')
      return
    }

    if (isAnyImageUploading) {
      alert('يرجى الانتظار حتى تنتهي عملية رفع الصور')
      return
    }

    setLoading(true)
    
    try {
      const currentSettings = sceneSettings[currentImageIndex]
      const referenceImages = currentSettings.imageSlots
        .filter(slot => slot.url && slot.url.trim() !== '')
        .map(slot => slot.url)

      const requestBody = {
        scenes: [{
          sceneNumber: currentImageIndex + 1,
          title: `مشهد ${currentImageIndex + 1}`,
          description: prompts[currentImageIndex]
        }],
        sceneIndex: 0,
        aspectRatio: currentSettings.aspectRatio,
        resolution: currentSettings.resolution,
        referenceImages: referenceImages
      }
      
      const response = await fetch('http://localhost:5678/webhook/generate-scenes-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      })
      
      if (!response.ok) throw new Error('Failed to generate image')
      
      const data = await response.json()
      
      let imageUrl = ''
      
      if (Array.isArray(data) && data.length > 0) {
        if (data[0].data?.url) imageUrl = data[0].data.url
        else if (data[0].url) imageUrl = data[0].url
        else if (typeof data[0] === 'string') imageUrl = data[0]
      } else if (data.data?.url) imageUrl = data.data.url
      else if (data.url) imageUrl = data.url
      else if (typeof data === 'string') imageUrl = data
      
      if (!imageUrl) throw new Error('No image URL found')
      
      setGeneratedImages(prev => {
        const updated = [...prev]
        updated[currentImageIndex] = imageUrl
        return updated
      })
      
      setLoading(false)
      
    } catch (error) {
      console.error('❌ Error generating image:', error)
      setLoading(false)
      alert('فشل توليد الصورة')
    }
  }

  const handleGenerateAllImages = async () => {
    if (prompts.some(p => !p?.trim())) {
      alert('يرجى التأكد من أن جميع المشاهد لها أوصاف')
      return
    }

    setBulkGenerating(true)
    setBulkProgress(0)
    
    try {
      const promises = prompts.map(async (prompt, index) => {
        const settings = sceneSettings[index]
        const referenceImages = settings.imageSlots
          .filter(slot => slot.url && slot.url.trim() !== '')
          .map(slot => slot.url)

        const requestBody = {
          scenes: [{
            sceneNumber: index + 1,
            title: `مشهد ${index + 1}`,
            description: prompt
          }],
          sceneIndex: 0,
          aspectRatio: settings.aspectRatio,
          resolution: settings.resolution,
          referenceImages: referenceImages
        }
        
        console.log(`📤 Request ${index + 1}/${prompts.length}`)
        
        try {
          const response = await fetch('http://localhost:5678/webhook/generate-scenes-images', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
          })
          
          if (!response.ok) return { index, imageUrl: null }
          
          const data = await response.json()
          
          let imageUrl = ''
          
          if (Array.isArray(data) && data.length > 0) {
            if (data[0].data?.url) imageUrl = data[0].data.url
            else if (data[0].url) imageUrl = data[0].url
            else if (typeof data[0] === 'string') imageUrl = data[0]
          } else if (data.data?.url) imageUrl = data.data.url
          else if (data.url) imageUrl = data.url
          else if (typeof data === 'string') imageUrl = data
          
          console.log(`✅ Image ${index + 1} done`)
          return { index, imageUrl: imageUrl || null }
          
        } catch (error) {
          console.error(`❌ Error ${index + 1}:`, error)
          return { index, imageUrl: null }
        }
      })
      
      console.log('⏳ Waiting...')
      const results = await Promise.all(promises)
      console.log('✅ All done!')
      
      setGeneratedImages(prev => {
        const updated = [...prev]
        results.forEach(result => {
          if (result.imageUrl) {
            updated[result.index] = result.imageUrl
          }
        })
        return updated
      })
      
      // ✅ Preload all images in background
      results.forEach(result => {
        if (result.imageUrl) {
          const img = new Image()
          img.src = result.imageUrl
        }
      })
      
      setBulkProgress(prompts.length)
      setBulkGenerating(false)
      
    } catch (error) {
      console.error('❌ Bulk error:', error)
      setBulkGenerating(false)
      alert('حدث خطأ أثناء توليد الصور')
    }
  }

  const handleRegenerateImage = () => {
    handleGenerateImage()
  }

  const handlePreviousImage = () => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1)
    }
  }

  const handleNextImage = () => {
    if (currentImageIndex < totalScenes - 1) {
      setCurrentImageIndex(currentImageIndex + 1)
    }
  }

  const handlePromptChange = (value: string) => {
    setPrompts(prev => {
      const updated = [...prev]
      updated[currentImageIndex] = value
      return updated
    })
  }

  const handleFinish = () => {
  const outputData = {
    prompts,               // ✅ image prompts
    generatedImages,       // ✅ generated images
    sceneSettings          // ✅ per-scene settings
  }
  
  sessionStorage.setItem('step2-images-output', JSON.stringify(outputData))
  
  // ✅ أيضًا نحفظ الـ scenes الأصلية علشان نجيب منها videoDescription
  const scenesData = sessionStorage.getItem('scenes-output')
  if (scenesData) {
    const parsed = JSON.parse(scenesData)
    sessionStorage.setItem('step2-scenes-backup', JSON.stringify(parsed.scenes))
  }
  
  router.push('/step3-videos?from=step2')  // ✅ تغيير الـ route
}

  const currentSettings = sceneSettings[currentImageIndex] || {
    aspectRatio: '4:3',
    resolution: '2K',
    imageSlots: []
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">
            ← العودة للرئيسية
          </Link>
          <div className="bg-pink-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-pink-500/30">
            <span className="text-pink-300 font-semibold">
              {mode === 'single' ? 'Playground - توليد صورة واحدة' : 'الخطوة 2: توليد الصور'}
            </span>
          </div>
        </div>

        {mode === 'single' && hasSavedScenes && (
          <div className="mb-6">
            <button
              onClick={handleImportScenes}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg flex items-center justify-center gap-3"
            >
              <span className="text-2xl">📥</span>
              <span>استيراد المشاهد من الخطوة السابقة</span>
            </button>
          </div>
        )}

        <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-8">
          
          <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-700">
            <div className="text-4xl">🖼️</div>
            <div>
              <h1 className="text-2xl font-bold text-white">توليد الصور</h1>
              <p className="text-gray-400 text-sm">
                {mode === 'single' 
                  ? 'Playground - جرب توليد الصور بحرية' 
                  : 'توليد صور واقعية من المشاهد'}
              </p>
            </div>
          </div>

          {mode === 'multi' && (
            <div className="bg-pink-500/10 border-r-4 border-pink-500 rounded p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-pink-300 font-semibold">
                  🖼️ الصورة {currentImageIndex + 1} من {totalScenes}
                </p>
                <span className="text-xs text-pink-400 font-medium">
                  {generatedImages.filter(img => img).length} / {totalScenes} تم التوليد
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div 
                  className="bg-pink-500 h-2 rounded-full transition-all"
                  style={{ width: `${((generatedImages.filter(img => img).length) / totalScenes) * 100}%` }}
                />
              </div>
            </div>
          )}

          {mode === 'multi' && generatedImages.filter(img => img).length < totalScenes && (
            <div className="mb-6">
              <button
                onClick={handleGenerateAllImages}
                disabled={bulkGenerating || loading || enhancing || isAnyImageUploading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-xl font-bold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                {bulkGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>جاري التوليد... ({bulkProgress} / {totalScenes})</span>
                  </>
                ) : (
                  <>
                    <span className="text-2xl">⚡</span>
                    <span>توليد جميع الصور دفعة واحدة</span>
                  </>
                )}
              </button>
            </div>
          )}

          {mode === 'multi' && (
            <div className="mb-6">
              <div className="flex gap-3">
                <button
                  onClick={handlePreviousImage}
                  disabled={currentImageIndex === 0 || loading || enhancing || isAnyImageUploading || bulkGenerating}
                  className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  ← السابق
                </button>
                <button
                  onClick={handleNextImage}
                  disabled={currentImageIndex === totalScenes - 1 || loading || enhancing || isAnyImageUploading || bulkGenerating}
                  className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  التالي →
                </button>
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-6">
            
            {/* Left Panel */}
            <div className="space-y-5">
              
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-pink-600 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">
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
                    value={prompts[currentImageIndex] || ''}
                    onChange={(e) => handlePromptChange(e.target.value)}
                    disabled={isAnyImageUploading || loading || bulkGenerating}
                    className="w-full p-3 bg-slate-800 border-2 border-pink-500 text-white rounded-lg focus:border-pink-400 focus:outline-none min-h-[180px] text-sm text-right resize-none disabled:opacity-50"
                    dir="rtl"
                    placeholder="أدخل وصف الصورة المطلوبة..."
                  />
                </div>

                <button 
                  onClick={handleEnhancePrompt}
                  disabled={enhancing || loading || isAnyImageUploading || !prompts[currentImageIndex]?.trim() || bulkGenerating}
                  className="w-full py-3 mb-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {enhancing ? '⏳ جاري التحسين...' : '🎨 تحسين الوصف البصري'}
                </button>

                {!generatedImages[currentImageIndex] ? (
                  <button 
                    onClick={handleGenerateImage}
                    disabled={loading || enhancing || isAnyImageUploading || !prompts[currentImageIndex]?.trim() || bulkGenerating}
                    className="w-full py-3 bg-pink-600 text-white rounded-lg font-bold hover:bg-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? '⏳ جاري التوليد...' : '🚀 توليد الصورة'}
                  </button>
                ) : (
                  <button 
                    onClick={handleRegenerateImage}
                    disabled={loading || enhancing || isAnyImageUploading || bulkGenerating}
                    className="w-full py-3 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 transition-all disabled:opacity-50"
                  >
                    🔄 إعادة توليد الصورة
                  </button>
                )}
              </div>

              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h4 className="text-lg font-bold text-white mb-4">⚙️ الإعدادات (خاصة بهذه الصورة)</h4>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      نسبة الأبعاد
                    </label>
                    <select
                      value={currentSettings.aspectRatio}
                      onChange={(e) => handleAspectRatioChange(e.target.value)}
                      disabled={isAnyImageUploading || loading || bulkGenerating}
                      className="w-full p-3 bg-slate-800 border-2 border-slate-600 text-white rounded-lg focus:border-pink-500 focus:outline-none text-sm cursor-pointer disabled:opacity-50"
                    >
                      {aspectRatios.map(ratio => (
                        <option key={ratio} value={ratio}>{ratio}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      الدقة
                    </label>
                    <select
                      value={currentSettings.resolution}
                      onChange={(e) => handleResolutionChange(e.target.value)}
                      disabled={isAnyImageUploading || loading || bulkGenerating}
                      className="w-full p-3 bg-slate-800 border-2 border-slate-600 text-white rounded-lg focus:border-pink-500 focus:outline-none text-sm cursor-pointer disabled:opacity-50"
                    >
                      {resolutions.map(res => (
                        <option key={res} value={res}>{res}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h4 className="text-lg font-bold text-white mb-3">
                  📸 الصور المرجعية (خاصة بهذه الصورة - حد أقصى {MAX_IMAGES})
                </h4>
                
                <div className="space-y-4 max-h-[400px] overflow-y-auto">
                  {currentSettings.imageSlots.map((slot, index) => (
                    <div 
                      key={index} 
                      className="bg-slate-800 border-2 border-slate-700 rounded-xl p-4"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="bg-cyan-600 text-white w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                            {index + 1}
                          </div>
                          <h5 className="text-sm font-semibold text-gray-300">
                            صورة مرجعية
                          </h5>
                        </div>
                        <button
                          onClick={() => handleRemoveImage(index)}
                          disabled={slot.uploading}
                          className="bg-red-600 text-white w-8 h-8 rounded-full text-sm font-bold hover:bg-red-700 transition-colors flex items-center justify-center disabled:opacity-50"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="mb-3">
                        <label className="block text-xs text-gray-400 mb-1">
                          رابط الصورة (URL)
                        </label>
                        <input
                          type="url"
                          value={slot.url}
                          onChange={(e) => handleUrlChange(index, e.target.value)}
                          disabled={slot.uploading}
                          className="w-full p-2.5 bg-slate-700 border-2 border-cyan-600 text-white rounded-lg focus:border-cyan-500 focus:outline-none text-sm placeholder-gray-500 disabled:opacity-50"
                          placeholder="https://example.com/image.png"
                          dir="ltr"
                        />
                      </div>

                      <p className="text-center text-xs text-gray-500 mb-3">أو</p>

                      <div className="relative">
                        <label className={`block w-full ${slot.hasUrl ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                          <div className={`bg-slate-700 border-2 border-dashed ${
                            slot.hasUrl ? 'border-slate-600' : 'border-cyan-600'
                          } text-gray-400 py-2.5 rounded-lg text-center transition-all text-sm font-semibold ${
                            !slot.hasUrl && 'hover:border-cyan-500 hover:bg-cyan-500/5'
                          }`}>
                            {slot.uploading ? (
                              <span className="flex items-center justify-center gap-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-500"></div>
                                جاري الرفع...
                              </span>
                            ) : (
                              '...اختر صورة'
                            )}
                          </div>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUpload(e, index)}
                            className="hidden"
                            disabled={slot.hasUrl || slot.uploading}
                          />
                        </label>
                      </div>

                      {slot.url && !slot.uploading && (
                        <div className="mt-3 border-2 border-slate-600 rounded-lg overflow-hidden">
                          <img 
                            src={slot.url} 
                            alt={`Reference ${index + 1}`}
                            className="w-full h-auto"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Invalid+Image'
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ))}

                  {currentSettings.imageSlots.length < MAX_IMAGES && (
                    <button
                      onClick={handleAddImageSlot}
                      disabled={isAnyImageUploading}
                      className="w-full bg-slate-800 border-2 border-dashed border-cyan-600 text-cyan-400 py-4 rounded-xl font-bold hover:border-cyan-500 hover:bg-cyan-500/5 transition-all disabled:opacity-50"
                    >
                      + إضافة صورة مرجعية
                    </button>
                  )}

                  {currentSettings.imageSlots.length === 0 && (
                    <div className="text-center text-gray-500 py-6">
                      <div className="text-4xl mb-2 opacity-60">📸</div>
                      <p className="text-xs">لا توجد صور مرجعية بعد</p>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* ✅ Right Panel: Sliding Images Container */}
            <div>
              <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden min-h-[500px] relative">
                {loading || bulkGenerating ? (
                  <div className="flex items-center justify-center h-[500px]">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-pink-500 border-t-transparent mx-auto mb-4"></div>
                      <p className="text-white text-lg font-bold mb-2">
                        {bulkGenerating ? `جاري التوليد... (${bulkProgress}/${totalScenes})` : 'جاري توليد الصورة...'}
                      </p>
                      <p className="text-pink-300 text-sm mt-2">قد يستغرق هذا دقيقة</p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* ✅ Render ALL scenes but show only current */}
                    {generatedImages.map((imageUrl, index) => (
                      <div
                        key={index}
                        className={`absolute inset-0 transition-all duration-500 ease-in-out ${
                          index === currentImageIndex
                            ? 'opacity-100 translate-x-0 z-10'
                            : index < currentImageIndex
                            ? 'opacity-0 -translate-x-full z-0'
                            : 'opacity-0 translate-x-full z-0'
                        }`}
                      >
                        {imageUrl ? (
                          <img 
                            src={imageUrl} 
                            alt={`Scene ${index + 1}`}
                            className="w-full h-auto"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-[500px]">
                            <div className="text-center text-gray-500">
                              <div className="text-6xl mb-4">🖼️</div>
                              <p className="mb-4 text-gray-400">لم يتم توليد الصورة بعد</p>
                              <p className="text-sm text-gray-600">اكتب البرومبت واضغط "توليد الصورة"</p>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

          </div>

          {mode === 'multi' && generatedImages.filter(img => img).length === totalScenes && (
            <div className="mt-6">
              <button
                onClick={handleFinish}
                className="w-full bg-green-600 text-white py-4 rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg"
              >
                ✓ حفظ والانتقال للخطوة 3
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  )
}