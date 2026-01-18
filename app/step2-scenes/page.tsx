'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function Step2Scenes() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [scenes, setScenes] = useState<any[]>([])
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editedContent, setEditedContent] = useState({ title: '', description: '' })
  const [hasImportedData, setHasImportedData] = useState(false)
  
  const [formData, setFormData] = useState({
    selectedScript: '',
    duration: '25',
    videoStyle: ''
  })

  // ✅ استرجاع الـ History عند التحميل
  useEffect(() => {
    const savedData = sessionStorage.getItem('step2-history')
    if (savedData) {
      const history = JSON.parse(savedData)
      setFormData(history.formData || formData)
      setScenes(history.scenes || [])
    }
  }, [])

  // ✅ حفظ الـ History عند أي تغيير
  useEffect(() => {
    if (formData.selectedScript || scenes.length > 0) {
      const history = {
        formData,
        scenes
      }
      sessionStorage.setItem('step2-history', JSON.stringify(history))
    }
  }, [formData, scenes])

  useEffect(() => {
    const fromStep1 = searchParams.get('from') === 'step1'
    if (fromStep1) {
      handleImportFromStep1()
    }
  }, [searchParams])

  const handleImportFromStep1 = () => {
    const step1Data = sessionStorage.getItem('step1-output')
    if (step1Data) {
      const data = JSON.parse(step1Data)
      setFormData({
        selectedScript: data.selectedScript.content,
        duration: data.formData.duration,
        videoStyle: data.formData.videoStyle
      })
      setHasImportedData(true)
    }
  }

  const handleGenerateScenes = async () => {
    if (!formData.selectedScript || !formData.videoStyle) {
      alert('يرجى ملء جميع الحقول المطلوبة')
      return
    }

    setLoading(true)
    
    try {
      const requestBody = {
        selectedScript: formData.selectedScript,
        duration: parseInt(formData.duration),
        style: formData.videoStyle
      }
      
      console.log('📤 Sending to generate scenes:', requestBody)
      
      const response = await fetch('http://localhost:5678/webhook/generate-5-scenes', {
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
      
      if (Array.isArray(data) && data.length > 0 && data[0].scenes) {
        scenesArray = data[0].scenes
      } else if (data.scenes && Array.isArray(data.scenes)) {
        scenesArray = data.scenes
      } else if (Array.isArray(data)) {
        scenesArray = data
      } else {
        throw new Error('Invalid response format')
      }
      
      const firstFiveScenes = scenesArray.slice(0, 5)
      
      if (firstFiveScenes.length === 0) {
        throw new Error('No scenes found')
      }
      
      setScenes(firstFiveScenes)
      setLoading(false)
      
    } catch (error) {
      console.error('❌ Error generating scenes:', error)
      setLoading(false)
      alert('فشل توليد المشاهد.')
    }
  }

  const handleApproveScenes = () => {
    const step2Output = {
      scenes: scenes,
      formData: formData
    }
    sessionStorage.setItem('step2-output', JSON.stringify(step2Output))
    
    router.push('/step3-images?from=step2')
  }

  const handleEditScene = (index: number) => {
    setEditingIndex(index)
    setEditedContent({
      title: scenes[index].title,
      description: scenes[index].description
    })
  }

  const handleSaveEdit = (index: number) => {
    const updatedScenes = [...scenes]
    updatedScenes[index].title = editedContent.title
    updatedScenes[index].description = editedContent.description
    setScenes(updatedScenes)
    setEditingIndex(null)
    setEditedContent({ title: '', description: '' })
  }

  const handleCancelEdit = () => {
    setEditingIndex(null)
    setEditedContent({ title: '', description: '' })
  }

  const handleRegenerateScenes = () => {
    handleGenerateScenes()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">
            ← العودة للرئيسية
          </Link>
          <div className="bg-pink-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-pink-500/30">
            <span className="text-pink-300 font-semibold">الخطوة 2: المشاهد</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          
          {/* Left Panel: Input Form */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-6">
            
            <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-700">
              <div className="text-4xl">🎬</div>
              <div>
                <h1 className="text-2xl font-bold text-white">توليد المشاهد</h1>
                <p className="text-gray-400 text-sm">تحويل السيناريو إلى 5 مشاهد تفصيلية</p>
              </div>
            </div>

            {/* Import Button */}
            {!hasImportedData && (
              <div className="mb-6">
                <button
                  onClick={handleImportFromStep1}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-all"
                >
                  📥 استيراد السيناريو من الخطوة 1
                </button>
              </div>
            )}

            {hasImportedData && (
              <div className="mb-6 bg-green-500/10 border-r-4 border-green-500 p-3 rounded">
                <p className="text-sm text-green-400 font-semibold">
                  ✅ تم استيراد السيناريو من الخطوة 1
                </p>
              </div>
            )}

            {/* Form */}
            <div className="space-y-4">
              
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  السيناريو المختار *
                </label>
                <textarea
                  value={formData.selectedScript}
                  onChange={(e) => setFormData({...formData, selectedScript: e.target.value})}
                  className="w-full p-3 bg-slate-900 border-2 border-slate-600 text-white rounded-lg focus:border-pink-500 focus:outline-none h-32 text-sm resize-none placeholder-gray-500"
                  dir="rtl"
                  placeholder="الصق السيناريو هنا أو استورده من الخطوة 1..."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    المدة (بالثواني)
                  </label>
                  <select
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: e.target.value})}
                    className="w-full p-3 bg-slate-900 border-2 border-slate-600 text-white rounded-lg focus:border-pink-500 focus:outline-none text-sm cursor-pointer"
                  >
                    <option value="25">25 ثانية</option>
                    <option value="50">50 ثانية</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    أسلوب الفيديو *
                  </label>
                  <input
                    type="text"
                    value={formData.videoStyle}
                    onChange={(e) => setFormData({...formData, videoStyle: e.target.value})}
                    className="w-full p-3 bg-slate-900 border-2 border-slate-600 text-white rounded-lg focus:border-pink-500 focus:outline-none text-sm placeholder-gray-500"
                    dir="rtl"
                    placeholder="أسلوب التصوير..."
                    required
                  />
                </div>
              </div>

              <button
                onClick={handleGenerateScenes}
                disabled={loading}
                className="w-full bg-gradient-to-r from-pink-600 to-red-600 text-white py-4 rounded-xl font-bold hover:from-pink-700 hover:to-red-700 transition-all shadow-lg disabled:opacity-50"
              >
                {loading ? '⏳ جاري التوليد...' : '🚀 توليد المشاهد'}
              </button>

            </div>

          </div>

          {/* Right Panel: Generated Scenes */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-6 overflow-y-auto max-h-[800px]">
            
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">
                🎬 المشاهد المولدة
              </h2>
              {scenes.length > 0 && (
                <span className="bg-pink-500/20 text-pink-300 px-3 py-1 rounded-full text-sm font-bold border border-pink-500/30">
                  {scenes.length} مشاهد
                </span>
              )}
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
                <p className="text-gray-300 font-semibold">جاري توليد المشاهد...</p>
              </div>
            ) : scenes.length === 0 ? (
              <div className="text-center text-gray-500 py-12">
                <div className="text-6xl mb-4 opacity-60">🎬</div>
                <p className="text-sm">لا توجد مشاهد بعد</p>
                <p className="text-xs mt-2 text-gray-600">املأ النموذج واضغط على "توليد المشاهد"</p>
              </div>
            ) : (
              <div className="space-y-4">
                {scenes.map((scene, index) => (
                  <div 
                    key={scene.sceneNumber} 
                    className="border-2 border-slate-600 rounded-xl p-4 hover:border-pink-500 transition-all"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="bg-pink-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                        {scene.sceneNumber}
                      </div>
                      {editingIndex === index ? (
                        <input
                          type="text"
                          value={editedContent.title}
                          onChange={(e) => setEditedContent({...editedContent, title: e.target.value})}
                          className="flex-1 font-bold text-white bg-slate-900 border-2 border-orange-500 rounded px-2 py-1 focus:border-orange-400 focus:outline-none text-right text-sm"
                          dir="rtl"
                        />
                      ) : (
                        <h4 className="flex-1 font-bold text-white text-right text-sm" dir="rtl">
                          {scene.title}
                        </h4>
                      )}
                    </div>
                    
                    {editingIndex === index ? (
                      <div>
                        <textarea
                          value={editedContent.description}
                          onChange={(e) => setEditedContent({...editedContent, description: e.target.value})}
                          className="w-full p-3 bg-slate-900 border-2 border-orange-500 text-white rounded-lg focus:border-orange-400 focus:outline-none min-h-[100px] text-xs text-right mb-3"
                          dir="rtl"
                        />
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleSaveEdit(index)}
                            className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-green-700"
                          >
                            ✓ حفظ
                          </button>
                          <button 
                            onClick={handleCancelEdit}
                            className="flex-1 bg-slate-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-700"
                          >
                            ✕ إلغاء
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="bg-slate-900 p-3 rounded-lg border border-slate-600 mb-3 max-h-[150px] overflow-y-auto">
                          <p className="text-xs text-gray-300 text-right leading-relaxed" dir="rtl">
                            {scene.description}
                          </p>
                        </div>
                        <button 
                          onClick={() => handleEditScene(index)}
                          className="w-full py-2 border-2 border-orange-500 text-orange-400 rounded-lg text-sm font-bold hover:bg-orange-500/10"
                        >
                          ✎ تعديل المشهد
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {/* Action Buttons */}
                <div className="sticky bottom-0 bg-slate-800 pt-4 border-t-2 border-slate-700 space-y-3">
                  <button
                    onClick={handleRegenerateScenes}
                    disabled={loading}
                    className="w-full bg-orange-600 text-white py-3 rounded-xl font-bold hover:bg-orange-700 transition-all shadow-lg disabled:opacity-50"
                  >
                    🔄 إعادة توليد المشاهد
                  </button>
                  <button
                    onClick={handleApproveScenes}
                    disabled={loading}
                    className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg disabled:opacity-50"
                  >
                    ✓ اعتماد والانتقال للخطوة 3
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  )
}