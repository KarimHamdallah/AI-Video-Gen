'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

type VideoSettings = {
  aspectRatio: string
  resolution: string
  duration: number
  generateAudio: boolean
  negativePrompt: string
  lastFrameSlot: {
    url: string
    uploading: boolean
    hasUrl: boolean
  }
}

export default function Step3Videos() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<'single' | 'multi'>('single')
  const [totalVideos, setTotalVideos] = useState(1)
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0)
  const [generatedVideos, setGeneratedVideos] = useState<string[]>([''])
  
  // Video prompts (from videoDescription)
  const [videoPrompts, setVideoPrompts] = useState<string[]>([''])
  
  // Base images slots (like reference images)
  const [baseImageSlots, setBaseImageSlots] = useState<Array<{
    url: string
    uploading: boolean
    hasUrl: boolean
  }>>([{
    url: '',
    uploading: false,
    hasUrl: false
  }])
  
  // Per-video settings
  const [videoSettings, setVideoSettings] = useState<VideoSettings[]>([
    {
      aspectRatio: '9:16',
      resolution: '1080p',
      duration: 4,
      generateAudio: false,
      negativePrompt: 'blurry, low quality, distorted logo, extra objects, cartoon style',
      lastFrameSlot: {
        url: '',
        uploading: false,
        hasUrl: false
      }
    }
  ])

  const [bulkGenerating, setBulkGenerating] = useState(false)
  const [bulkProgress, setBulkProgress] = useState(0)
  const [hasSavedImages, setHasSavedImages] = useState(false)

  const IMGBB_API_KEY = '025813f6558b39d1223c0d2d3cf2f470'

  const aspectRatios = ['16:9', '9:16']
  const resolutions = ['720p', '1080p']
  const durations = [4, 6, 8]

  const isAnyImageUploading = baseImageSlots[currentVideoIndex]?.uploading || 
                               videoSettings[currentVideoIndex]?.lastFrameSlot?.uploading || false

  // ✅ Check if step2 is completed
  useEffect(() => {
    const step2Data = sessionStorage.getItem('step2-images-output')
    if (step2Data) {
      try {
        const data = JSON.parse(step2Data)
        if (data.generatedImages && data.generatedImages.filter((img: string) => img).length > 0) {
          setHasSavedImages(true)
        }
      } catch (error) {
        console.error('Error parsing step2 data:', error)
      }
    }
  }, [])

  // ✅ Upload to ImageBB
  const uploadToImageBB = async (file: File, type: 'base' | 'lastFrame'): Promise<string> => {
    if (type === 'base') {
      setBaseImageSlots(prev => {
        const updated = [...prev]
        updated[currentVideoIndex] = {
          ...updated[currentVideoIndex],
          uploading: true
        }
        return updated
      })
    } else {
      setVideoSettings(prev => {
        const updated = [...prev]
        updated[currentVideoIndex] = {
          ...updated[currentVideoIndex],
          lastFrameSlot: {
            ...updated[currentVideoIndex].lastFrameSlot,
            uploading: true
          }
        }
        return updated
      })
    }
    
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
      
      if (type === 'base') {
        setBaseImageSlots(prev => {
          const updated = [...prev]
          updated[currentVideoIndex] = {
            uploading: false,
            url: imageUrl,
            hasUrl: true
          }
          return updated
        })
      } else {
        setVideoSettings(prev => {
          const updated = [...prev]
          updated[currentVideoIndex] = {
            ...updated[currentVideoIndex],
            lastFrameSlot: {
              uploading: false,
              url: imageUrl,
              hasUrl: true
            }
          }
          return updated
        })
      }
      
      console.log('✅ Image uploaded:', imageUrl)
      return imageUrl
      
    } catch (error) {
      console.error('❌ ImageBB upload error:', error)
      
      if (type === 'base') {
        setBaseImageSlots(prev => {
          const updated = [...prev]
          updated[currentVideoIndex] = {
            ...updated[currentVideoIndex],
            uploading: false
          }
          return updated
        })
      } else {
        setVideoSettings(prev => {
          const updated = [...prev]
          updated[currentVideoIndex] = {
            ...updated[currentVideoIndex],
            lastFrameSlot: {
              ...updated[currentVideoIndex].lastFrameSlot,
              uploading: false
            }
          }
          return updated
        })
      }
      
      alert('فشل رفع الصورة')
      throw error
    }
  }

  // ✅ Handle base image URL change
  const handleBaseImageUrlChange = (url: string) => {
    setBaseImageSlots(prev => {
      const updated = [...prev]
      updated[currentVideoIndex] = {
        url: url,
        uploading: false,
        hasUrl: url.trim() !== ''
      }
      return updated
    })
  }

  // ✅ Handle base image file upload (instant)
  const handleBaseImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    try {
      await uploadToImageBB(file, 'base')
    } catch (error) {
      console.error('Error uploading base image:', error)
    }
  }

  // ✅ Handle last frame URL change
  const handleLastFrameUrlChange = (url: string) => {
    setVideoSettings(prev => {
      const updated = [...prev]
      updated[currentVideoIndex] = {
        ...updated[currentVideoIndex],
        lastFrameSlot: {
          url: url,
          uploading: false,
          hasUrl: url.trim() !== ''
        }
      }
      return updated
    })
  }

  // ✅ Handle last frame file upload (instant)
  const handleLastFrameFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    try {
      await uploadToImageBB(file, 'lastFrame')
    } catch (error) {
      console.error('Error uploading last frame:', error)
    }
  }

  // ✅ Remove last frame
  const handleRemoveLastFrame = () => {
    setVideoSettings(prev => {
      const updated = [...prev]
      updated[currentVideoIndex] = {
        ...updated[currentVideoIndex],
        lastFrameSlot: {
          url: '',
          uploading: false,
          hasUrl: false
        }
      }
      return updated
    })
  }

  // ✅ Load from step2
  const loadFromStep2 = () => {
    const step2Data = sessionStorage.getItem('step2-images-output')
    const scenesBackup = sessionStorage.getItem('step2-scenes-backup')
    
    if (step2Data && scenesBackup) {
      try {
        const imagesData = JSON.parse(step2Data)
        const scenes = JSON.parse(scenesBackup)
        
        const images = imagesData.generatedImages || []
        const validImages = images.filter((img: string) => img)
        
        if (validImages.length > 0) {
          setMode('multi')
          setTotalVideos(validImages.length)
          
          // Get videoDescription from scenes
          const prompts = scenes.map((scene: any) => 
            scene.videoDescription || ''
          )
          
          setVideoPrompts(prompts)
          
          // Convert images to slots
          const imageSlots = validImages.map((img: string) => ({
            url: img,
            uploading: false,
            hasUrl: true
          }))
          setBaseImageSlots(imageSlots)
          
          setGeneratedVideos(new Array(validImages.length).fill(''))
          
          // Initialize settings for each video
          const initialSettings: VideoSettings[] = validImages.map(() => ({
            aspectRatio: '9:16',
            resolution: '1080p',
            duration: 4,
            generateAudio: false,
            negativePrompt: 'blurry, low quality, distorted logo, extra objects, cartoon style',
            lastFrameSlot: {
              url: '',
              uploading: false,
              hasUrl: false
            }
          }))
          setVideoSettings(initialSettings)
          setCurrentVideoIndex(0)
          
          console.log('✅ Loaded from step2:', validImages.length, 'videos')
        } else {
          alert('لا توجد صور محفوظة')
        }
      } catch (error) {
        console.error('❌ Error loading from step2:', error)
        alert('فشل تحميل البيانات')
      }
    } else {
      alert('لا توجد بيانات محفوظة من الخطوة السابقة')
    }
  }

  const handleImportFromStep2 = () => {
    loadFromStep2()
  }

  // ✅ Auto-load from step2 if coming from there
  useEffect(() => {
    const fromStep2 = searchParams.get('from') === 'step2'
    
    if (fromStep2) {
      loadFromStep2()
    } else {
      setMode('single')
      setTotalVideos(1)
      setVideoPrompts([''])
      setBaseImageSlots([{
        url: '',
        uploading: false,
        hasUrl: false
      }])
      setGeneratedVideos([''])
      setVideoSettings([{
        aspectRatio: '9:16',
        resolution: '1080p',
        duration: 4,
        generateAudio: false,
        negativePrompt: 'blurry, low quality, distorted logo, extra objects, cartoon style',
        lastFrameSlot: {
          url: '',
          uploading: false,
          hasUrl: false
        }
      }])
    }
  }, [searchParams])

  // ✅ Save history
  useEffect(() => {
    if (videoPrompts.some(p => p) || generatedVideos.some(vid => vid)) {
      const history = {
        mode,
        totalVideos,
        videoPrompts,
        baseImageSlots,
        generatedVideos,
        currentVideoIndex,
        videoSettings
      }
      sessionStorage.setItem('step3-videos-history', JSON.stringify(history))
    }
  }, [mode, totalVideos, videoPrompts, baseImageSlots, generatedVideos, currentVideoIndex, videoSettings])

  // ✅ Load history
  useEffect(() => {
    const savedData = sessionStorage.getItem('step3-videos-history')
    if (savedData && !searchParams.get('from')) {
      const history = JSON.parse(savedData)
      setMode(history.mode || 'single')
      setTotalVideos(history.totalVideos || 1)
      setVideoPrompts(history.videoPrompts || [''])
      setBaseImageSlots(history.baseImageSlots || [{ url: '', uploading: false, hasUrl: false }])
      setGeneratedVideos(history.generatedVideos || [''])
      setCurrentVideoIndex(history.currentVideoIndex || 0)
      setVideoSettings(history.videoSettings || [videoSettings[0]])
    }
  }, [])

  // ✅ Handle prompt change
  const handlePromptChange = (value: string) => {
    setVideoPrompts(prev => {
      const updated = [...prev]
      updated[currentVideoIndex] = value
      return updated
    })
  }

  // ✅ Handle settings change
  const handleAspectRatioChange = (value: string) => {
    setVideoSettings(prev => {
      const updated = [...prev]
      updated[currentVideoIndex] = {
        ...updated[currentVideoIndex],
        aspectRatio: value
      }
      return updated
    })
  }

  const handleResolutionChange = (value: string) => {
    setVideoSettings(prev => {
      const updated = [...prev]
      updated[currentVideoIndex] = {
        ...updated[currentVideoIndex],
        resolution: value
      }
      return updated
    })
  }

  const handleDurationChange = (value: number) => {
    setVideoSettings(prev => {
      const updated = [...prev]
      updated[currentVideoIndex] = {
        ...updated[currentVideoIndex],
        duration: value
      }
      return updated
    })
  }

  const handleGenerateAudioChange = (value: boolean) => {
    setVideoSettings(prev => {
      const updated = [...prev]
      updated[currentVideoIndex] = {
        ...updated[currentVideoIndex],
        generateAudio: value
      }
      return updated
    })
  }

  const handleNegativePromptChange = (value: string) => {
    setVideoSettings(prev => {
      const updated = [...prev]
      updated[currentVideoIndex] = {
        ...updated[currentVideoIndex],
        negativePrompt: value
      }
      return updated
    })
  }

  // ✅ Generate single video - with error handling
  const handleGenerateVideo = async () => {
    if (!videoPrompts[currentVideoIndex]?.trim()) {
      alert('يرجى إدخال وصف الفيديو أولاً')
      return
    }

    const currentSlot = baseImageSlots[currentVideoIndex]
    if (!currentSlot?.url) {
      alert('يرجى إضافة صورة أساسية')
      return
    }

    if (isAnyImageUploading) {
      alert('يرجى الانتظار حتى تنتهي عملية رفع الصور')
      return
    }

    setLoading(true)
    
    try {
      const settings = videoSettings[currentVideoIndex]
      
      // Build request body
      const requestBody: any = {
        prompt: videoPrompts[currentVideoIndex],
        aspect_ratio: settings.aspectRatio,
        duration: settings.duration,
        image: currentSlot.url,
        resolution: settings.resolution,
        generate_audio: settings.generateAudio
      }
      
      // Add last_frame only if exists
      if (settings.lastFrameSlot.url) {
        requestBody.last_frame = settings.lastFrameSlot.url
      }
      
      // Add negative_prompt only if not empty
      if (settings.negativePrompt.trim()) {
        requestBody.negative_prompt = settings.negativePrompt
      }
      
      console.log('📤 Generating video:', requestBody)
      
      const response = await fetch('https://n8n.srv1294246.hstgr.cloud/webhook/gen-scenes-videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      })
      
      if (!response.ok) throw new Error('Failed to generate video')
      
      const data = await response.json()
      console.log('📥 Video response:', data)
      
      // ✅ Check for error in response
      if (data.data?.error || data.error) {
        const errorMsg = data.data?.error || data.error
        throw new Error(errorMsg)
      }
      
      let videoUrl = ''
      
      // Extract video URL
      if (Array.isArray(data) && data.length > 0) {
        if (data[0].data?.url) videoUrl = data[0].data.url
        else if (data[0].url) videoUrl = data[0].url
        else if (typeof data[0] === 'string') videoUrl = data[0]
      } else if (data.data?.url) videoUrl = data.data.url
      else if (data.url) videoUrl = data.url
      else if (typeof data === 'string') videoUrl = data
      
      // ✅ If no URL, show error
      if (!videoUrl) {
        throw new Error(data.data?.message || data.message || 'No video URL found')
      }
      
      setGeneratedVideos(prev => {
        const updated = [...prev]
        updated[currentVideoIndex] = videoUrl
        return updated
      })
      
      setLoading(false)
      
    } catch (error: any) {
      console.error('❌ Error generating video:', error)
      setLoading(false)
      
      // ✅ Show detailed error message
      const errorMessage = error.message || 'فشل توليد الفيديو'
      alert(`❌ فشل توليد الفيديو\n\n${errorMessage}`)
    }
  }

  // ✅ Bulk generate all videos - with skip logic and error handling
  const handleGenerateAllVideos = async () => {
    if (videoPrompts.some(p => !p?.trim())) {
      alert('يرجى التأكد من أن جميع الفيديوهات لها أوصاف')
      return
    }

    if (baseImageSlots.some(slot => !slot?.url)) {
      alert('يرجى التأكد من أن جميع الفيديوهات لها صور أساسية')
      return
    }

    setBulkGenerating(true)
    setBulkProgress(0)
    
    try {
      const promises = videoPrompts.map(async (prompt, index) => {
        // ✅ Skip if video already exists
        if (generatedVideos[index]) {
          console.log(`⏭️ Skipping video ${index + 1} (already generated)`)
          setBulkProgress(prev => prev + 1)
          return { index, videoUrl: generatedVideos[index], skipped: true }
        }
        
        const settings = videoSettings[index]
        const baseSlot = baseImageSlots[index]
        
        try {
          // Build request body
          const requestBody: any = {
            prompt: prompt,
            aspect_ratio: settings.aspectRatio,
            duration: settings.duration,
            image: baseSlot.url,
            resolution: settings.resolution,
            generate_audio: settings.generateAudio
          }
          
          if (settings.lastFrameSlot.url) {
            requestBody.last_frame = settings.lastFrameSlot.url
          }
          
          if (settings.negativePrompt.trim()) {
            requestBody.negative_prompt = settings.negativePrompt
          }
          
          console.log(`📤 Generating video ${index + 1}/${videoPrompts.length}`)
          
          const response = await fetch('https://n8n.srv1294246.hstgr.cloud/webhook/gen-scenes-videos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
          })
          
          if (!response.ok) {
            console.error(`❌ Video ${index + 1} request failed`)
            setBulkProgress(prev => prev + 1)
            return { index, videoUrl: null, error: 'Request failed' }
          }
          
          const data = await response.json()
          
          // ✅ Check for error
          if (data.data?.error || data.error) {
            console.error(`❌ Video ${index + 1} error:`, data.data?.error || data.error)
            setBulkProgress(prev => prev + 1)
            return { index, videoUrl: null, error: data.data?.error || data.error }
          }
          
          let videoUrl = ''
          
          if (Array.isArray(data) && data.length > 0) {
            if (data[0].data?.url) videoUrl = data[0].data.url
            else if (data[0].url) videoUrl = data[0].url
            else if (typeof data[0] === 'string') videoUrl = data[0]
          } else if (data.data?.url) videoUrl = data.data.url
          else if (data.url) videoUrl = data.url
          else if (typeof data === 'string') videoUrl = data
          
          if (!videoUrl) {
            console.error(`❌ Video ${index + 1} no URL found`)
            setBulkProgress(prev => prev + 1)
            return { index, videoUrl: null, error: 'No URL found' }
          }
          
          console.log(`✅ Video ${index + 1} generated`)
          setBulkProgress(prev => prev + 1)
          
          return { index, videoUrl }
          
        } catch (error: any) {
          console.error(`❌ Error ${index + 1}:`, error)
          setBulkProgress(prev => prev + 1)
          return { index, videoUrl: null, error: error.message }
        }
      })
      
      console.log('⏳ Waiting...')
      const results = await Promise.all(promises)
      console.log('✅ All done!')
      
      // ✅ Only update videos that were actually generated (not skipped)
      setGeneratedVideos(prev => {
        const updated = [...prev]
        results.forEach(result => {
          if (result.videoUrl && !result.skipped) {
            updated[result.index] = result.videoUrl
          }
        })
        return updated
      })
      
      // ✅ Show errors if any
      const errors = results.filter(r => r.error)
      if (errors.length > 0) {
        const errorMsg = errors.map(e => `الفيديو ${e.index + 1}: ${e.error}`).join('\n')
        alert(`⚠️ بعض الفيديوهات فشلت:\n\n${errorMsg}`)
      }
      
      setBulkProgress(videoPrompts.length)
      setBulkGenerating(false)
      
    } catch (error) {
      console.error('❌ Bulk error:', error)
      setBulkGenerating(false)
      alert('حدث خطأ أثناء توليد الفيديوهات')
    }
  }

  const handleRegenerateVideo = () => {
    handleGenerateVideo()
  }

  const handlePreviousVideo = () => {
    if (currentVideoIndex > 0) {
      setCurrentVideoIndex(currentVideoIndex - 1)
    }
  }

  const handleNextVideo = () => {
    if (currentVideoIndex < totalVideos - 1) {
      setCurrentVideoIndex(currentVideoIndex + 1)
    }
  }

  // ✅ Updated to go to step4-voices and save scenes backup
