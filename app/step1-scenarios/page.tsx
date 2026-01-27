'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function CreateScenes() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [scenes, setScenes] = useState<any[]>([])
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0)
  const [editingMode, setEditingMode] = useState(false)
  const [editedContent, setEditedContent] = useState({ 
    title: '', 
    imageDescription: '',
    videoDescription: '',
    voiceOver: '' 
  })
  
  const [formData, setFormData] = useState({
    prompt: '',
    lang: 'العربية',
    numberOfScenes: 3,
    style: 'احترافي',
    referenceImages: [] as string[]
  })

  // حالة الصور المرجعية (dynamic - max 3)
  const [imageSlots, setImageSlots] = useState<Array<{
    url: string
    uploading: boolean
    hasUrl: boolean
  }>>([])

  const IMGBB_API_KEY = '025813f6558b39d1223c0d2d3cf2f470'

  // هل فيه صورة بترفع دلوقتي؟
  const isAnyImageUploading = imageSlots.some(slot => slot.uploading)

  // استرجاع البيانات من sessionStorage عند التحميل
  useEffect(() => {
    const savedData = sessionStorage.getItem('create-scenes-data')
    if (savedData) {
      const data = JSON.parse(savedData)
      setFormData(data.formData || formData)
      setScenes(data.scenes || [])
      setImageSlots(data.imageSlots || [])
    }
  }, [])

  // حفظ البيانات في sessionStorage عند أي تغيير
  useEffect(() => {
    if (formData.prompt || scenes.length > 0) {
      const dataToSave = {
        formData,
        scenes,
        imageSlots
      }
      sessionStorage.setItem('create-scenes-data', JSON.stringify(dataToSave))
    }
  }, [formData, scenes, imageSlots])

  // رفع صورة على ImageBB
  const uploadToImageBB = async (file: File, slotIndex: number): Promise<string> => {
    const updatedSlots = [...imageSlots]
    updatedSlots[slotIndex].uploading = true
    setImageSlots(updatedSlots)
    
    try {
      const formData = new FormData()
      formData.append('image', file)
      
      const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
        method: 'POST',
        body: formData
      })
      
      if (!response.ok) {
        throw new Error('Failed to upload image')
      }
      
      const data = await response.json()
      const imageUrl = data.data.url
      
      updatedSlots[slotIndex].uploading = false
      updatedSlots[slotIndex].url = imageUrl
      updatedSlots[slotIndex].hasUrl = true
      setImageSlots(updatedSlots)
      
      updateReferenceImages(updatedSlots)
      
      return imageUrl
      
    } catch (error) {
      console.error('❌ ImageBB upload error:', error)
      updatedSlots[slotIndex].uploading = false
      setImageSlots(updatedSlots)
      alert('فشل رفع الصورة')
      throw error
    }
  }

  // تحديث الـ referenceImages من الـ slots
  const updateReferenceImages = (slots: typeof imageSlots) => {
    const urls = slots
      .filter(slot => slot.url && slot.url.trim() !== '')
      .map(slot => slot.url)
    
    setFormData(prev => ({
      ...prev,
      referenceImages: urls
    }))
  }

  // إضافة slot جديد
  const handleAddImageSlot = () => {
    if (imageSlots.length < 3) {
      setImageSlots([...imageSlots, { url: '', uploading: false, hasUrl: false }])
    }
  }

  // إضافة/تعديل URL يدوي
  const handleUrlChange = (slotIndex: number, url: string) => {
    const updatedSlots = [...imageSlots]
    updatedSlots[slotIndex].url = url
    updatedSlots[slotIndex].hasUrl = url.trim() !== ''
    setImageSlots(updatedSlots)
    updateReferenceImages(updatedSlots)
  }

  // رفع صورة من الجهاز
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

  // حذف صورة من slot
  const handleRemoveImage = (slotIndex: number) => {
    const updatedSlots = imageSlots.filter((_, index) => index !== slotIndex)
    setImageSlots(updatedSlots)
    updateReferenceImages(updatedSlots)
  }

  // توليد المشاهد
  const handleGenerateScenes = async () => {
    if (!formData.prompt.trim()) {
      alert('يرجى إدخال الرسالة التسويقية')
      return
    }

    if (formData.numberOfScenes < 1) {
      alert('عدد المشاهد يجب أن يكون على الأقل 1')
      return
    }

    setLoading(true)
    
    try {
      const requestBody = {
        prompt: formData.prompt,
        Lang: formData.lang,
        numberOfScenes: formData.numberOfScenes,
        referenceImages: formData.referenceImages,
        style: formData.style
      }
      
      console.log('📤 Sending to n8n:', requestBody)
      
      const response = await fetch('https://n8n.srv1294246.hstgr.cloud/webhook/add-video-description', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })
      
      if (!response.ok) {
        throw new Error('Failed to generate scenes')
      }
      
      const data = await response.json()
      console.log('📥 Scenes response:', data)
      
      let scenesArray = []
      
      if (Array.isArray(data) && data.length > 0 && data[0].scenarios) {
        scenesArray = data[0].scenarios
      } else if (data.scenarios && Array.isArray(data.scenarios)) {
        scenesArray = data.scenarios
      } else if (Array.isArray(data)) {
        scenesArray = data
      } else {
        throw new Error('Invalid response format')
      }
      
      if (scenesArray.length === 0) {
        throw new Error('No scenes found')
      }
      
      setScenes(scenesArray)
      setCurrentSceneIndex(0)
      
      // حفظ في sessionStorage للـ final content page
      const outputData = {
        scenes: scenesArray,
        formData: formData
      }
      sessionStorage.setItem('scenes-output', JSON.stringify(outputData))
      
      setLoading(false)
      
    } catch (error) {
      console.error('❌ Error:', error)
      setLoading(false)
      alert('فشل توليد المشاهد.')
    }
  }

  // التنقل للمشهد التالي
  const handleNextScene = () => {
    if (currentSceneIndex < scenes.length - 1) {
      setCurrentSceneIndex(currentSceneIndex + 1)
      setEditingMode(false)
    }
  }

  // التنقل للمشهد السابق
  const handlePreviousScene = () => {
    if (currentSceneIndex > 0) {
      setCurrentSceneIndex(currentSceneIndex - 1)
      setEditingMode(false)
    }
  }

  // تعديل مشهد
  const handleEditScene = () => {
    const scene = scenes[currentSceneIndex]
    setEditingMode(true)
    setEditedContent({
      title: scene.title,
      imageDescription: scene.imageDescription,
      videoDescription: scene.videoDescription || '',
      voiceOver: scene.voiceOver
    })
  }

  // حفظ التعديل
  const handleSaveEdit = () => {
    const updatedScenes = [...scenes]
    updatedScenes[currentSceneIndex] = {
      ...updatedScenes[currentSceneIndex],
      title: editedContent.title,
      imageDescription: editedContent.imageDescription,
      videoDescription: editedContent.videoDescription,
      voiceOver: editedContent.voiceOver
    }
    setScenes(updatedScenes)
    
    // تحديث sessionStorage
    const outputData = {
      scenes: updatedScenes,
      formData: formData
    }
    sessionStorage.setItem('scenes-output', JSON.stringify(outputData))
    
    setEditingMode(false)
  }

  // إلغاء التعديل
  const handleCancelEdit = () => {
    setEditingMode(false)
    setEditedContent({ title: '', imageDescription: '', videoDescription: '', voiceOver: '' })
  }

  // ✅ الموافقة والانتقال
