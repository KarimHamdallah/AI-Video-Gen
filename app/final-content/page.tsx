'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function FinalContentPage() {
  const [step1Data, setStep1Data] = useState<any>(null)
  const [step2Data, setStep2Data] = useState<any>(null)
  const [step3Data, setStep3Data] = useState<any>(null)
  const [step4Data, setStep4Data] = useState<any>(null)

  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    loadAllData()
  }, [])

  const loadAllData = () => {
    const s1 = sessionStorage.getItem('step1-output')  // Scenes
    const s2 = sessionStorage.getItem('step2-output')  // Images
    const s3 = sessionStorage.getItem('step3-output')  // Videos
    const s4 = sessionStorage.getItem('step4-output')  // Voices

    if (s1) setStep1Data(JSON.parse(s1))
    if (s2) setStep2Data(JSON.parse(s2))
    if (s3) setStep3Data(JSON.parse(s3))
    if (s4) setStep4Data(JSON.parse(s4))
  }

  const downloadTextFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const downloadScenes = () => {
    if (step1Data?.scenes) {
      let content = '📋 المشاهد\n\n'
      step1Data.scenes.forEach((scene: any, index: number) => {
        content += `المشهد ${index + 1}: ${scene.title}\n`
        content += `📸 وصف الصورة: ${scene.imageDescription}\n`
        content += `🎥 وصف الفيديو: ${scene.videoDescription || 'لا يوجد'}\n`
        content += `🎙️ التعليق الصوتي: ${scene.voiceOver}\n\n`
      })
      downloadTextFile(content, 'scenes.txt')
    }
  }

  const downloadAllAsJSON = () => {
    const allData = {
      step1: step1Data,
      step2: step2Data,
      step3: step3Data,
      step4: step4Data
    }
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'project-data.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const getCompletionStats = () => {
    const steps = [step1Data, step2Data, step3Data, step4Data]
    const completed = steps.filter(s => s !== null).length
    return { completed, total: 4, percentage: (completed / 4) * 100 }
  }

  const stats = getCompletionStats()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">
            ← العودة للرئيسية
          </Link>
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-sm rounded-full px-6 py-3 border border-purple-500/30">
            <span className="text-purple-300 font-semibold text-lg">🎉 المحتوى النهائي</span>
          </div>
        </div>

        {/* Main Header */}
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 rounded-xl p-8 mb-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">المحتوى النهائي</h1>
              <p className="text-purple-100 text-lg">عرض وتحميل جميع الأصول المولدة</p>
            </div>
            <div className="text-right">
              <div className="text-5xl font-bold text-white">{stats.completed}/4</div>
              <p className="text-purple-100 text-sm">خطوات مكتملة</p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-6">
            <div className="w-full bg-white/20 rounded-full h-4">
              <div 
                className="bg-white h-4 rounded-full transition-all flex items-center justify-center"
                style={{ width: `${stats.percentage}%` }}
              >
                <span className="text-xs font-bold text-purple-600">{Math.round(stats.percentage)}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Actions */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <button
            onClick={downloadAllAsJSON}
            className="bg-slate-800 border border-slate-700 rounded-xl p-4 hover:bg-slate-700 transition-all"
          >
            <div className="text-3xl mb-2">📦</div>
            <h3 className="text-white font-bold mb-1">تحميل كل البيانات</h3>
            <p className="text-gray-400 text-xs">JSON File</p>
          </button>
          
          <button
            onClick={() => {
              if (confirm('هل تريد مسح جميع البيانات؟')) {
                sessionStorage.clear()
                window.location.reload()
              }
            }}
            className="bg-red-900/30 border border-red-700 rounded-xl p-4 hover:bg-red-900/50 transition-all"
          >
            <div className="text-3xl mb-2">🗑️</div>
            <h3 className="text-white font-bold mb-1">مسح كل البيانات</h3>
            <p className="text-gray-400 text-xs">إعادة تعيين</p>
          </button>
          
          <button
            onClick={loadAllData}
            className="bg-blue-900/30 border border-blue-700 rounded-xl p-4 hover:bg-blue-900/50 transition-all"
          >
            <div className="text-3xl mb-2">🔄</div>
            <h3 className="text-white font-bold mb-1">تحديث البيانات</h3>
            <p className="text-gray-400 text-xs">إعادة تحميل</p>
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden mb-8">
          <div className="flex overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex-1 px-6 py-4 font-bold transition-all ${
                activeTab === 'overview'
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-800 text-gray-400 hover:bg-slate-700'
              }`}
            >
              📊 نظرة عامة
            </button>
            <button
              onClick={() => setActiveTab('text')}
              className={`flex-1 px-6 py-4 font-bold transition-all ${
                activeTab === 'text'
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-800 text-gray-400 hover:bg-slate-700'
              }`}
            >
              📝 المشاهد
            </button>
            <button
              onClick={() => setActiveTab('images')}
              className={`flex-1 px-6 py-4 font-bold transition-all ${
                activeTab === 'images'
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-800 text-gray-400 hover:bg-slate-700'
              }`}
            >
              🖼️ الصور
            </button>
            <button
              onClick={() => setActiveTab('videos')}
              className={`flex-1 px-6 py-4 font-bold transition-all ${
                activeTab === 'videos'
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-800 text-gray-400 hover:bg-slate-700'
              }`}
            >
              🎥 الفيديوهات
            </button>
            <button
              onClick={() => setActiveTab('voices')}
              className={`flex-1 px-6 py-4 font-bold transition-all ${
                activeTab === 'voices'
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-800 text-gray-400 hover:bg-slate-700'
              }`}
            >
              🎙️ الأصوات
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-8">
          
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white mb-6">📊 نظرة عامة على المشروع</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                
                {/* Step 1 - Scenes */}
                <div className={`border-2 rounded-xl p-6 ${step1Data ? 'border-green-500 bg-green-500/10' : 'border-slate-600 bg-slate-900'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">الخطوة 1</h3>
                    {step1Data ? (
                      <span className="text-green-400 text-2xl">✓</span>
                    ) : (
                      <span className="text-gray-500 text-2xl">○</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mb-4">المشاهد</p>
                  {step1Data ? (
                    <Link href="/scenes">
                      <button className="w-full bg-purple-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-purple-700">
                        عرض وتعديل
                      </button>
                    </Link>
                  ) : (
                    <Link href="/scenes">
                      <button className="w-full bg-slate-700 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-600">
                        ابدأ الآن
                      </button>
                    </Link>
                  )}
                </div>

                {/* Step 2 - Images */}
                <div className={`border-2 rounded-xl p-6 ${step2Data ? 'border-green-500 bg-green-500/10' : 'border-slate-600 bg-slate-900'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">الخطوة 2</h3>
                    {step2Data ? (
                      <span className="text-green-400 text-2xl">✓</span>
                    ) : (
                      <span className="text-gray-500 text-2xl">○</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mb-4">توليد الصور</p>
                  {step2Data ? (
                    <Link href="/step2-images">
                      <button className="w-full bg-pink-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-pink-700">
                        عرض وتعديل
                      </button>
                    </Link>
                  ) : (
                    <Link href="/step2-images">
                      <button className="w-full bg-slate-700 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-600">
                        ابدأ الآن
                      </button>
                    </Link>
                  )}
                </div>

                {/* Step 3 - Videos */}
                <div className={`border-2 rounded-xl p-6 ${step3Data ? 'border-green-500 bg-green-500/10' : 'border-slate-600 bg-slate-900'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">الخطوة 3</h3>
                    {step3Data ? (
                      <span className="text-green-400 text-2xl">✓</span>
                    ) : (
                      <span className="text-gray-500 text-2xl">○</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mb-4">توليد الفيديوهات</p>
                  {step3Data ? (
                    <Link href="/step3-videos">
                      <button className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-blue-700">
                        عرض وتعديل
                      </button>
                    </Link>
                  ) : (
                    <Link href="/step3-videos">
                      <button className="w-full bg-slate-700 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-600">
                        ابدأ الآن
                      </button>
                    </Link>
                  )}
                </div>

                {/* Step 4 - Voices */}
                <div className={`border-2 rounded-xl p-6 ${step4Data ? 'border-green-500 bg-green-500/10' : 'border-slate-600 bg-slate-900'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">الخطوة 4</h3>
                    {step4Data ? (
                      <span className="text-green-400 text-2xl">✓</span>
                    ) : (
                      <span className="text-gray-500 text-2xl">○</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mb-4">التعليق الصوتي</p>
                  {step4Data ? (
                    <Link href="/step4-voices">
                      <button className="w-full bg-green-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-green-700">
                        عرض وتعديل
                      </button>
                    </Link>
                  ) : (
                    <Link href="/step4-voices">
                      <button className="w-full bg-slate-700 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-600">
                        ابدأ الآن
                      </button>
                    </Link>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* Text Tab */}
          {activeTab === 'text' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white mb-6">📝 المشاهد</h2>
              
              {step1Data?.scenes ? (
                <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">المشاهد ({step1Data.scenes.length})</h3>
                    <button
                      onClick={downloadScenes}
                      className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-purple-700"
                    >
                      📥 تحميل
                    </button>
                  </div>
                  <div className="space-y-4">
                    {step1Data.scenes.map((scene: any, index: number) => (
                      <div key={index} className="bg-slate-800 p-6 rounded-lg border border-slate-600">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="bg-purple-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold">
                            {scene.id || index + 1}
                          </div>
                          <h4 className="text-lg font-bold text-white">{scene.title}</h4>
                        </div>
                        
                        {/* Image Description */}
                        <div className="mb-4">
                          <p className="text-cyan-400 font-semibold mb-2">📸 وصف الصورة:</p>
                          <p className="text-gray-300 text-sm text-right leading-relaxed" dir="rtl">
                            {scene.imageDescription}
                          </p>
                        </div>
                        
                        {/* Video Description */}
                        {scene.videoDescription && (
                          <div className="mb-4">
                            <p className="text-green-400 font-semibold mb-2">🎥 وصف الفيديو:</p>
                            <p className="text-gray-300 text-sm text-right leading-relaxed" dir="rtl">
                              {scene.videoDescription}
                            </p>
                          </div>
                        )}
                        
                        {/* Voice Over */}
                        <div>
                          <p className="text-orange-400 font-semibold mb-2">🎙️ التعليق الصوتي:</p>
                          <p className="text-gray-300 text-sm text-right leading-relaxed" dir="rtl">
                            {scene.voiceOver}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <div className="text-6xl mb-4">📝</div>
                  <p>لا توجد مشاهد بعد</p>
                </div>
              )}
            </div>
          )}

          {/* Images Tab */}
          {activeTab === 'images' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white mb-6">🖼️ الصور</h2>
              
              {step2Data?.generatedImages ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {step2Data.generatedImages.map((img: string, index: number) => (
                    img ? (
                      <div key={index} className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
                        <img src={img} alt={`Scene ${index + 1}`} className="w-full h-48 object-cover" />
                        <div className="p-4">
                          <h4 className="text-white font-bold mb-2">المشهد {index + 1}</h4>
                          <a 
                            href={img} 
                            download={`scene_${index + 1}.png`}
                            className="block w-full bg-pink-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-pink-700 text-center"
                          >
                            📥 تحميل
                          </a>
                        </div>
                      </div>
                    ) : null
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <div className="text-6xl mb-4">🖼️</div>
                  <p>لا توجد صور بعد</p>
                </div>
              )}
            </div>
          )}

          {/* Videos Tab */}
          {activeTab === 'videos' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white mb-6">🎥 الفيديوهات</h2>
              
              {step3Data?.generatedVideos && step3Data.generatedVideos.some((v: string) => v) ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {step3Data.generatedVideos.map((video: string, index: number) => (
                    video ? (
                      <div key={index} className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
                        <video 
                          src={video} 
                          controls
                          className="w-full"
                        />
                        <div className="p-4">
                          <h4 className="text-white font-bold mb-2">الفيديو {index + 1}</h4>
                          <a 
                            href={video} 
                            download={`video_${index + 1}.mp4`}
                            className="block w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-blue-700 text-center"
                          >
                            📥 تحميل
                          </a>
                        </div>
                      </div>
                    ) : null
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <div className="text-6xl mb-4">🎥</div>
                  <p>لا توجد فيديوهات بعد</p>
                </div>
              )}
            </div>
          )}

          {/* Voices Tab */}
          {activeTab === 'voices' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white mb-6">🎙️ التعليقات الصوتية</h2>
              
              {step4Data?.generatedAudios && step4Data.generatedAudios.some((a: string) => a) ? (
                <div className="space-y-4">
                  {step4Data.generatedAudios.map((audio: string, index: number) => (
                    audio ? (
                      <div key={index} className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="bg-green-600 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <h4 className="text-white font-bold">التعليق الصوتي {index + 1}</h4>
                            <p className="text-gray-400 text-sm">الصوت: {step4Data.selectedVoices?.[index] || 'Kore'}</p>
                          </div>
                        </div>
                        <audio 
                          controls
                          className="w-full mb-4"
                        >
                          <source 
                            src={`data:audio/wav;base64,${audio}`} 
                            type="audio/wav"
                          />
                        </audio>
                        <a 
                          href={`data:audio/wav;base64,${audio}`}
                          download={`voice_${index + 1}.wav`}
                          className="block w-full bg-green-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-green-700 text-center"
                        >
                          📥 تحميل
                        </a>
                      </div>
                    ) : null
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <div className="text-6xl mb-4">🎙️</div>
                  <p>لا توجد تعليقات صوتية بعد</p>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  )
}