const handleFinish = () => {
  const outputData = {
    videoPrompts,
    baseImageSlots,
    generatedVideos,
    videoSettings
  }
  
  sessionStorage.setItem('step3-videos-output', JSON.stringify(outputData))
  
  // ✅ حفظ الـ scenes للأصوات
  const scenesData = sessionStorage.getItem('scenes-output')
  if (scenesData) {
    const parsed = JSON.parse(scenesData)
    sessionStorage.setItem('step3-scenes-backup', JSON.stringify(parsed.scenes))
  }

  // ✅ الصح: step3-output مش step5-output
  sessionStorage.setItem('step3-output', JSON.stringify({
    generatedVideos: generatedVideos
  }))
  
  router.push('/step4-voices?from=step3')
}

  const currentSettings = videoSettings[currentVideoIndex] || videoSettings[0]
  const currentBaseSlot = baseImageSlots[currentVideoIndex] || { url: '', uploading: false, hasUrl: false }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">
            ← العودة للرئيسية
          </Link>
          <div className="bg-green-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-green-500/30">
            <span className="text-green-300 font-semibold">
              {mode === 'single' ? 'Playground - توليد فيديو واحد' : 'الخطوة 3: توليد الفيديوهات'}
            </span>
          </div>
        </div>

        {mode === 'single' && hasSavedImages && (
          <div className="mb-6">
            <button
              onClick={handleImportFromStep2}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg flex items-center justify-center gap-3"
            >
              <span className="text-2xl">📥</span>
              <span>استيراد الصور من الخطوة السابقة</span>
            </button>
          </div>
        )}

        <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-8">
          
          <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-700">
            <div className="text-4xl">🎥</div>
            <div>
              <h1 className="text-2xl font-bold text-white">توليد الفيديوهات</h1>
              <p className="text-gray-400 text-sm">
                {mode === 'single' 
                  ? 'Playground - جرب توليد الفيديوهات بحرية' 
                  : 'تحويل الصور إلى فيديوهات متحركة'}
              </p>
            </div>
          </div>

          {mode === 'multi' && (
            <div className="bg-green-500/10 border-r-4 border-green-500 rounded p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-green-300 font-semibold">
                  🎥 الفيديو {currentVideoIndex + 1} من {totalVideos}
                </p>
                <span className="text-xs text-green-400 font-medium">
                  {generatedVideos.filter(vid => vid).length} / {totalVideos} تم التوليد
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all"
                  style={{ width: `${((generatedVideos.filter(vid => vid).length) / totalVideos) * 100}%` }}
                />
              </div>
            </div>
          )}

          {mode === 'multi' && generatedVideos.filter(vid => vid).length < totalVideos && (
            <div className="mb-6">
              <button
                onClick={handleGenerateAllVideos}
                disabled={bulkGenerating || loading || isAnyImageUploading}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-bold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                {bulkGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>جاري التوليد... ({bulkProgress} / {totalVideos})</span>
                  </>
                ) : (
                  <>
                    <span className="text-2xl">⚡</span>
                    <span>توليد جميع الفيديوهات دفعة واحدة</span>
                  </>
                )}
              </button>
            </div>
          )}

          {mode === 'multi' && (
            <div className="mb-6">
              <div className="flex gap-3">
                <button
                  onClick={handlePreviousVideo}
                  disabled={currentVideoIndex === 0 || loading || isAnyImageUploading || bulkGenerating}
                  className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  ← السابق
                </button>
                <button
                  onClick={handleNextVideo}
                  disabled={currentVideoIndex === totalVideos - 1 || loading || isAnyImageUploading || bulkGenerating}
                  className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  التالي →
                </button>
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-6">
            
            {/* Left Panel: Controls */}
            <div className="space-y-5">
              
              {/* Video Number Badge */}
              <div className="bg-green-600 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mx-auto">
                {currentVideoIndex + 1}
              </div>

              {/* ✅ Base Image - Same as reference images */}
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h4 className="text-lg font-bold text-white mb-4">📸 الصورة الأساسية *</h4>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    رابط الصورة (URL)
                  </label>
                  <input
                    type="url"
                    value={currentBaseSlot.url}
                    onChange={(e) => handleBaseImageUrlChange(e.target.value)}
                    disabled={currentBaseSlot.uploading}
                    className="w-full p-2.5 bg-slate-800 border-2 border-green-600 text-white rounded-lg focus:border-green-500 focus:outline-none text-sm placeholder-gray-500 disabled:opacity-50"
                    placeholder="https://example.com/image.png"
                    dir="ltr"
                  />
                </div>

                <p className="text-center text-xs text-gray-500 my-3">أو</p>

                <div className="relative">
                  <label className={`block w-full ${currentBaseSlot.hasUrl ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                    <div className={`bg-slate-800 border-2 border-dashed ${
                      currentBaseSlot.hasUrl ? 'border-slate-700' : 'border-green-600'
                    } text-gray-400 py-2.5 rounded-lg text-center transition-all text-sm font-semibold ${
                      !currentBaseSlot.hasUrl && 'hover:border-green-500 hover:bg-green-500/5'
                    }`}>
                      {currentBaseSlot.uploading ? (
                        <span className="flex items-center justify-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-500"></div>
                          جاري الرفع...
                        </span>
                      ) : (
                        '...اختر صورة'
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBaseImageFileUpload}
                      className="hidden"
                      disabled={currentBaseSlot.hasUrl || currentBaseSlot.uploading}
                    />
                  </label>
                </div>

                {currentBaseSlot.url && !currentBaseSlot.uploading && (
                  <div className="mt-3 border-2 border-slate-700 rounded-lg overflow-hidden">
                    <img 
                      src={currentBaseSlot.url} 
                      alt="Base image"
                      className="w-full h-auto"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Invalid+Image'
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Video Prompt */}
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h4 className="text-lg font-bold text-white mb-4">🎬 وصف الفيديو *</h4>
                <textarea
                  value={videoPrompts[currentVideoIndex] || ''}
                  onChange={(e) => handlePromptChange(e.target.value)}
                  disabled={loading || bulkGenerating}
                  className="w-full p-3 bg-slate-800 border-2 border-green-500 text-white rounded-lg focus:border-green-400 focus:outline-none min-h-[150px] text-sm text-right resize-none disabled:opacity-50"
                  dir="rtl"
                  placeholder="أدخل وصف حركة الفيديو المطلوبة..."
                />
              </div>

              {/* Settings */}
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h4 className="text-lg font-bold text-white mb-4">⚙️ الإعدادات (خاصة بهذا الفيديو)</h4>
                
                <div className="space-y-4">
                  {/* Aspect Ratio & Duration */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-300 mb-2">
                        نسبة الأبعاد
                      </label>
                      <select
                        value={currentSettings.aspectRatio}
                        onChange={(e) => handleAspectRatioChange(e.target.value)}
                        disabled={loading || bulkGenerating}
                        className="w-full p-3 bg-slate-800 border-2 border-slate-600 text-white rounded-lg focus:border-green-500 focus:outline-none text-sm cursor-pointer disabled:opacity-50"
                      >
                        {aspectRatios.map(ratio => (
                          <option key={ratio} value={ratio}>{ratio}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-300 mb-2">
                        المدة (ثانية)
                      </label>
                      <select
                        value={currentSettings.duration}
                        onChange={(e) => handleDurationChange(parseInt(e.target.value))}
                        disabled={loading || bulkGenerating}
                        className="w-full p-3 bg-slate-800 border-2 border-slate-600 text-white rounded-lg focus:border-green-500 focus:outline-none text-sm cursor-pointer disabled:opacity-50"
                      >
                        {durations.map(dur => (
                          <option key={dur} value={dur}>{dur}s</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Resolution */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      الدقة
                    </label>
                    <select
                      value={currentSettings.resolution}
                      onChange={(e) => handleResolutionChange(e.target.value)}
                      disabled={loading || bulkGenerating}
                      className="w-full p-3 bg-slate-800 border-2 border-slate-600 text-white rounded-lg focus:border-green-500 focus:outline-none text-sm cursor-pointer disabled:opacity-50"
                    >
                      {resolutions.map(res => (
                        <option key={res} value={res}>{res}</option>
                      ))}
                    </select>
                  </div>

                  {/* Generate Audio */}
                  <div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={currentSettings.generateAudio}
                        onChange={(e) => handleGenerateAudioChange(e.target.checked)}
                        disabled={loading || bulkGenerating}
                        className="w-5 h-5 text-green-600 bg-slate-800 border-gray-600 rounded focus:ring-green-500 disabled:opacity-50"
                      />
                      <span className="text-sm font-semibold text-gray-300">
                        توليد صوت للفيديو
                      </span>
                    </label>
                    {currentSettings.generateAudio && (
                      <div className="mt-2 bg-orange-500/10 border-r-4 border-orange-500 p-3 rounded">
                        <p className="text-xs text-orange-400 font-semibold">
                          ⚠️ تنبيه: توليد الصوت يستهلك ضعف التكلفة ويتطلب شرح واضح في البرومبت للكلام المطلوب
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Negative Prompt */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      Negative Prompt (اختياري)
                    </label>
                    <textarea
                      value={currentSettings.negativePrompt}
                      onChange={(e) => handleNegativePromptChange(e.target.value)}
                      disabled={loading || bulkGenerating}
                      className="w-full p-3 bg-slate-800 border-2 border-slate-600 text-white rounded-lg focus:border-green-500 focus:outline-none min-h-[80px] text-sm resize-none disabled:opacity-50"
                      placeholder="blurry, low quality..."
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>

              {/* ✅ Last Frame - Same as reference images */}
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-bold text-white">🖼️ آخر إطار (اختياري)</h4>
                  {currentSettings.lastFrameSlot.hasUrl && (
                    <button
                      onClick={handleRemoveLastFrame}
                      disabled={loading || bulkGenerating}
                      className="bg-red-600 text-white w-8 h-8 rounded-full text-sm font-bold hover:bg-red-700 transition-colors disabled:opacity-50"
                    >
                      ✕
                    </button>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    رابط الصورة (URL)
                  </label>
                  <input
                    type="url"
                    value={currentSettings.lastFrameSlot.url}
                    onChange={(e) => handleLastFrameUrlChange(e.target.value)}
                    disabled={currentSettings.lastFrameSlot.uploading}
                    className="w-full p-2.5 bg-slate-800 border-2 border-slate-600 text-white rounded-lg focus:border-slate-500 focus:outline-none text-sm placeholder-gray-500 disabled:opacity-50"
                    placeholder="https://example.com/last-frame.png"
                    dir="ltr"
                  />
                </div>

                <p className="text-center text-xs text-gray-500 my-3">أو</p>

                <div className="relative">
                  <label className={`block w-full ${currentSettings.lastFrameSlot.hasUrl ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                    <div className={`bg-slate-800 border-2 border-dashed ${
                      currentSettings.lastFrameSlot.hasUrl ? 'border-slate-700' : 'border-slate-600'
                    } text-gray-400 py-2.5 rounded-lg text-center transition-all text-sm font-semibold ${
                      !currentSettings.lastFrameSlot.hasUrl && 'hover:border-slate-500 hover:bg-slate-500/5'
                    }`}>
                      {currentSettings.lastFrameSlot.uploading ? (
                        <span className="flex items-center justify-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-slate-500"></div>
                          جاري الرفع...
                        </span>
                      ) : (
                        '...اختر صورة'
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLastFrameFileUpload}
                      className="hidden"
                      disabled={currentSettings.lastFrameSlot.hasUrl || currentSettings.lastFrameSlot.uploading}
                    />
                  </label>
                </div>

                {currentSettings.lastFrameSlot.url && !currentSettings.lastFrameSlot.uploading && (
                  <div className="mt-3 border-2 border-slate-700 rounded-lg overflow-hidden">
                    <img 
                      src={currentSettings.lastFrameSlot.url} 
                      alt="Last frame"
                      className="w-full h-auto"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Invalid+Image'
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Generate Button */}
              {!generatedVideos[currentVideoIndex] ? (
                <button 
                  onClick={handleGenerateVideo}
                  disabled={loading || isAnyImageUploading || !videoPrompts[currentVideoIndex]?.trim() || !currentBaseSlot.url || bulkGenerating}
                  className="w-full py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? '⏳ جاري التوليد... (3-5 دقائق)' : '🎥 توليد الفيديو'}
                </button>
              ) : (
                <button 
                  onClick={handleRegenerateVideo}
                  disabled={loading || isAnyImageUploading || bulkGenerating}
                  className="w-full py-3 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 transition-all disabled:opacity-50"
                >
                  🔄 إعادة توليد الفيديو
                </button>
              )}

            </div>

            {/* ✅ Right Panel: Sliding Videos Container - UPDATED */}
            <div>
              <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden min-h-[500px] relative">
                {loading || bulkGenerating ? (
                  <div className="flex items-center justify-center h-[500px]">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-500 border-t-transparent mx-auto mb-4"></div>
                      <p className="text-white text-lg font-bold mb-2">
                        {bulkGenerating ? `جاري التوليد... (${bulkProgress}/${totalVideos})` : 'جاري توليد الفيديو...'}
                      </p>
                      <p className="text-green-300 text-sm mt-2">قد يستغرق هذا 3-5 دقائق</p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* ✅ Render ALL videos but show only current */}
                    {generatedVideos.map((videoUrl, index) => (
                      <div
                        key={index}
                        className={`absolute inset-0 transition-all duration-500 ease-in-out ${
                          index === currentVideoIndex
                            ? 'opacity-100 translate-x-0 z-10'
                            : index < currentVideoIndex
                            ? 'opacity-0 -translate-x-full z-0'
                            : 'opacity-0 translate-x-full z-0'
                        }`}
                      >
                        {videoUrl ? (
                          <div className="p-4 flex items-center justify-center min-h-[500px]">
                            <video 
                              src={videoUrl}
                              controls
                              className="rounded-lg shadow-2xl bg-black"
                              style={{
                                maxHeight: '600px',
                                maxWidth: '100%',
                                width: videoSettings[index]?.aspectRatio === '9:16' ? 'auto' : '100%',
                                height: 'auto'
                              }}
                            />
                          </div>
                        ) : (
                          <div className="flex items-center justify-center h-[500px]">
                            <div className="text-center text-gray-500">
                              <div className="text-6xl mb-4">🎥</div>
                              <p className="mb-4 text-gray-400">لم يتم توليد الفيديو بعد</p>
                              <p className="text-sm text-gray-600">املأ النموذج واضغط "توليد الفيديو"</p>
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

          {mode === 'multi' && generatedVideos.filter(vid => vid).length === totalVideos && (
            <div className="mt-6">
              <button
                onClick={handleFinish}
                className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white py-4 rounded-xl font-bold hover:from-orange-700 hover:to-red-700 transition-all shadow-lg"
              >
                ✓ حفظ والانتقال للخطوة 4 (التعليقات الصوتية)
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  )
}