const handleApprove = () => {
  const outputData = {
    scenes: scenes,
    formData: formData
  }
  sessionStorage.setItem('scenes-output', JSON.stringify(outputData))

   sessionStorage.setItem('step1-output', JSON.stringify({
    scenes: scenes
  }))

  router.push('/step2-images?from=step1')
}

  const currentScene = scenes[currentSceneIndex]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">
            ← العودة للرئيسية
          </Link>
          <div className="bg-purple-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-purple-500/30">
            <span className="text-purple-300 font-semibold">إنشاء المشاهد</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          
          {/* Left Panel: Input Form */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-6">
            
            <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-700">
              <div className="text-4xl">🎬</div>
              <div>
                <h1 className="text-2xl font-bold text-white">إنشاء المشاهد</h1>
                <p className="text-gray-400 text-sm">أدخل التفاصيل وولّد المشاهد مباشرة</p>
              </div>
            </div>

            {/* Form */}
            <div className="space-y-5">
              
              {/* الرسالة التسويقية */}
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  الرسالة التسويقية *
                </label>
                <textarea
                  value={formData.prompt}
                  onChange={(e) => setFormData({...formData, prompt: e.target.value})}
                  className="w-full p-3 bg-slate-900 border-2 border-slate-600 text-white rounded-lg focus:border-purple-500 focus:outline-none h-32 text-sm resize-none placeholder-gray-500"
                  dir="rtl"
                  placeholder="أدخل الرسالة التسويقية للمنتج أو الخدمة..."
                  required
                />
              </div>

              {/* اللغة وعدد المشاهد */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    اللغة *
                  </label>
                  <select
                    value={formData.lang}
                    onChange={(e) => setFormData({...formData, lang: e.target.value})}
                    className="w-full p-3 bg-slate-900 border-2 border-slate-600 text-white rounded-lg focus:border-purple-500 focus:outline-none text-sm cursor-pointer"
                  >
                    <option value="العربية">العربية</option>
                    <option value="الإنجليزية">English</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    عدد المشاهد *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.numberOfScenes}
                    onChange={(e) => setFormData({...formData, numberOfScenes: parseInt(e.target.value) || 1})}
                    className="w-full p-3 bg-slate-900 border-2 border-slate-600 text-white rounded-lg focus:border-purple-500 focus:outline-none text-sm"
                    placeholder="3"
                    required
                  />
                </div>
              </div>

              {/* صور مرجعية */}
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-3">
                  الصور المرجعية (اختياري - حد أقصى 3)
                </label>
                
                <div className="space-y-4">
                  {/* عرض الصور المضافة */}
                  {imageSlots.map((slot, index) => (
                    <div 
                      key={index} 
                      className="bg-slate-900 border-2 border-slate-700 rounded-xl p-4"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="bg-cyan-600 text-white w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                            {index + 1}
                          </div>
                          <h4 className="text-sm font-semibold text-gray-300">
                            صورة مرجعية
                          </h4>
                        </div>
                        <button
                          onClick={() => handleRemoveImage(index)}
                          className="bg-red-600 text-white w-8 h-8 rounded-full text-sm font-bold hover:bg-red-700 transition-colors flex items-center justify-center"
                        >
                          ✕
                        </button>
                      </div>

                      {/* URL Input */}
                      <div className="mb-3">
                        <label className="block text-xs text-gray-400 mb-1">
                          رابط الصورة (URL)
                        </label>
                        <input
                          type="url"
                          value={slot.url}
                          onChange={(e) => handleUrlChange(index, e.target.value)}
                          disabled={slot.uploading}
                          className="w-full p-2.5 bg-slate-800 border-2 border-cyan-600 text-white rounded-lg focus:border-cyan-500 focus:outline-none text-sm placeholder-gray-500 disabled:opacity-50"
                          placeholder="https://example.com/image.png"
                          dir="ltr"
                        />
                      </div>

                      <p className="text-center text-xs text-gray-500 mb-3">أو</p>

                      {/* Browse Button */}
                      <div className="relative">
                        <label className={`block w-full ${slot.hasUrl ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                          <div className={`bg-slate-800 border-2 border-dashed ${
                            slot.hasUrl ? 'border-slate-700' : 'border-cyan-600'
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

                      {/* معاينة الصورة */}
                      {slot.url && !slot.uploading && (
                        <div className="mt-3 border-2 border-slate-700 rounded-lg overflow-hidden">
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

                  {/* زرار إضافة صورة جديدة */}
                  {imageSlots.length < 3 && (
                    <button
                      onClick={handleAddImageSlot}
                      className="w-full bg-slate-900 border-2 border-dashed border-cyan-600 text-cyan-400 py-4 rounded-xl font-bold hover:border-cyan-500 hover:bg-cyan-500/5 transition-all"
                    >
                      + إضافة صورة مرجعية
                    </button>
                  )}

                  {imageSlots.length === 0 && (
                    <div className="text-center text-gray-500 py-6">
                      <div className="text-4xl mb-2 opacity-60">📸</div>
                      <p className="text-xs">لا توجد صور مرجعية بعد</p>
                    </div>
                  )}
                </div>
              </div>

              {/* زر التوليد */}
              <button
                onClick={handleGenerateScenes}
                disabled={loading || isAnyImageUploading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-xl font-bold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '⏳ جاري التوليد...' : '🚀 توليد المشاهد'}
              </button>

            </div>

          </div>

          {/* Right Panel: Scene Viewer */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-6">
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">
                🎬 المشاهد المولدة
              </h2>
              {scenes.length > 0 && (
                <span className="bg-purple-500/20 text-purple-300 px-4 py-2 rounded-full text-base font-bold border border-purple-500/30">
                  {currentSceneIndex + 1} / {scenes.length}
                </span>
              )}
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-500 mx-auto mb-6"></div>
                <p className="text-white text-lg font-bold mb-2">جاري توليد المشاهد...</p>
                <p className="text-purple-300 text-sm">قد يستغرق توليد المشاهد 1 : 3 دقائق</p>
              </div>
            ) : scenes.length === 0 ? (
              <div className="text-center text-gray-500 py-12">
                <div className="text-6xl mb-4 opacity-60">🎬</div>
                <p className="text-sm">لا توجد مشاهد بعد</p>
                <p className="text-xs mt-2 text-gray-600">املأ النموذج واضغط على "توليد المشاهد"</p>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Scene Box */}
                <div className="bg-slate-900 border-2 border-purple-500 rounded-2xl p-6 min-h-[600px]">
                  
                  {/* Scene Header */}
                  <div className="flex items-center gap-4 mb-6 pb-4 border-b-2 border-slate-700">
                    <div className="bg-purple-600 text-white w-14 h-14 rounded-full flex items-center justify-center font-bold text-2xl flex-shrink-0">
                      {currentScene.id}
                    </div>
                    {editingMode ? (
                      <input
                        type="text"
                        value={editedContent.title}
                        onChange={(e) => setEditedContent({...editedContent, title: e.target.value})}
                        className="flex-1 text-2xl font-bold text-white bg-slate-800 border-2 border-orange-500 rounded-lg px-4 py-3 focus:outline-none text-right"
                        dir="rtl"
                      />
                    ) : (
                      <h3 className="flex-1 text-2xl font-bold text-white text-right" dir="rtl">
                        {currentScene.title}
                      </h3>
                    )}
                  </div>

                  {/* Scene Content */}
                  {editingMode ? (
                    <div className="space-y-5">
                      {/* وصف الصورة */}
                      <div>
                        <label className="block text-base text-cyan-400 font-bold mb-3">
                          📸 وصف الصورة:
                        </label>
                        <textarea
                          value={editedContent.imageDescription}
                          onChange={(e) => setEditedContent({...editedContent, imageDescription: e.target.value})}
                          className="w-full p-4 bg-slate-800 border-2 border-cyan-500 text-white rounded-lg focus:outline-none text-base text-right leading-relaxed"
                          dir="rtl"
                          rows={6}
                        />
                      </div>

                      {/* وصف الحركة والفيديو */}
                      <div>
                        <label className="block text-base text-green-400 font-bold mb-3">
                          🎥 وصف الحركة والفيديو:
                        </label>
                        <textarea
                          value={editedContent.videoDescription}
                          onChange={(e) => setEditedContent({...editedContent, videoDescription: e.target.value})}
                          className="w-full p-4 bg-slate-800 border-2 border-green-500 text-white rounded-lg focus:outline-none text-base text-right leading-relaxed"
                          dir="rtl"
                          rows={5}
                        />
                      </div>

                      {/* التعليق الصوتي */}
                      <div>
                        <label className="block text-base text-orange-400 font-bold mb-3">
                          🎙️ التعليق الصوتي:
                        </label>
                        <textarea
                          value={editedContent.voiceOver}
                          onChange={(e) => setEditedContent({...editedContent, voiceOver: e.target.value})}
                          className="w-full p-4 bg-slate-800 border-2 border-orange-500 text-white rounded-lg focus:outline-none text-base text-right leading-relaxed"
                          dir="rtl"
                          rows={3}
                        />
                      </div>

                      {/* أزرار الحفظ والإلغاء */}
                      <div className="flex gap-3 pt-4">
                        <button 
                          onClick={handleSaveEdit}
                          className="flex-1 bg-green-600 text-white py-3 rounded-xl text-base font-bold hover:bg-green-700 transition-all"
                        >
                          ✓ حفظ التعديلات
                        </button>
                        <button 
                          onClick={handleCancelEdit}
                          className="flex-1 bg-slate-600 text-white py-3 rounded-xl text-base font-bold hover:bg-slate-700 transition-all"
                        >
                          ✕ إلغاء
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {/* وصف الصورة */}
                      <div className="bg-slate-800/50 border-2 border-cyan-500/30 rounded-xl p-5">
                        <p className="text-base text-cyan-400 font-bold mb-3">
                          📸 وصف الصورة:
                        </p>
                        <p className="text-base text-gray-200 text-right leading-loose" dir="rtl">
                          {currentScene.imageDescription}
                        </p>
                      </div>

                      {/* وصف الحركة والفيديو */}
                      {currentScene.videoDescription && (
                        <div className="bg-slate-800/50 border-2 border-green-500/30 rounded-xl p-5">
                          <p className="text-base text-green-400 font-bold mb-3">
                            🎥 وصف الحركة والفيديو:
                          </p>
                          <p className="text-base text-gray-200 text-right leading-loose" dir="rtl">
                            {currentScene.videoDescription}
                          </p>
                        </div>
                      )}

                      {/* التعليق الصوتي */}
                      <div className="bg-slate-800/50 border-2 border-orange-500/30 rounded-xl p-5">
                        <p className="text-base text-orange-400 font-bold mb-3">
                          🎙️ التعليق الصوتي:
                        </p>
                        <p className="text-base text-gray-200 text-right leading-loose" dir="rtl">
                          {currentScene.voiceOver}
                        </p>
                      </div>

                      {/* زر التعديل */}
                      <button 
                        onClick={handleEditScene}
                        className="w-full py-3 border-2 border-orange-500 text-orange-400 rounded-xl text-base font-bold hover:bg-orange-500/10 transition-all"
                      >
                        ✎ تعديل المشهد
                      </button>
                    </div>
                  )}

                </div>

                {/* Navigation Arrows */}
                <div className="flex items-center justify-between gap-4">
                  <button
                    onClick={handlePreviousScene}
                    disabled={currentSceneIndex === 0}
                    className="flex-1 bg-slate-700 text-white py-4 rounded-xl text-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <span className="text-2xl">→</span>
                    <span>المشهد السابق</span>
                  </button>
                  
                  <button
                    onClick={handleNextScene}
                    disabled={currentSceneIndex === scenes.length - 1}
                    className="flex-1 bg-slate-700 text-white py-4 rounded-xl text-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <span>المشهد التالي</span>
                    <span className="text-2xl">←</span>
                  </button>
                </div>

                {/* Approve Button */}
                <button
                  onClick={handleApprove}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-5 rounded-xl text-xl font-bold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg disabled:opacity-50"
                >
                  ✓ الموافقة والمتابعة
                </button>

              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  )
}