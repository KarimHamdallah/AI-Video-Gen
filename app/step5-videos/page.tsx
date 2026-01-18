'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function Step5Videos() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState<boolean[]>([false, false, false, false, false])
  const [uploadingImages, setUploadingImages] = useState<boolean[]>([false, false, false, false, false])
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0)
  const [hasImportedData, setHasImportedData] = useState(false)

  // Check if steps are completed
  const [step3Completed, setStep3Completed] = useState(false)
  const [step4Completed, setStep4Completed] = useState(false)

  // Video Generation Data
  const [imageUrls, setImageUrls] = useState<string[]>(['', '', '', '', ''])
  const [imageFiles, setImageFiles] = useState<(File | null)[]>([null, null, null, null, null])
  const [imagePreviews, setImagePreviews] = useState<string[]>(['', '', '', '', ''])
  const [videoPrompts, setVideoPrompts] = useState<string[]>(['', '', '', '', ''])
  const [generatedVideos, setGeneratedVideos] = useState<string[]>(['', '', '', '', ''])

  const IMGBB_API_KEY = '025813f6558b39d1223c0d2d3cf2f470'

  // ✅ استرجاع الـ History عند التحميل
  useEffect(() => {
    const savedData = sessionStorage.getItem('step5-history')
    if (savedData) {
      const history = JSON.parse(savedData)
      setImageUrls(history.imageUrls || imageUrls)
      setImagePreviews(history.imagePreviews || imagePreviews)
      setVideoPrompts(history.videoPrompts || videoPrompts)
      setGeneratedVideos(history.generatedVideos || generatedVideos)
      setCurrentVideoIndex(history.currentVideoIndex || 0)
    }
  }, [])

  // ✅ حفظ الـ History عند أي تغيير
  useEffect(() => {
    if (imageUrls.some(url => url) || videoPrompts.some(p => p) || generatedVideos.some(v => v)) {
      const history = {
        imageUrls,
        imagePreviews,
        videoPrompts,
        generatedVideos,
        currentVideoIndex
      }
      sessionStorage.setItem('step5-history', JSON.stringify(history))
    }
  }, [imageUrls, imagePreviews, videoPrompts, generatedVideos, currentVideoIndex])

  useEffect(() => {
    checkStepsCompletion()

    const fromStep4 = searchParams.get('from') === 'step4'
    const fromStep3 = searchParams.get('from') === 'step3'
    
    if (fromStep4 && step4Completed) {
      handleImportFromStep4()
    } else if (fromStep3 && step3Completed) {
      handleImportFromStep3()
    }
  }, [searchParams])

  const checkStepsCompletion = () => {
    const step3Data = sessionStorage.getItem('step3-output')
    if (step3Data) {
      try {
        const data = JSON.parse(step3Data)
        if (data.generatedImages && data.generatedImages.filter((img: string) => img).length === 5) {
          setStep3Completed(true)
        }
      } catch (e) {
        setStep3Completed(false)
      }
    }

    const step4Data = sessionStorage.getItem('step4-output')
    if (step4Data) {
      try {
        const data = JSON.parse(step4Data)
        if (data.scenes && data.originalImages) {
          setStep4Completed(true)
        }
      } catch (e) {
        setStep4Completed(false)
      }
    }
  }

  const handleImportFromStep4 = () => {
    const step4Data = sessionStorage.getItem('step4-output')
    if (step4Data) {
      const data = JSON.parse(step4Data)
      
      const finalImages = data.editedImages.map((edited: string, index: number) => 
        edited || data.originalImages[index]
      )
      
      const prompts = data.scenes.map((scene: any) => 
        `${scene.title}\n\n${scene.description}`
      )
      
      setImageUrls(finalImages)
      setImagePreviews(finalImages)
      setVideoPrompts(prompts)
      setHasImportedData(true)
    }
  }

  const handleImportFromStep3 = () => {
    const step3Data = sessionStorage.getItem('step3-output')
    if (step3Data) {
      const data = JSON.parse(step3Data)
      
      const prompts = data.scenes.map((scene: any) => 
        `${scene.title}\n\n${scene.description}`
      )
      
      setImageUrls(data.generatedImages)
      setImagePreviews(data.generatedImages)
      setVideoPrompts(prompts)
      setHasImportedData(true)
    }
  }

  const handleImageUrlInput = (index: number, url: string) => {
    const newUrls = [...imageUrls]
    newUrls[index] = url
    setImageUrls(newUrls)
    
    const newPreviews = [...imagePreviews]
    newPreviews[index] = url
    setImagePreviews(newPreviews)
    
    const newFiles = [...imageFiles]
    newFiles[index] = null
    setImageFiles(newFiles)
  }

  const handleImageFileSelect = (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const newFiles = [...imageFiles]
      newFiles[index] = file
      setImageFiles(newFiles)
      
      const newUrls = [...imageUrls]
      newUrls[index] = ''
      setImageUrls(newUrls)
      
      const reader = new FileReader()
      reader.onloadend = () => {
        const newPreviews = [...imagePreviews]
        newPreviews[index] = reader.result as string
        setImagePreviews(newPreviews)
      }
      reader.readAsDataURL(file)
    }
  }

  const handlePromptChange = (index: number, value: string) => {
    const newPrompts = [...videoPrompts]
    newPrompts[index] = value
    setVideoPrompts(newPrompts)
  }

  const uploadImageToImgBB = async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('image', file)

    try {
      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
        {
          method: 'POST',
          body: formData
        }
      )

      const result = await response.json()
      
      if (result.success) {
        return result.data.url
      } else {
        throw new Error('فشل رفع الصورة')
      }
    } catch (error) {
      console.error('❌ Error uploading image:', error)
      throw error
    }
  }

  const generateVideo = async (videoIndex: number) => {
    if (!videoPrompts[videoIndex] || !videoPrompts[videoIndex].trim()) {
      alert('يرجى إدخال البرومبت أولاً')
      return
    }

    if (!imageUrls[videoIndex] && !imageFiles[videoIndex]) {
      alert('يرجى إدخال صورة (URL أو رفع ملف)')
      return
    }

    const newLoading = [...loading]
    newLoading[videoIndex] = true
    setLoading(newLoading)

    const newUploading = [...uploadingImages]
    newUploading[videoIndex] = true
    setUploadingImages(newUploading)

    try {
      let finalImageUrl = imageUrls[videoIndex]
      if (imageFiles[videoIndex]) {
        finalImageUrl = await uploadImageToImgBB(imageFiles[videoIndex]!)
      }

      newUploading[videoIndex] = false
      setUploadingImages(newUploading)

      const requestBody = {
        baseImageUrl: finalImageUrl,
        videPrompt: videoPrompts[videoIndex],
        duration: 6
      }

      console.log('📤 Generating video:', requestBody)

      const response = await fetch('http://localhost:5678/webhook/gen-scenes-videos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        throw new Error('Failed to generate video')
      }

      const data = await response.json()
      console.log('📥 Video generation response:', data)

      let videoUrl = ''
      
      if (data.video_url) {
        videoUrl = data.video_url
      } else if (data.data && data.data.video_url) {
        videoUrl = data.data.video_url
      } else {
        throw new Error('Invalid response format - no video_url found')
      }

      const newVideos = [...generatedVideos]
      newVideos[videoIndex] = videoUrl
      setGeneratedVideos(newVideos)

      newLoading[videoIndex] = false
      setLoading(newLoading)

    } catch (error) {
      console.error('❌ Error generating video:', error)
      const newLoading = [...loading]
      newLoading[videoIndex] = false
      setLoading(newLoading)
      
      const newUploading = [...uploadingImages]
      newUploading[videoIndex] = false
      setUploadingImages(newUploading)
      
      alert('فشل توليد الفيديو.')
    }
  }

  const handleGenerateVideo = () => {
    generateVideo(currentVideoIndex)
  }

  const handleRegenerateVideo = () => {
    generateVideo(currentVideoIndex)
  }

  const handlePreviousVideo = () => {
    if (currentVideoIndex > 0) {
      setCurrentVideoIndex(currentVideoIndex - 1)
    }
  }

  const handleNextVideo = () => {
    if (currentVideoIndex < 4) {
      setCurrentVideoIndex(currentVideoIndex + 1)
    }
  }

  const handleFinish = () => {
    const step5Output = {
      videoPrompts: videoPrompts,
      imageUrls: imageUrls,
      generatedVideos: generatedVideos
    }
    sessionStorage.setItem('step5-output', JSON.stringify(step5Output))
    router.push('/step6-voices?from=step5')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">
            ← العودة للرئيسية
          </Link>
          <div className="bg-green-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-green-500/30">
            <span className="text-green-300 font-semibold">الخطوة 5: توليد الفيديوهات</span>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-8">
          
          <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-700">
            <div className="text-4xl">🎥</div>
            <div>
              <h1 className="text-2xl font-bold text-white">توليد الفيديوهات</h1>
              <p className="text-gray-400 text-sm">تحويل الصور لفيديوهات بالذكاء الاصطناعي</p>
            </div>
          </div>

          {/* Import Buttons */}
          {!hasImportedData && (
            <div className="mb-6 grid md:grid-cols-2 gap-4">
              <button
                onClick={handleImportFromStep4}
                disabled={!step4Completed}
                className="bg-cyan-600 text-white py-3 rounded-lg font-bold hover:bg-cyan-700 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {step4Completed ? '📥 استيراد من الخطوة 4 (اختياري)' : '🔒 الخطوة 4 غير مكتملة'}
              </button>
              <button
                onClick={handleImportFromStep3}
                disabled={!step3Completed}
                className="bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {step3Completed ? '📥 استيراد من الخطوة 3 (اختياري)' : '🔒 الخطوة 3 غير مكتملة'}
              </button>
            </div>
          )}

          {hasImportedData && (
            <div className="mb-6 bg-green-500/10 border-r-4 border-green-500 p-3 rounded">
              <p className="text-sm text-green-400 font-semibold">
                ✅ تم استيراد 5 صور وبرومبتات
              </p>
            </div>
          )}

          {/* Progress Bar */}
          <div className="bg-green-500/10 border-r-4 border-green-500 rounded p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-green-300 font-semibold">
                🎥 الفيديو {currentVideoIndex + 1} من 5
              </p>
              <span className="text-xs text-green-400 font-medium">
                {generatedVideos.filter(vid => vid).length} / 5 تم التوليد
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all"
                style={{ width: `${((generatedVideos.filter(vid => vid).length) / 5) * 100}%` }}
              />
            </div>
          </div>

          {/* Current Video */}
          <div className="grid lg:grid-cols-2 gap-6">
            
            {/* Left: Input Controls */}
            <div className="space-y-6">
              
              {/* Video Number Badge */}
              <div className="bg-green-600 text-white w-16 h-16 rounded-full flex items-center justify-center font-bold text-2xl mx-auto">
                {currentVideoIndex + 1}
              </div>

              {/* Image Input */}
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h3 className="text-lg font-bold text-white mb-4">1️⃣ الصورة الأساسية</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      رابط الصورة (URL)
                    </label>
                    <input
                      type="text"
                      value={imageUrls[currentVideoIndex]}
                      onChange={(e) => handleImageUrlInput(currentVideoIndex, e.target.value)}
                      disabled={!!imageFiles[currentVideoIndex]}
                      className="w-full p-3 bg-slate-800 border-2 border-green-500 text-white rounded-lg focus:border-green-400 focus:outline-none text-sm placeholder-gray-500 disabled:opacity-50"
                      placeholder="https://example.com/image.png"
                    />
                  </div>

                  <div className="text-center text-gray-400 text-sm">أو</div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      رفع صورة من جهازك
                    </label>
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageFileSelect(currentVideoIndex, e)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <div className="w-full p-3 bg-slate-800 border-2 border-green-500 text-white rounded-lg flex items-center justify-between cursor-pointer hover:bg-slate-700 transition-all">
                        <span className="text-sm text-gray-400">
                          {imageFiles[currentVideoIndex] ? imageFiles[currentVideoIndex]!.name : 'اختر صورة...'}
                        </span>
                        <span className="bg-green-600 px-4 py-1 rounded text-sm font-bold">
                          تصفح
                        </span>
                      </div>
                    </div>
                  </div>

                  {imagePreviews[currentVideoIndex] && (
                    <div className="mt-3">
                      <img 
                        src={imagePreviews[currentVideoIndex]} 
                        alt="Preview" 
                        className="w-full h-auto object-contain rounded-lg border-2 border-green-500 max-h-48"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Video Prompt */}
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h3 className="text-lg font-bold text-white mb-4">2️⃣ وصف الفيديو</h3>
                
                <textarea
                  value={videoPrompts[currentVideoIndex]}
                  onChange={(e) => handlePromptChange(currentVideoIndex, e.target.value)}
                  className="w-full p-3 bg-slate-800 border-2 border-green-500 text-white rounded-lg focus:border-green-400 focus:outline-none min-h-[150px] text-sm text-right resize-none"
                  dir="rtl"
                  placeholder="أدخل وصف الفيديو المطلوب..."
                />
              </div>

              {/* Generate Button */}
              {!generatedVideos[currentVideoIndex] ? (
                <button 
                  onClick={handleGenerateVideo}
                  disabled={loading[currentVideoIndex] || uploadingImages[currentVideoIndex] || !videoPrompts[currentVideoIndex].trim() || (!imageUrls[currentVideoIndex] && !imageFiles[currentVideoIndex])}
                  className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-bold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploadingImages[currentVideoIndex] ? '⏳ جاري الرفع...' : loading[currentVideoIndex] ? '⏳ جاري التوليد... (3-5 دقائق)' : '🎥 توليد الفيديو'}
                </button>
              ) : (
                <button 
                  onClick={handleRegenerateVideo}
                  disabled={loading[currentVideoIndex]}
                  className="w-full py-4 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700 transition-all shadow-lg disabled:opacity-50"
                >
                  🔄 إعادة توليد الفيديو
                </button>
              )}
            </div>

            {/* Right: Video Display */}
            <div>
              <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden min-h-[500px] flex items-center justify-center">
                {loading[currentVideoIndex] ? (
                  <div className="text-center p-8">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-500 border-t-transparent mx-auto mb-4"></div>
                    <p className="text-gray-300 font-semibold">جاري توليد الفيديو...</p>
                    <p className="text-gray-500 text-sm mt-2">قد يستغرق هذا 3-5 دقائق</p>
                    <p className="text-gray-600 text-xs mt-1">الرجاء عدم إغلاق الصفحة</p>
                  </div>
                ) : generatedVideos[currentVideoIndex] ? (
                  <div className="w-full p-4">
                    <video 
                      src={generatedVideos[currentVideoIndex]} 
                      controls
                      className="w-full h-auto rounded-lg"
                    />
                    <div className="mt-4 p-3 bg-slate-800 rounded-lg">
                      <a 
                        href={generatedVideos[currentVideoIndex]} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-green-400 hover:text-green-300 text-sm underline"
                      >
                        🔗 فتح الفيديو في تبويب جديد
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 p-8">
                    <div className="text-6xl mb-4">🎥</div>
                    <p className="text-lg mb-2">الفيديو سيظهر هنا</p>
                    <p className="text-sm text-gray-600">املأ النموذج واضغط "توليد الفيديو"</p>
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
                onClick={handlePreviousVideo}
                disabled={currentVideoIndex === 0 || loading[currentVideoIndex]}
                className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← السابق
              </button>
              <button
                onClick={handleNextVideo}
                disabled={currentVideoIndex === 4 || loading[currentVideoIndex]}
                className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                التالي →
              </button>
            </div>

            {/* Finish Button */}
            {generatedVideos.filter(vid => vid).length === 5 && (
              <button
                onClick={handleFinish}
                className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white py-4 rounded-xl font-bold hover:from-orange-700 hover:to-red-700 transition-all shadow-lg"
              >
                ✓ حفظ والانتقال للخطوة 6
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  )
}