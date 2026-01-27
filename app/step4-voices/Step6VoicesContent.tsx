'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function Step4Voices() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<'single' | 'multi'>('single')
  const [totalVoices, setTotalVoices] = useState(1)
  const [currentVoiceIndex, setCurrentVoiceIndex] = useState(0)
  const [generatedAudios, setGeneratedAudios] = useState<string[]>([''])
  
  const [voicePrompts, setVoicePrompts] = useState<string[]>([''])
  const [selectedVoices, setSelectedVoices] = useState<string[]>(['Kore'])

  const [bulkGenerating, setBulkGenerating] = useState(false)
  const [bulkProgress, setBulkProgress] = useState(0)
  const [hasSavedVideos, setHasSavedVideos] = useState(false)

  const voiceOptions = [
    { name: 'Zephyr', style: 'Bright' },
    { name: 'Puck', style: 'Upbeat' },
    { name: 'Charon', style: 'Informative' },
    { name: 'Kore', style: 'Firm' },
    { name: 'Fenrir', style: 'Excitable' },
    { name: 'Leda', style: 'Youthful' },
    { name: 'Orus', style: 'Firm' },
    { name: 'Aoede', style: 'Breezy' },
    { name: 'Callirrhoe', style: 'Easy-going' },
    { name: 'Autonoe', style: 'Bright' },
    { name: 'Enceladus', style: 'Breathy' },
    { name: 'Iapetus', style: 'Clear' },
    { name: 'Umbriel', style: 'Easy-going' },
    { name: 'Algieba', style: 'Smooth' },
    { name: 'Despina', style: 'Smooth' },
    { name: 'Erinome', style: 'Clear' },
    { name: 'Algenib', style: 'Gravelly' },
    { name: 'Rasalgethi', style: 'Informative' },
    { name: 'Laomedeia', style: 'Upbeat' },
    { name: 'Achernar', style: 'Soft' },
    { name: 'Alnilam', style: 'Firm' },
    { name: 'Schedar', style: 'Even' },
    { name: 'Gacrux', style: 'Mature' },
    { name: 'Pulcherrima', style: 'Forward' },
    { name: 'Achird', style: 'Friendly' },
    { name: 'Zubenelgenubi', style: 'Casual' },
    { name: 'Vindematrix', style: 'Gentle' },
    { name: 'Sadachbia', style: 'Lively' },
    { name: 'Sadaltager', style: 'Knowledgeable' },
    { name: 'Sulafat', style: 'Warm' }
  ]

  // ✅ Check if step3 is completed
  useEffect(() => {
    const step3Data = sessionStorage.getItem('step3-videos-output')
    if (step3Data) {
      try {
        const data = JSON.parse(step3Data)
        if (data.generatedVideos && data.generatedVideos.filter((vid: string) => vid).length > 0) {
          setHasSavedVideos(true)
        }
      } catch (error) {
        console.error('Error parsing step3 data:', error)
      }
    }
  }, [])

  // ✅ Load from step3
  const loadFromStep3 = () => {
    const step3Data = sessionStorage.getItem('step3-videos-output')
    const scenesBackup = sessionStorage.getItem('step3-scenes-backup')
    
    if (step3Data && scenesBackup) {
      try {
        const videosData = JSON.parse(step3Data)
        const scenes = JSON.parse(scenesBackup)
        
        const videos = videosData.generatedVideos || []
        const validVideos = videos.filter((vid: string) => vid)
        
        if (validVideos.length > 0) {
          setMode('multi')
          setTotalVoices(validVideos.length)
          
          const prompts = scenes.map((scene: any) => 
            scene.voiceOver || ''
          )
          
          setVoicePrompts(prompts)
          setSelectedVoices(new Array(validVideos.length).fill('Kore'))
          setGeneratedAudios(new Array(validVideos.length).fill(''))
          setCurrentVoiceIndex(0)
          
          console.log('✅ Loaded from step3:', validVideos.length, 'voices')
        } else {
          alert('لا توجد فيديوهات محفوظة')
        }
      } catch (error) {
        console.error('❌ Error loading from step3:', error)
        alert('فشل تحميل البيانات')
      }
    } else {
      alert('لا توجد بيانات محفوظة من الخطوة السابقة')
    }
  }

  const handleImportFromStep3 = () => {
    loadFromStep3()
  }

  // ✅ Auto-load from step3
  useEffect(() => {
    const fromStep3 = searchParams.get('from') === 'step3'
    
    if (fromStep3) {
      loadFromStep3()
    } else {
      const savedData = sessionStorage.getItem('step4-voices-history')
      if (!savedData) {
        setMode('single')
        setTotalVoices(1)
        setVoicePrompts([''])
        setSelectedVoices(['Kore'])
        setGeneratedAudios([''])
      }
    }
  }, [searchParams])

  // ✅ Save history - بدون الأصوات المولدة
  useEffect(() => {
    if (voicePrompts.some(p => p)) {
      const history = {
        mode,
        totalVoices,
        voicePrompts,
        selectedVoices,
        currentVoiceIndex,
        hasAudio: generatedAudios.map(a => !!a)
      }
      sessionStorage.setItem('step4-voices-history', JSON.stringify(history))
    }
  }, [mode, totalVoices, voicePrompts, selectedVoices, currentVoiceIndex, generatedAudios])

  // ✅ Load history
  useEffect(() => {
    const savedData = sessionStorage.getItem('step4-voices-history')
    if (savedData && !searchParams.get('from')) {
      const history = JSON.parse(savedData)
      setMode(history.mode || 'single')
      setTotalVoices(history.totalVoices || 1)
      setVoicePrompts(history.voicePrompts || [''])
      setSelectedVoices(history.selectedVoices || ['Kore'])
      setGeneratedAudios(new Array(history.totalVoices || 1).fill(''))
      setCurrentVoiceIndex(history.currentVoiceIndex || 0)
    }
  }, [])

  const handlePromptChange = (value: string) => {
    setVoicePrompts(prev => {
      const updated = [...prev]
      updated[currentVoiceIndex] = value
      return updated
    })
  }

  const handleVoiceChange = (value: string) => {
    setSelectedVoices(prev => {
      const updated = [...prev]
      updated[currentVoiceIndex] = value
      return updated
    })
  }

  // ✅ Generate single voice - استقبل URL
  const handleGenerateVoice = async () => {
    if (!voicePrompts[currentVoiceIndex]?.trim()) {
      alert('يرجى إدخال نص التعليق الصوتي')
      return
    }

    setLoading(true)
    
    try {
      const requestBody = {
        'voice prompt': voicePrompts[currentVoiceIndex],
        'voice name': selectedVoices[currentVoiceIndex]
      }

      console.log('📤 Generating voice:', requestBody)

      const response = await fetch('https://n8n.srv1294246.hstgr.cloud/webhook/gen-scenes-voices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) throw new Error('Failed to generate voice')

      const data = await response.json()
      console.log('📥 Voice response:', data)

      if (data.error) {
        throw new Error(data.error)
      }

      // ✅ استخرج URL
      let audioUrl = ''
      
      if (data.url) {
        audioUrl = data.url
      } else if (data.audioUrl) {
        audioUrl = data.audioUrl
      } else if (typeof data === 'string') {
        audioUrl = data
      }

      if (!audioUrl) {
        throw new Error('No audio URL found')
      }

      console.log('✅ Audio URL:', audioUrl)

      // ✅ احفظ URL مباشرة
      setGeneratedAudios(prev => {
        const updated = [...prev]
        updated[currentVoiceIndex] = audioUrl
        return updated
      })

      setLoading(false)

    } catch (error: any) {
      console.error('❌ Error generating voice:', error)
      setLoading(false)
      
      const errorMessage = error.message || 'فشل توليد التعليق الصوتي'
      alert(`❌ فشل توليد التعليق الصوتي\n\n${errorMessage}`)
    }
  }

  // ✅ Bulk generate all voices
  const handleGenerateAllVoices = async () => {
    if (voicePrompts.some(p => !p?.trim())) {
      alert('يرجى التأكد من أن جميع الأصوات لها نصوص')
      return
    }

    setBulkGenerating(true)
    setBulkProgress(0)
    
    try {
      let completed = 0
      
      const promises = voicePrompts.map(async (prompt, index) => {
        if (generatedAudios[index]) {
          console.log(`⏭️ Skipping voice ${index + 1} (already generated)`)
          completed++
          setBulkProgress(completed)
          return { index, audioUrl: generatedAudios[index], skipped: true }
        }
        
        try {
          const requestBody = {
            'voice prompt': prompt,
            'voice name': selectedVoices[index]
          }

          console.log(`📤 Starting voice ${index + 1}/${voicePrompts.length}`)

          const response = await fetch('https://n8n.srv1294246.hstgr.cloud/webhook/gen-scenes-voices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
          })

          console.log(`📥 Response ${index + 1} status:`, response.status)

          if (!response.ok) {
            console.error(`❌ Voice ${index + 1} request failed`)
            completed++
            setBulkProgress(completed)
            return { index, audioUrl: null, error: 'Request failed' }
          }

          const data = await response.json()
          console.log(`📦 Response ${index + 1} data:`, data)

          if (data.error) {
            console.error(`❌ Voice ${index + 1} error:`, data.error)
            completed++
            setBulkProgress(completed)
            return { index, audioUrl: null, error: data.error }
          }

          // ✅ استخرج URL
          let audioUrl = ''
          
          if (data.url) {
            audioUrl = data.url
          } else if (data.audioUrl) {
            audioUrl = data.audioUrl
          } else if (typeof data === 'string') {
            audioUrl = data
          }

          if (!audioUrl) {
            console.error(`❌ Voice ${index + 1} no URL found`)
            completed++
            setBulkProgress(completed)
            return { index, audioUrl: null, error: 'No URL found' }
          }

          console.log(`✅ Voice ${index + 1} generated: ${audioUrl}`)
          completed++
          setBulkProgress(completed)

          // ✅ Update immediately
          setGeneratedAudios(prev => {
            const updated = [...prev]
            updated[index] = audioUrl
            return updated
          })

          return { index, audioUrl }

        } catch (error: any) {
          console.error(`❌ Error generating voice ${index + 1}:`, error)
          completed++
          setBulkProgress(completed)
          return { index, audioUrl: null, error: error.message }
        }
      })

      console.log('⏳ Waiting for all requests...')
      const results = await Promise.all(promises)
      console.log('✅ All requests completed!')

      // ✅ Final update
      setGeneratedAudios(prev => {
        const updated = [...prev]
        results.forEach(result => {
          if (result.audioUrl && !result.skipped) {
            updated[result.index] = result.audioUrl
          }
        })
        return updated
      })

      const errors = results.filter(r => r.error)
      if (errors.length > 0) {
        const errorMsg = errors.map(e => `الصوت ${e.index + 1}: ${e.error}`).join('\n')
        alert(`⚠️ بعض الأصوات فشلت:\n\n${errorMsg}`)
      }

      const successCount = results.filter(r => r.audioUrl).length
      const failCount = results.length - successCount
      
      if (failCount > 0) {
        alert(`تم توليد ${successCount} صوت بنجاح. فشل ${failCount} صوت.`)
      }

      setBulkGenerating(false)

    } catch (error) {
      console.error('❌ Bulk generation error:', error)
      setBulkGenerating(false)
      alert('حدث خطأ أثناء توليد الأصوات')
    }
  }

  const handleRegenerateVoice = () => {
    handleGenerateVoice()
  }

  const handlePreviousVoice = () => {
    if (currentVoiceIndex > 0) {
      setCurrentVoiceIndex(currentVoiceIndex - 1)
    }
  }

  const handleNextVoice = () => {
    if (currentVoiceIndex < totalVoices - 1) {
      setCurrentVoiceIndex(currentVoiceIndex + 1)
    }
  }

  const handleFinish = () => {
    const outputData = {
      voicePrompts,
      selectedVoices,
      generatedAudios
    }
    
    sessionStorage.setItem('step4-voices-output', JSON.stringify(outputData))

    sessionStorage.setItem('step4-output', JSON.stringify({
      generatedAudios: generatedAudios,
      selectedVoices: selectedVoices
    }))

    router.push('/final-content')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">
            ← العودة للرئيسية
          </Link>
          <div className="bg-orange-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-orange-500/30">
            <span className="text-orange-300 font-semibold">
              {mode === 'single' ? 'Playground - توليد صوت واحد' : 'الخطوة 4: التعليقات الصوتية'}
            </span>
          </div>
        </div>

        {mode === 'single' && hasSavedVideos && (
          <div className="mb-6">
            <button
              onClick={handleImportFromStep3}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg flex items-center justify-center gap-3"
            >
              <span className="text-2xl">📥</span>
              <span>استيراد من الخطوة السابقة</span>
            </button>
          </div>
        )}

        <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-8">
          
          <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-700">
            <div className="text-4xl">🎙️</div>
            <div>
              <h1 className="text-2xl font-bold text-white">توليد التعليقات الصوتية</h1>
              <p className="text-gray-400 text-sm">
                {mode === 'single' 
                  ? 'Playground - جرب توليد الأصوات بحرية' 
                  : 'تحويل النصوص إلى تعليقات صوتية'}
              </p>
            </div>
          </div>

          {mode === 'multi' && (
            <div className="bg-orange-500/10 border-r-4 border-orange-500 rounded p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-orange-300 font-semibold">
                  🎙️ الصوت {currentVoiceIndex + 1} من {totalVoices}
                </p>
                <span className="text-xs text-orange-400 font-medium">
                  {generatedAudios.filter(aud => aud).length} / {totalVoices} تم التوليد
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div 
                  className="bg-orange-500 h-2 rounded-full transition-all"
                  style={{ width: `${((generatedAudios.filter(aud => aud).length) / totalVoices) * 100}%` }}
                />
              </div>
            </div>
          )}

          {mode === 'multi' && generatedAudios.filter(aud => aud).length < totalVoices && (
            <div className="mb-6">
              <button
                onClick={handleGenerateAllVoices}
                disabled={bulkGenerating || loading}
                className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white py-4 rounded-xl font-bold hover:from-orange-700 hover:to-red-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                {bulkGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>جاري التوليد... ({bulkProgress} / {totalVoices})</span>
                  </>
                ) : (
                  <>
                    <span className="text-2xl">⚡</span>
                    <span>توليد جميع الأصوات دفعة واحدة</span>
                  </>
                )}
              </button>
            </div>
          )}

          {mode === 'multi' && (
            <div className="mb-6">
              <div className="flex gap-3">
                <button
                  onClick={handlePreviousVoice}
                  disabled={currentVoiceIndex === 0 || loading || bulkGenerating}
                  className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  ← السابق
                </button>
                <button
                  onClick={handleNextVoice}
                  disabled={currentVoiceIndex === totalVoices - 1 || loading || bulkGenerating}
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
              
              <div className="bg-orange-600 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mx-auto">
                {currentVoiceIndex + 1}
              </div>

              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h4 className="text-lg font-bold text-white mb-4">🎤 اختيار الصوت</h4>
                
                <select
                  value={selectedVoices[currentVoiceIndex]}
                  onChange={(e) => handleVoiceChange(e.target.value)}
                  disabled={loading || bulkGenerating}
                  className="w-full p-3 bg-slate-800 border-2 border-orange-500 text-white rounded-lg focus:border-orange-400 focus:outline-none text-sm cursor-pointer disabled:opacity-50"
                >
                  {voiceOptions.map((voice) => (
                    <option key={voice.name} value={voice.name}>
                      {voice.name} - {voice.style}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h4 className="text-lg font-bold text-white mb-4">📝 نص التعليق الصوتي *</h4>
                <textarea
                  value={voicePrompts[currentVoiceIndex] || ''}
                  onChange={(e) => handlePromptChange(e.target.value)}
                  disabled={loading || bulkGenerating}
                  className="w-full p-3 bg-slate-800 border-2 border-orange-500 text-white rounded-lg focus:border-orange-400 focus:outline-none min-h-[200px] text-sm text-right resize-none disabled:opacity-50"
                  dir="rtl"
                  placeholder="أدخل النص المطلوب تحويله لصوت..."
                />
              </div>

              {!generatedAudios[currentVoiceIndex] ? (
                <button 
                  onClick={handleGenerateVoice}
                  disabled={loading || !voicePrompts[currentVoiceIndex]?.trim() || bulkGenerating}
                  className="w-full py-3 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? '⏳ جاري التوليد...' : '🎙️ توليد التعليق الصوتي'}
                </button>
              ) : (
                <button 
                  onClick={handleRegenerateVoice}
                  disabled={loading || bulkGenerating}
                  className="w-full py-3 bg-yellow-600 text-white rounded-lg font-bold hover:bg-yellow-700 transition-all disabled:opacity-50"
                >
                  🔄 إعادة توليد
                </button>
              )}

            </div>

            {/* Right Panel: Sliding Audios */}
            <div>
              <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden min-h-[500px] relative">
                {loading || bulkGenerating ? (
                  <div className="flex items-center justify-center h-[500px]">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-orange-500 border-t-transparent mx-auto mb-4"></div>
                      <p className="text-white text-lg font-bold mb-2">
                        {bulkGenerating ? `جاري التوليد... (${bulkProgress}/${totalVoices})` : 'جاري توليد التعليق الصوتي...'}
                      </p>
                      <p className="text-orange-300 text-sm mt-2">قد يستغرق هذا بضع ثوانٍ</p>
                    </div>
                  </div>
                ) : (
                  <>
                    {generatedAudios.map((audioUrl, index) => (
                      <div
                        key={index}
                        className={`absolute inset-0 transition-all duration-500 ease-in-out ${
                          index === currentVoiceIndex
                            ? 'opacity-100 translate-x-0 z-10'
                            : index < currentVoiceIndex
                            ? 'opacity-0 -translate-x-full z-0'
                            : 'opacity-0 translate-x-full z-0'
                        }`}
                      >
                        {audioUrl ? (
                          <div className="p-6 flex items-center justify-center h-full">
                            <div className="w-full">
                              <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 p-6 rounded-lg border-2 border-orange-500/50 mb-4">
                                <div className="flex items-center justify-center mb-4">
                                  <div className="text-5xl">🎧</div>
                                </div>
                                {/* ✅ استخدم URL مباشرة */}
                                <audio 
                                  key={`audio-${index}-${audioUrl}`}
                                  controls
                                  className="w-full"
                                >
                                  <source src={audioUrl} type="audio/wav" />
                                </audio>
                              </div>
                              
                              <div className="bg-slate-800 p-4 rounded-lg">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-gray-400">
                                    الصوت: <span className="text-orange-400 font-semibold">{selectedVoices[index]}</span>
                                  </span>
                                  <a 
                                    href={audioUrl}
                                    download={`voice_${index + 1}.wav`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-orange-400 hover:text-orange-300 text-sm underline"
                                  >
                                    📥 تحميل
                                  </a>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center h-[500px]">
                            <div className="text-center text-gray-500">
                              <div className="text-6xl mb-4">🎙️</div>
                              <p className="mb-4 text-gray-400">لم يتم توليد التعليق الصوتي بعد</p>
                              <p className="text-sm text-gray-600">املأ النموذج واضغط "توليد التعليق الصوتي"</p>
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

          {mode === 'multi' && generatedAudios.filter(aud => aud).length === totalVoices && (
            <div className="mt-6">
              <button
                onClick={handleFinish}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-bold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg"
              >
                🎉 إنهاء ومشاهدة المحتوى النهائي
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  )
}