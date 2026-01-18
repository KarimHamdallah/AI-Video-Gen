'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function Step4ImageEditing() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [uploadingBase, setUploadingBase] = useState(false)
  const [uploadingReference, setUploadingReference] = useState(false)
  
  // Manual Input Mode
  const [baseImageUrl, setBaseImageUrl] = useState('')
  const [baseImageFile, setBaseImageFile] = useState<File | null>(null)
  const [baseImagePreview, setBaseImagePreview] = useState('')
  
  const [referenceImageFile, setReferenceImageFile] = useState<File | null>(null)
  const [referenceImagePreview, setReferenceImagePreview] = useState('')
  
  const [editPrompt, setEditPrompt] = useState('')
  const [editedImageUrl, setEditedImageUrl] = useState('')
  
  // Import from Step 3 Mode
  const [scenes, setScenes] = useState<any[]>([])
  const [generatedImages, setGeneratedImages] = useState<string[]>([])
  const [editedImages, setEditedImages] = useState<string[]>([])
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [hasImportedData, setHasImportedData] = useState(false)

  const IMGBB_API_KEY = '025813f6558b39d1223c0d2d3cf2f470'

  // ✅ استرجاع الـ History عند التحميل
  useEffect(() => {
    const savedData = sessionStorage.getItem('step4-history')
    if (savedData) {
      const history = JSON.parse(savedData)
      setScenes(history.scenes || [])
      setGeneratedImages(history.generatedImages || [])
      setEditedImages(history.editedImages || [])
      setCurrentImageIndex(history.currentImageIndex || 0)
      setBaseImageUrl(history.baseImageUrl || '')
      setBaseImagePreview(history.baseImagePreview || '')
      setEditPrompt(history.editPrompt || '')
      setEditedImageUrl(history.editedImageUrl || '')
    }
  }, [])

  // ✅ حفظ الـ History عند أي تغيير
  useEffect(() => {
    if (scenes.length > 0 || generatedImages.length > 0 || editedImages.some(img => img)) {
      const history = {
        scenes,
        generatedImages,
        editedImages,
        currentImageIndex,
        baseImageUrl,
        baseImagePreview,
        editPrompt,
        editedImageUrl
      }
      sessionStorage.setItem('step4-history', JSON.stringify(history))
    }
  }, [scenes, generatedImages, editedImages, currentImageIndex, baseImageUrl, baseImagePreview, editPrompt, editedImageUrl])

  useEffect(() => {
    const fromStep3 = searchParams.get('from') === 'step3'
    if (fromStep3) {
      handleImportFromStep3()
    }
  }, [searchParams])

  const handleImportFromStep3 = () => {
    const step3Data = sessionStorage.getItem('step3-output')
    if (step3Data) {
      const data = JSON.parse(step3Data)
      setScenes(data.scenes)
      setGeneratedImages(data.generatedImages)
      setEditedImages(new Array(data.scenes.length).fill(''))
      setHasImportedData(true)
      
      if (data.generatedImages && data.generatedImages[0]) {
        setBaseImageUrl(data.generatedImages[0])
        setBaseImagePreview(data.generatedImages[0])
      }
    }
  }

  const handleBaseImageUrlInput = (url: string) => {
    setBaseImageUrl(url)
    setBaseImagePreview(url)
    setBaseImageFile(null)
  }

  const handleBaseImageFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setBaseImageFile(file)
      setBaseImageUrl('')
      
      const reader = new FileReader()
      reader.onloadend = () => {
        setBaseImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleReferenceImageFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setReferenceImageFile(file)
      
      const reader = new FileReader()
      reader.onloadend = () => {
        setReferenceImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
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

  const handleEditImage = async () => {
    if (!editPrompt.trim()) {
      alert('يرجى إدخال وصف التعديل')
      return
    }

    if (!baseImageUrl && !baseImageFile) {
      alert('يرجى إدخال Base Image (URL أو رفع ملف)')
      return
    }

    if (!referenceImageFile) {
      alert('يرجى اختيار صورة مرجعية')
      return
    }

    setLoading(true)
    setUploadingBase(true)
    setUploadingReference(true)

    try {
      let finalBaseImageUrl = baseImageUrl
      if (baseImageFile) {
        finalBaseImageUrl = await uploadImageToImgBB(baseImageFile)
      }
      setUploadingBase(false)

      const uploadedRefUrl = await uploadImageToImgBB(referenceImageFile)
      setUploadingReference(false)

      const requestBody = {
        sceneIndex: 0,
        baseImageUrl: finalBaseImageUrl,
        editPrompt: editPrompt,
        referenceImageUrl: uploadedRefUrl
      }

      console.log('📤 Sending edit request:', requestBody)

      const response = await fetch('http://localhost:5678/webhook/edit-scenes-images', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        throw new Error('فشل تعديل الصورة')
      }

      const data = await response.json()
      console.log('📥 Edit response:', data)

      let editedImageUrl = ''

      if (Array.isArray(data) && data.length > 0 && data[0].data && data[0].data.url) {
        editedImageUrl = data[0].data.url
      } else if (data.data && data.data.url) {
        editedImageUrl = data.data.url
      } else {
        throw new Error('Invalid response format')
      }

      setEditedImageUrl(editedImageUrl)
      setLoading(false)

    } catch (error) {
      console.error('❌ Error editing image:', error)
      setLoading(false)
      setUploadingBase(false)
      setUploadingReference(false)
      alert('فشل تعديل الصورة.')
    }
  }

  const handleReset = () => {
    setBaseImageUrl('')
    setBaseImageFile(null)
    setBaseImagePreview('')
    setReferenceImageFile(null)
    setReferenceImagePreview('')
    setEditPrompt('')
    setEditedImageUrl('')
  }

  const handlePreviousImage = () => {
    if (hasImportedData && currentImageIndex > 0) {
      const newIndex = currentImageIndex - 1
      setCurrentImageIndex(newIndex)
      setBaseImageUrl(editedImages[newIndex] || generatedImages[newIndex])
      setBaseImagePreview(editedImages[newIndex] || generatedImages[newIndex])
      setEditedImageUrl('')
      setEditPrompt('')
      setReferenceImageFile(null)
      setReferenceImagePreview('')
    }
  }

  const handleNextImage = () => {
    if (hasImportedData && currentImageIndex < generatedImages.length - 1) {
      const newIndex = currentImageIndex + 1
      setCurrentImageIndex(newIndex)
      setBaseImageUrl(editedImages[newIndex] || generatedImages[newIndex])
      setBaseImagePreview(editedImages[newIndex] || generatedImages[newIndex])
      setEditedImageUrl('')
      setEditPrompt('')
      setReferenceImageFile(null)
      setReferenceImagePreview('')
    }
  }

  const handleSaveEdit = () => {
    if (hasImportedData && editedImageUrl) {
      const updatedEditedImages = [...editedImages]
      updatedEditedImages[currentImageIndex] = editedImageUrl
      setEditedImages(updatedEditedImages)
      
      const step4Output = {
        scenes: scenes,
        originalImages: generatedImages,
        editedImages: updatedEditedImages
      }
      sessionStorage.setItem('step4-output', JSON.stringify(step4Output))
    }
  }

  const handleSkipToVideos = () => {
    const step4Output = {
      scenes: scenes,
      originalImages: generatedImages,
      editedImages: editedImages
    }
    sessionStorage.setItem('step4-output', JSON.stringify(step4Output))
    router.push('/step5-videos?from=step4')
  }

  const handleFinishAndGoToVideos = () => {
    const step4Output = {
      scenes: scenes,
      originalImages: generatedImages,
      editedImages: editedImages
    }
    sessionStorage.setItem('step4-output', JSON.stringify(step4Output))
    router.push('/step5-videos?from=step4')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">
            ← العودة للرئيسية
          </Link>
          <div className="bg-cyan-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-cyan-500/30">
            <span className="text-cyan-300 font-semibold">الخطوة 4: تعديل الصور (اختياري)</span>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-8">
          
          <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-700">
            <div className="text-4xl">✨</div>
            <div>
              <h1 className="text-2xl font-bold text-white">تعديل الصور</h1>
              <p className="text-gray-400 text-sm">عدّل أي صورة باستخدام صورة مرجعية (اختياري)</p>
            </div>
          </div>

          {/* Skip Button */}
          {hasImportedData && (
            <div className="mb-6">
              <button
                onClick={handleSkipToVideos}
                className="w-full bg-gradient-to-r from-orange-600 to-yellow-600 text-white py-3 rounded-lg font-bold hover:from-orange-700 hover:to-yellow-700 transition-all"
              >
                ⏭️ تخطي هذه الخطوة والانتقال لتوليد الفيديوهات
              </button>
            </div>
          )}

          {/* Import من Step 3 */}
          {!hasImportedData && (
            <div className="mb-6">
              <button
                onClick={handleImportFromStep3}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-all"
              >
                📥 استيراد الصور من الخطوة 3 (اختياري)
              </button>
            </div>
          )}

          {hasImportedData && (
            <div className="mb-6 bg-green-500/10 border-r-4 border-green-500 p-3 rounded flex justify-between items-center">
              <p className="text-sm text-green-400 font-semibold">
                ✅ تم استيراد {generatedImages.length} صور - المشهد {currentImageIndex + 1}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handlePreviousImage}
                  disabled={currentImageIndex === 0}
                  className="px-3 py-1 bg-slate-600 text-white text-xs rounded hover:bg-slate-700 disabled:opacity-30"
                >
                  ← السابق
                </button>
                <button
                  onClick={handleNextImage}
                  disabled={currentImageIndex === generatedImages.length - 1}
                  className="px-3 py-1 bg-slate-600 text-white text-xs rounded hover:bg-slate-700 disabled:opacity-30"
                >
                  التالي →
                </button>
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-6">
            
            {/* Left: Input Controls */}
            <div className="space-y-6">
              
              {/* Base Image Input */}
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h3 className="text-lg font-bold text-white mb-4">1️⃣ الصورة الأساسية</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      رابط الصورة (URL)
                    </label>
                    <input
                      type="text"
                      value={baseImageUrl}
                      onChange={(e) => handleBaseImageUrlInput(e.target.value)}
                      disabled={!!baseImageFile}
                      className="w-full p-3 bg-slate-800 border-2 border-cyan-500 text-white rounded-lg focus:border-cyan-400 focus:outline-none text-sm placeholder-gray-500 disabled:opacity-50"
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
                        onChange={handleBaseImageFileSelect}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <div className="w-full p-3 bg-slate-800 border-2 border-cyan-500 text-white rounded-lg flex items-center justify-between cursor-pointer hover:bg-slate-700 transition-all">
                        <span className="text-sm text-gray-400">
                          {baseImageFile ? baseImageFile.name : 'اختر صورة...'}
                        </span>
                        <span className="bg-cyan-600 px-4 py-1 rounded text-sm font-bold">
                          تصفح
                        </span>
                      </div>
                    </div>
                  </div>

                  {baseImagePreview && (
                    <div className="mt-3">
                      <img 
                        src={baseImagePreview} 
                        alt="Base Preview" 
                        className="w-full h-auto object-contain rounded-lg border-2 border-cyan-500 max-h-48"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Reference Image Input */}
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h3 className="text-lg font-bold text-white mb-4">2️⃣ الصورة المرجعية</h3>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    رفع الصورة المرجعية *
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleReferenceImageFileSelect}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="w-full p-3 bg-slate-800 border-2 border-cyan-500 text-white rounded-lg flex items-center justify-between cursor-pointer hover:bg-slate-700 transition-all">
                      <span className="text-sm text-gray-400">
                        {referenceImageFile ? referenceImageFile.name : 'اختر صورة مرجعية...'}
                      </span>
                      <span className="bg-cyan-600 px-4 py-1 rounded text-sm font-bold">
                        تصفح
                      </span>
                    </div>
                  </div>

                  {referenceImagePreview && (
                    <div className="mt-3">
                      <img 
                        src={referenceImagePreview} 
                        alt="Reference Preview" 
                        className="w-full h-auto object-contain rounded-lg border-2 border-green-500 max-h-48"
                      />
                      <p className="text-xs text-green-400 mt-2">✓ تم اختيار الصورة المرجعية</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Edit Prompt */}
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h3 className="text-lg font-bold text-white mb-4">3️⃣ وصف التعديل</h3>
                
                <textarea
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  className="w-full p-3 bg-slate-800 border-2 border-cyan-500 text-white rounded-lg focus:border-cyan-400 focus:outline-none min-h-[100px] text-sm text-right resize-none"
                  dir="rtl"
                  placeholder="مثال: أضف هذا الشخص إلى المشهد بجانب العائلة، احتفظ بالإضاءة والأسلوب الأصلي..."
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleEditImage}
                  disabled={loading || uploadingBase || uploadingReference || !editPrompt.trim() || (!baseImageUrl && !baseImageFile) || !referenceImageFile}
                  className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-4 rounded-xl font-bold hover:from-cyan-700 hover:to-blue-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploadingBase || uploadingReference ? '⏳ جاري الرفع...' : loading ? '⏳ جاري التعديل...' : '✨ تعديل الصورة'}
                </button>
                <button
                  onClick={handleReset}
                  disabled={loading}
                  className="px-6 py-4 bg-slate-600 text-white rounded-xl font-bold hover:bg-slate-700 transition-all disabled:opacity-50"
                >
                  🔄 إعادة
                </button>
              </div>

              {hasImportedData && editedImageUrl && (
                <button
                  onClick={handleSaveEdit}
                  className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg"
                >
                  ✓ حفظ التعديل
                </button>
              )}
            </div>

            {/* Right: Result Display */}
            <div>
              <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden min-h-[600px] flex items-center justify-center">
                {loading ? (
                  <div className="text-center p-8">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-cyan-500 border-t-transparent mx-auto mb-4"></div>
                    <p className="text-gray-300 font-semibold">جاري تعديل الصورة...</p>
                    <p className="text-gray-500 text-sm mt-2">قد يستغرق هذا دقيقة</p>
                  </div>
                ) : editedImageUrl ? (
                  <div className="w-full">
                    <div className="relative p-4">
                      <img 
                        src={editedImageUrl} 
                        alt="Edited Result"
                        className="w-full h-auto object-contain max-h-[500px] rounded-lg"
                      />
                      <div className="absolute top-8 right-8 bg-green-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                        ✓ تم التعديل
                      </div>
                    </div>
                    <div className="p-4 bg-slate-800 border-t border-slate-700">
                      <a 
                        href={editedImageUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 text-sm underline"
                      >
                        🔗 فتح الصورة في تبويب جديد
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 p-8">
                    <div className="text-6xl mb-4">✨</div>
                    <p className="text-lg mb-2">الصورة المعدلة ستظهر هنا</p>
                    <p className="text-sm text-gray-600">املأ النموذج واضغط "تعديل الصورة"</p>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Final Action Button */}
          {hasImportedData && (
            <div className="mt-6">
              <button
                onClick={handleFinishAndGoToVideos}
                disabled={loading}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-bold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg disabled:opacity-50"
              >
                🎬 حفظ والانتقال لتوليد الفيديوهات
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  )
}