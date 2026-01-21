'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function Step1Scenarios() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [scripts, setScripts] = useState<any[]>([])
  const [selectedScript, setSelectedScript] = useState<any>(null)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editedContent, setEditedContent] = useState('')
  
  const [formData, setFormData] = useState({
    message: '',
    duration: '25',
    brandName: '',
    videoStyle: ''
  })

  // ✅ استرجاع الـ History عند التحميل
  useEffect(() => {
    const savedData = sessionStorage.getItem('step1-history')
    if (savedData) {
      const history = JSON.parse(savedData)
      setFormData(history.formData || formData)
      setScripts(history.scripts || [])
      setSelectedScript(history.selectedScript || null)
    }
  }, [])

  // ✅ حفظ الـ History عند أي تغيير
  useEffect(() => {
    if (formData.message || scripts.length > 0) {
      const history = {
        formData,
        scripts,
        selectedScript
      }
      sessionStorage.setItem('step1-history', JSON.stringify(history))
    }
  }, [formData, scripts, selectedScript])

  const handleGenerateScripts = async () => {
    if (!formData.message || !formData.brandName || !formData.videoStyle) {
      alert('يرجى ملء جميع الحقول المطلوبة')
      return
    }

    setLoading(true)
    
    try {
      const requestBody = {
        prompt: formData.message,
        duration: parseInt(formData.duration),
        client: formData.brandName,
        style: formData.videoStyle
      }
      
      console.log('📤 Sending to n8n:', requestBody)
      
      const response = await fetch('https://karimhamdallah2.app.n8n.cloud/webhook/add-video-description', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })
      
      if (!response.ok) {
        throw new Error('Failed to generate scripts')
      }
      
      const data = await response.json()
      console.log('📥 Raw response:', data)
      
      let scriptsArray = []
      
      if (Array.isArray(data) && data.length > 0 && data[0].scenarios) {
        scriptsArray = data[0].scenarios
      } else if (data.scenarios && Array.isArray(data.scenarios)) {
        scriptsArray = data.scenarios
      } else if (Array.isArray(data)) {
        scriptsArray = data
      } else {
        throw new Error('Invalid response format')
      }
      
      if (scriptsArray.length === 0) {
        throw new Error('No scripts found')
      }
      
      setScripts(scriptsArray)
      setLoading(false)
      
    } catch (error) {
      console.error('❌ Error:', error)
      setLoading(false)
      alert('فشل توليد السيناريوهات.')
    }
  }

  const handleSelectScript = (script: any) => {
    setSelectedScript(script)
    
    const step1Output = {
      selectedScript: script,
      formData: formData
    }
    sessionStorage.setItem('step1-output', JSON.stringify(step1Output))
    
    router.push('/step2-scenes?from=step1')
  }

  const handleEditScript = (index: number) => {
    setEditingIndex(index)
    setEditedContent(scripts[index].content)
  }

  const handleSaveEdit = (index: number) => {
    const updatedScripts = [...scripts]
    updatedScripts[index].content = editedContent
    setScripts(updatedScripts)
    setEditingIndex(null)
    setEditedContent('')
  }

  const handleCancelEdit = () => {
    setEditingIndex(null)
    setEditedContent('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">
            ← العودة للرئيسية
          </Link>
          <div className="bg-purple-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-purple-500/30">
            <span className="text-purple-300 font-semibold">الخطوة 1: السيناريوهات</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          
          {/* Left Panel: Input Form */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-6">
            
            <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-700">
              <div className="text-4xl">📋</div>
              <div>
                <h1 className="text-2xl font-bold text-white">توليد السيناريوهات</h1>
                <p className="text-gray-400 text-sm">أدخل معلومات الفيديو وولّد 3 سيناريوهات</p>
              </div>
            </div>

            {/* Form */}
            <div className="space-y-4">
              
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  الرسالة التسويقية *
                </label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  className="w-full p-3 bg-slate-900 border-2 border-slate-600 text-white rounded-lg focus:border-purple-500 focus:outline-none h-24 text-sm resize-none placeholder-gray-500"
                  dir="rtl"
                  placeholder="أدخل الرسالة التسويقية..."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    اسم العلامة التجارية *
                  </label>
                  <input
                    type="text"
                    value={formData.brandName}
                    onChange={(e) => setFormData({...formData, brandName: e.target.value})}
                    className="w-full p-3 bg-slate-900 border-2 border-slate-600 text-white rounded-lg focus:border-purple-500 focus:outline-none text-sm placeholder-gray-500"
                    placeholder="FoodieGo"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    المدة (بالثواني)
                  </label>
                  <select
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: e.target.value})}
                    className="w-full p-3 bg-slate-900 border-2 border-slate-600 text-white rounded-lg focus:border-purple-500 focus:outline-none text-sm cursor-pointer"
                  >
                    <option value="25">25 ثانية</option>
                    <option value="50">50 ثانية</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  أسلوب الفيديو *
                </label>
                <textarea
                  value={formData.videoStyle}
                  onChange={(e) => setFormData({...formData, videoStyle: e.target.value})}
                  className="w-full p-3 bg-slate-900 border-2 border-slate-600 text-white rounded-lg focus:border-purple-500 focus:outline-none h-20 text-sm resize-none placeholder-gray-500"
                  dir="rtl"
                  placeholder="مثال: أسلوب تصوير فوتوغرافي طبيعي واقعي في بيئة مصرية"
                  required
                />
              </div>

              <button
                onClick={handleGenerateScripts}
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-xl font-bold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg disabled:opacity-50"
              >
                {loading ? '⏳ جاري التوليد...' : '🚀 توليد السيناريوهات'}
              </button>

            </div>

          </div>

          {/* Right Panel: Generated Scenarios */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-6 overflow-y-auto max-h-[800px]">
            
            <h2 className="text-xl font-bold text-white mb-4">
              📋 السيناريوهات المولدة
            </h2>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
                <p className="text-gray-300 font-semibold">جاري توليد السيناريوهات...</p>
              </div>
            ) : scripts.length === 0 ? (
              <div className="text-center text-gray-500 py-12">
                <div className="text-6xl mb-4 opacity-60">📋</div>
                <p className="text-sm">لا توجد سيناريوهات بعد</p>
                <p className="text-xs mt-2 text-gray-600">املأ النموذج واضغط على "توليد السيناريوهات"</p>
              </div>
            ) : (
              <div className="space-y-4">
                {scripts.map((script, index) => (
                  <div 
                    key={script.id} 
                    className={`border-2 rounded-xl p-4 transition-all ${
                      selectedScript?.id === script.id 
                        ? 'border-green-500 bg-green-500/10' 
                        : 'border-slate-600 hover:border-purple-500'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-white">
                        {script.title}
                        {selectedScript?.id === script.id && (
                          <span className="mr-2 text-green-400 text-sm">✓ محدد</span>
                        )}
                      </h4>
                      <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded-full">
                        {script.style}
                      </span>
                    </div>
                    
                    {editingIndex === index ? (
                      <div>
                        <textarea
                          value={editedContent}
                          onChange={(e) => setEditedContent(e.target.value)}
                          className="w-full p-3 bg-slate-900 border-2 border-orange-500 text-white rounded-lg min-h-[150px] text-sm text-right"
                          dir="rtl"
                        />
                        <div className="flex gap-2 mt-3">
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
                        <div className="bg-slate-900 p-3 rounded-lg border border-slate-600 mb-3 max-h-[200px] overflow-y-auto">
                          <p className="text-xs text-gray-300 text-right whitespace-pre-wrap leading-relaxed" dir="rtl">
                            {script.content}
                          </p>
                        </div>
                        
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleSelectScript(script)}
                            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 rounded-lg text-sm font-bold hover:from-purple-700 hover:to-pink-700"
                          >
                            ✓ اختيار والانتقال للخطوة 2
                          </button>
                          <button 
                            onClick={() => handleEditScript(index)}
                            className="px-4 py-2 border-2 border-orange-500 text-orange-400 rounded-lg text-sm font-bold hover:bg-orange-500/10"
                          >
                            ✎ تعديل
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  )
}