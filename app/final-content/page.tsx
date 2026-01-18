'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function FinalContentPage() {
  const [step1Data, setStep1Data] = useState<any>(null)
  const [step2Data, setStep2Data] = useState<any>(null)
  const [step3Data, setStep3Data] = useState<any>(null)
  const [step4Data, setStep4Data] = useState<any>(null)
  const [step5Data, setStep5Data] = useState<any>(null)
  const [step6Data, setStep6Data] = useState<any>(null)

  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    loadAllData()
  }, [])

  const loadAllData = () => {
    // Load all steps data
    const s1 = sessionStorage.getItem('step1-output')
    const s2 = sessionStorage.getItem('step2-output')
    const s3 = sessionStorage.getItem('step3-output')
    const s4 = sessionStorage.getItem('step4-output')
    const s5 = sessionStorage.getItem('step5-output')
    const s6 = sessionStorage.getItem('step6-output')

    if (s1) setStep1Data(JSON.parse(s1))
    if (s2) setStep2Data(JSON.parse(s2))
    if (s3) setStep3Data(JSON.parse(s3))
    if (s4) setStep4Data(JSON.parse(s4))
    if (s5) setStep5Data(JSON.parse(s5))
    if (s6) setStep6Data(JSON.parse(s6))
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

  const downloadScenario = () => {
    if (step1Data?.selectedScript) {
      const content = `العنوان: ${step1Data.selectedScript.title}\n\nالأسلوب: ${step1Data.selectedScript.style}\n\nالمحتوى:\n${step1Data.selectedScript.content}`
      downloadTextFile(content, 'scenario.txt')
    }
  }

  const downloadScenes = () => {
    if (step2Data?.scenes) {
      let content = '📋 المشاهد\n\n'
      step2Data.scenes.forEach((scene: any, index: number) => {
        content += `المشهد ${index + 1}: ${scene.title}\n${scene.description}\n\n`
      })
      downloadTextFile(content, 'scenes.txt')
    }
  }

  const downloadAllAsJSON = () => {
    const allData = {
      step1: step1Data,
      step2: step2Data,
      step3: step3Data,
      step4: step4Data,
      step5: step5Data,
      step6: step6Data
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
    const steps = [step1Data, step2Data, step3Data, step4Data, step5Data, step6Data]
    const completed = steps.filter(s => s !== null).length
    return { completed, total: 6, percentage: (completed / 6) * 100 }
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
              <div className="text-5xl font-bold text-white">{stats.completed}/6</div>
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
              📝 النصوص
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
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* Step 1 */}
                <div className={`border-2 rounded-xl p-6 ${step1Data ? 'border-green-500 bg-green-500/10' : 'border-slate-600 bg-slate-900'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">الخطوة 1</h3>
                    {step1Data ? (
                      <span className="text-green-400 text-2xl">✓</span>
                    ) : (
                      <span className="text-gray-500 text-2xl">○</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mb-4">السيناريوهات</p>
                  {step1Data ? (
                    <Link href="/step1-scenarios">
                      <button className="w-full bg-purple-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-purple-700">
                        عرض وتعديل
                      </button>
                    </Link>
                  ) : (
                    <Link href="/step1-scenarios">
                      <button className="w-full bg-slate-700 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-600">
                        ابدأ الآن
                      </button>
                    </Link>
                  )}
                </div>

                {/* Step 2 */}
                <div className={`border-2 rounded-xl p-6 ${step2Data ? 'border-green-500 bg-green-500/10' : 'border-slate-600 bg-slate-900'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">الخطوة 2</h3>
                    {step2Data ? (
                      <span className="text-green-400 text-2xl">✓</span>
                    ) : (
                      <span className="text-gray-500 text-2xl">○</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mb-4">المشاهد</p>
                  {step2Data ? (
                    <Link href="/step2-scenes">
                      <button className="w-full bg-pink-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-pink-700">
                        عرض وتعديل
                      </button>
                    </Link>
                  ) : (
                    <Link href="/step2-scenes">
                      <button className="w-full bg-slate-700 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-600">
                        ابدأ الآن
                      </button>
                    </Link>
                  )}
                </div>

                {/* Step 3 */}
                <div className={`border-2 rounded-xl p-6 ${step3Data ? 'border-green-500 bg-green-500/10' : 'border-slate-600 bg-slate-900'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">الخطوة 3</h3>
                    {step3Data ? (
                      <span className="text-green-400 text-2xl">✓</span>
                    ) : (
                      <span className="text-gray-500 text-2xl">○</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mb-4">توليد الصور</p>
                  {step3Data ? (
                    <Link href="/step3-images">
                      <button className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-blue-700">
                        عرض وتعديل
                      </button>
                    </Link>
                  ) : (
                    <Link href="/step3-images">
                      <button className="w-full bg-slate-700 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-600">
                        ابدأ الآن
                      </button>
                    </Link>
                  )}
                </div>

                {/* Step 4 */}
                <div className={`border-2 rounded-xl p-6 ${step4Data ? 'border-green-500 bg-green-500/10' : 'border-slate-600 bg-slate-900'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">الخطوة 4</h3>
                    {step4Data ? (
                      <span className="text-green-400 text-2xl">✓</span>
                    ) : (
                      <span className="text-gray-500 text-2xl">○</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mb-4">تعديل الصور</p>
                  {step4Data ? (
                    <Link href="/step4-image-editing">
                      <button className="w-full bg-cyan-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-cyan-700">
                        عرض وتعديل
                      </button>
                    </Link>
                  ) : (
                    <Link href="/step4-image-editing">
                      <button className="w-full bg-slate-700 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-600">
                        ابدأ الآن
                      </button>
                    </Link>
                  )}
                </div>

                {/* Step 5 */}
                <div className={`border-2 rounded-xl p-6 ${step5Data ? 'border-green-500 bg-green-500/10' : 'border-slate-600 bg-slate-900'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">الخطوة 5</h3>
                    {step5Data ? (
                      <span className="text-green-400 text-2xl">✓</span>
                    ) : (
                      <span className="text-gray-500 text-2xl">○</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mb-4">توليد الفيديوهات</p>
                  {step5Data ? (
                    <Link href="/step5-videos">
                      <button className="w-full bg-green-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-green-700">
                        عرض وتعديل
                      </button>
                    </Link>
                  ) : (
                    <Link href="/step5-videos">
                      <button className="w-full bg-slate-700 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-600">
                        ابدأ الآن
                      </button>
                    </Link>
                  )}
                </div>

                {/* Step 6 */}
                <div className={`border-2 rounded-xl p-6 ${step6Data ? 'border-green-500 bg-green-500/10' : 'border-slate-600 bg-slate-900'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">الخطوة 6</h3>
                    {step6Data ? (
                      <span className="text-green-400 text-2xl">✓</span>
                    ) : (
                      <span className="text-gray-500 text-2xl">○</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mb-4">التعليق الصوتي</p>
                  {step6Data ? (
                    <Link href="/step6-voices">
                      <button className="w-full bg-orange-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-orange-700">
                        عرض وتعديل
                      </button>
                    </Link>
                  ) : (
                    <Link href="/step6-voices">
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
              <h2 className="text-2xl font-bold text-white mb-6">📝 النصوص</h2>
              
              {/* Scenario */}
              {step1Data?.selectedScript && (
                <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">السيناريو المختار</h3>
                    <button
                      onClick={downloadScenario}
                      className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-purple-700"
                    >
                      📥 تحميل
                    </button>
                  </div>
                  <div className="bg-slate-800 p-4 rounded-lg border border-slate-600">
                    <h4 className="text-lg font-bold text-purple-400 mb-2">{step1Data.selectedScript.title}</h4>
                    <p className="text-sm text-gray-500 mb-3">الأسلوب: {step1Data.selectedScript.style}</p>
                    <p className="text-gray-300 text-sm whitespace-pre-wrap text-right" dir="rtl">
                      {step1Data.selectedScript.content}
                    </p>
                  </div>
                </div>
              )}

              {/* Scenes */}
              {step2Data?.scenes && (
                <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">المشاهد ({step2Data.scenes.length})</h3>
                    <button
                      onClick={downloadScenes}
                      className="bg-pink-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-pink-700"
                    >
                      📥 تحميل
                    </button>
                  </div>
                  <div className="space-y-4">
                    {step2Data.scenes.map((scene: any, index: number) => (
                      <div key={index} className="bg-slate-800 p-4 rounded-lg border border-slate-600">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="bg-pink-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                            {scene.sceneNumber}
                          </div>
                          <h4 className="text-lg font-bold text-white">{scene.title}</h4>
                        </div>
                        <p className="text-gray-300 text-sm text-right" dir="rtl">
                          {scene.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!step1Data && !step2Data && (
                <div className="text-center py-12 text-gray-500">
                  <div className="text-6xl mb-4">📝</div>
                  <p>لا توجد نصوص بعد</p>
                </div>
              )}
            </div>
          )}

          {/* Images Tab */}
          {activeTab === 'images' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white mb-6">🖼️ الصور</h2>
              
              {step3Data?.generatedImages || step4Data?.editedImages ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(step4Data?.editedImages || step3Data?.generatedImages)?.map((img: string, index: number) => {
                    const finalImg = step4Data?.editedImages?.[index] || step3Data?.generatedImages?.[index]
                    const isEdited = step4Data?.editedImages?.[index] && step4Data.editedImages[index] !== ''
                    
                    return finalImg ? (
                      <div key={index} className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
                        <div className="relative">
                          <img src={finalImg} alt={`Scene ${index + 1}`} className="w-full h-48 object-cover" />
                          {isEdited && (
                            <div className="absolute top-2 right-2 bg-cyan-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                              ✨ معدّلة
                            </div>
                          )}
                        </div>
                        <div className="p-4">
                          <h4 className="text-white font-bold mb-2">المشهد {index + 1}</h4>
                          <a 
                            href={finalImg} 
                            download={`scene_${index + 1}.png`}
                            className="block w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-blue-700 text-center"
                          >
                            📥 تحميل
                          </a>
                        </div>
                      </div>
                    ) : null
                  })}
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
              
              {step5Data?.generatedVideos && step5Data.generatedVideos.some((v: string) => v) ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {step5Data.generatedVideos.map((video: string, index: number) => (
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
                            className="block w-full bg-green-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-green-700 text-center"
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
              
              {step6Data?.generatedAudios && step6Data.generatedAudios.some((a: string) => a) ? (
                <div className="space-y-4">
                  {step6Data.generatedAudios.map((audio: string, index: number) => (
                    audio ? (
                      <div key={index} className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="bg-orange-600 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <h4 className="text-white font-bold">التعليق الصوتي {index + 1}</h4>
                            <p className="text-gray-400 text-sm">الصوت: {step6Data.selectedVoices?.[index] || 'Kore'}</p>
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
                          className="block w-full bg-orange-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-orange-700 text-center"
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