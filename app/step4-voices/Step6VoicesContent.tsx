'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

// ✅ PCM to WAV converter
const pcmToWav = (pcmBase64: string, sampleRate = 24000): string => {
  const pcmData = atob(pcmBase64)
  const pcmBuffer = new Uint8Array(pcmData.length)
  for (let i = 0; i < pcmData.length; i++) {
    pcmBuffer[i] = pcmData.charCodeAt(i)
  }

  const numChannels = 1
  const bitsPerSample = 16
  const byteRate = sampleRate * numChannels * bitsPerSample / 8
  const blockAlign = numChannels * bitsPerSample / 8
  
  const wavHeader = new ArrayBuffer(44)
  const view = new DataView(wavHeader)
  
  view.setUint32(0, 0x52494646, false)
  view.setUint32(4, 36 + pcmBuffer.length, true)
  view.setUint32(8, 0x57415645, false)
  
  view.setUint32(12, 0x666d7420, false)
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, numChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, byteRate, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, bitsPerSample, true)
  
  view.setUint32(36, 0x64617461, false)
  view.setUint32(40, pcmBuffer.length, true)
  
  const wavBuffer = new Uint8Array(44 + pcmBuffer.length)
  wavBuffer.set(new Uint8Array(wavHeader), 0)
  wavBuffer.set(pcmBuffer, 44)
  
  let binary = ''
  for (let i = 0; i < wavBuffer.length; i++) {
    binary += String.fromCharCode(wavBuffer[i])
  }
  return btoa(binary)
}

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
          
          // Get voiceOver from scenes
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
      setMode('single')
      setTotalVoices(1)
      setVoicePrompts([''])
      setSelectedVoices(['Kore'])
      setGeneratedAudios([''])
    }
  }, [searchParams])

  // ✅ Save history
  useEffect(() => {
    if (voicePrompts.some(p => p) || generatedAudios.some(aud => aud)) {
      const history = {
        mode,
        totalVoices,
        voicePrompts,
        selectedVoices,
        generatedAudios,
        currentVoiceIndex
      }
      sessionStorage.setItem('step4-voices-history', JSON.stringify(history))
    }
  }, [mode, totalVoices, voicePrompts, selectedVoices, generatedAudios, currentVoiceIndex])

  // ✅ Load history
  useEffect(() => {
    const savedData = sessionStorage.getItem('step4-voices-history')
    if (savedData && !searchParams.get('from')) {
      const history = JSON.parse(savedData)
      setMode(history.mode || 'single')
      setTotalVoices(history.totalVoices || 1)
      setVoicePrompts(history.voicePrompts || [''])
      setSelectedVoices(history.selectedVoices || ['Kore'])
      setGeneratedAudios(history.generatedAudios || [''])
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

  // ✅ Generate single voice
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

      const response = await fetch('https://karimhamdallah2.app.n8n.cloud/webhook/gen-scenes-voices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) throw new Error('Failed to generate voice')

      const data = await response.json()
      console.log('📥 Voice response:', data)

      // ✅ Check for error
      if (data.error) {
        throw new Error(data.error)
      }

      let audioBase64 = ''
      
      if (data.binary?.data?.data) {
        audioBase64 = data.binary.data.data
      } else if (data.audioData) {
        audioBase64 = data.audioData
      } else if (data.data?.audioData) {
        audioBase64 = data.data.audioData
      } else if (data.data && typeof data.data === 'string') {
        audioBase64 = data.data
      }

      if (!audioBase64) {
        throw new Error(data.message || 'No audio data found')
      }

      const wavBase64 = pcmToWav(audioBase64, 24000)

      setGeneratedAudios(prev => {
        const updated = [...prev]
        updated[currentVoiceIndex] = wavBase64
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
      const promises = voicePrompts.map(async (prompt, index) => {
        // ✅ Skip if audio already exists
        if (generatedAudios[index]) {
          console.log(`⏭️ Skipping voice ${index + 1} (already generated)`)
          setBulkProgress(prev => prev + 1)
          return { index, audioData: generatedAudios[index], skipped: true }
        }
        
        try {
          const requestBody = {
            'voice prompt': prompt,
            'voice name': selectedVoices[index]
          }

          console.log(`📤 Generating voice ${index + 1}/${voicePrompts.length}`)

          const response = await fetch('https://karimhamdallah2.app.n8n.cloud/webhook/gen-scenes-voices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
          })

          if (!response.ok) {
            console.error(`❌ Voice ${index + 1} request failed`)
            setBulkProgress(prev => prev + 1)
            return { index, audioData: null, error: 'Request failed' }
          }

          const data = await response.json()

          if (data.error) {
            console.error(`❌ Voice ${index + 1} error:`, data.error)
            setBulkProgress(prev => prev + 1)
            return { index, audioData: null, error: data.error }
          }

          let audioBase64 = ''
          
          if (data.binary?.data?.data) {
            audioBase64 = data.binary.data.data
          } else if (data.audioData) {
            audioBase64 = data.audioData
          } else if (data.data?.audioData) {
            audioBase64 = data.data.audioData
          } else if (data.data && typeof data.data === 'string') {
            audioBase64 = data.data
          }

          if (!audioBase64) {
            console.error(`❌ Voice ${index + 1} no data found`)
            setBulkProgress(prev => prev + 1)
            return { index, audioData: null, error: 'No audio data' }
          }

          const wavBase64 = pcmToWav(audioBase64, 24000)

          console.log(`✅ Voice ${index + 1} generated`)
          setBulkProgress(prev => prev + 1)

          return { index, audioData: wavBase64 }

        } catch (error: any) {
          console.error(`❌ Error ${index + 1}:`, error)
          setBulkProgress(prev => prev + 1)
          return { index, audioData: null, error: error.message }
        }
      })

      console.log('⏳ Waiting...')
      const results = await Promise.all(promises)
      console.log('✅ All done!')

      // ✅ Only update audios that were actually generated (not skipped)
      setGeneratedAudios(prev => {
        const updated = [...prev]
        results.forEach(result => {
          if (result.audioData && !result.skipped) {
            updated[result.index] = result.audioData
          }
        })
        return updated
      })

      // ✅ Show errors if any
      const errors = results.filter(r => r.error)
      if (errors.length > 0) {
        const errorMsg = errors.map(e => `الصوت ${e.index + 1}: ${e.error}`).join('\n')
        alert(`⚠️ بعض الأصوات فشلت:\n\n${errorMsg}`)
      }

      setBulkProgress(voicePrompts.length)
      setBulkGenerating(false)

    } catch (error) {
      console.error('❌ Bulk error:', error)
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
    router.push('/final-content?from=step4')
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

              {/* Voice Selection */}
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

              {/* Voice Prompt */}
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

              {/* Generate Button */}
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

            {/* ✅ Right Panel: Sliding Audios */}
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
                    {/* ✅ Render ALL audios but show only current */}
                    {generatedAudios.map((audioData, index) => (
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
                        {audioData ? (
                          <div className="p-6 flex items-center justify-center h-full">
                            <div className="w-full">
                              <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 p-6 rounded-lg border-2 border-orange-500/50 mb-4">
                                <div className="flex items-center justify-center mb-4">
                                  <div className="text-5xl">🎧</div>
                                </div>
                                <audio 
                                  key={`audio-${index}-${audioData.substring(0, 20)}`}
                                  controls
                                  className="w-full"
                                >
                                  <source 
                                    src={`data:audio/wav;base64,${audioData}`} 
                                    type="audio/wav"
                                  />
                                </audio>
                              </div>
                              
                              <div className="bg-slate-800 p-4 rounded-lg">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-gray-400">
                                    الصوت: <span className="text-orange-400 font-semibold">{selectedVoices[index]}</span>
                                  </span>
                                  <a 
                                    href={`data:audio/wav;base64,${audioData}`}
                                    download={`voice_${index + 1}.wav`}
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