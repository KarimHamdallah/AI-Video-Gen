'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

// ✅ Function to convert PCM to WAV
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

export default function Step6VoicesContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState<boolean[]>([false, false, false, false, false])
  const [currentVoiceIndex, setCurrentVoiceIndex] = useState(0)
  const [hasImportedData, setHasImportedData] = useState(false)

  const [voicePrompts, setVoicePrompts] = useState<string[]>(['', '', '', '', ''])
  const [selectedVoices, setSelectedVoices] = useState<string[]>(['Kore', 'Kore', 'Kore', 'Kore', 'Kore'])
  const [generatedAudios, setGeneratedAudios] = useState<string[]>(['', '', '', '', ''])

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

  // ✅ استرجاع الـ History عند التحميل
  useEffect(() => {
    const savedData = sessionStorage.getItem('step6-history')
    if (savedData) {
      const history = JSON.parse(savedData)
      setVoicePrompts(history.voicePrompts || voicePrompts)
      setSelectedVoices(history.selectedVoices || selectedVoices)
      setGeneratedAudios(history.generatedAudios || generatedAudios)
      setCurrentVoiceIndex(history.currentVoiceIndex || 0)
    }
  }, [])

  // ✅ حفظ الـ History عند أي تغيير
  useEffect(() => {
    if (voicePrompts.some(p => p) || generatedAudios.some(a => a)) {
      const history = {
        voicePrompts,
        selectedVoices,
        generatedAudios,
        currentVoiceIndex
      }
      sessionStorage.setItem('step6-history', JSON.stringify(history))
    }
  }, [voicePrompts, selectedVoices, generatedAudios, currentVoiceIndex])

  useEffect(() => {
    const fromStep5 = searchParams.get('from') === 'step5'
    const fromStep2 = searchParams.get('from') === 'step2'
    
    if (fromStep5) {
      handleImportFromStep5()
    } else if (fromStep2) {
      handleImportFromStep2()
    }
  }, [searchParams])

  const handleImportFromStep5 = () => {
    const step5Data = sessionStorage.getItem('step5-output')
    if (step5Data) {
      const data = JSON.parse(step5Data)
      setVoicePrompts(data.videoPrompts)
      setHasImportedData(true)
    } else {
      handleImportFromStep2()
    }
  }

  const handleImportFromStep2 = () => {
    const step2Data = sessionStorage.getItem('step2-output')
    if (step2Data) {
      const data = JSON.parse(step2Data)
      
      const prompts = data.scenes.map((scene: any) => 
        `${scene.title}\n\n${scene.description}`
      )
      
      setVoicePrompts(prompts)
      setHasImportedData(true)
    }
  }

  const handlePromptChange = (index: number, value: string) => {
    const newPrompts = [...voicePrompts]
    newPrompts[index] = value
    setVoicePrompts(newPrompts)
  }

  const handleVoiceChange = (index: number, voice: string) => {
    const newVoices = [...selectedVoices]
    newVoices[index] = voice
    setSelectedVoices(newVoices)
  }

  const generateVoice = async (voiceIndex: number) => {
    if (!voicePrompts[voiceIndex] || !voicePrompts[voiceIndex].trim()) {
      alert('يرجى إدخال نص التعليق الصوتي')
      return
    }

    const newLoading = [...loading]
    newLoading[voiceIndex] = true
    setLoading(newLoading)

    try {
      const requestBody = {
        'voice prompt': voicePrompts[voiceIndex],
        'voice name': selectedVoices[voiceIndex]
      }

      console.log('📤 Generating voice:', requestBody)

      const response = await fetch('https://karimhamdallah2.app.n8n.cloud/webhook/gen-scenes-voices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        throw new Error('Failed to generate voice')
      }

      const data = await response.json()
      console.log('📥 Voice generation response:', data)

      let audioBase64 = ''
      
      if (data.binary && data.binary.data && data.binary.data.data) {
        audioBase64 = data.binary.data.data
      } else if (data.audioData) {
        audioBase64 = data.audioData
      } else if (data.data && data.data.audioData) {
        audioBase64 = data.data.audioData
      } else if (data.data && typeof data.data === 'string') {
        audioBase64 = data.data
      } else {
        console.error('Response structure:', JSON.stringify(data, null, 2))
        throw new Error('Invalid response format - no audioData found')
      }

      if (!audioBase64) {
        throw new Error('Audio data is empty')
      }

      const wavBase64 = pcmToWav(audioBase64, 24000)

      const newAudios = [...generatedAudios]
      newAudios[voiceIndex] = wavBase64
      setGeneratedAudios(newAudios)

      newLoading[voiceIndex] = false
      setLoading(newLoading)

    } catch (error) {
      console.error('❌ Error generating voice:', error)
      const newLoading = [...loading]
      newLoading[voiceIndex] = false
      setLoading(newLoading)
      
      alert('فشل توليد التعليق الصوتي.')
    }
  }

  const handleGenerateVoice = () => {
    generateVoice(currentVoiceIndex)
  }

  const handleRegenerateVoice = () => {
    generateVoice(currentVoiceIndex)
  }

  const handlePreviousVoice = () => {
    if (currentVoiceIndex > 0) {
      setCurrentVoiceIndex(currentVoiceIndex - 1)
    }
  }

  const handleNextVoice = () => {
    if (currentVoiceIndex < 4) {
      setCurrentVoiceIndex(currentVoiceIndex + 1)
    }
  }

  const handleFinish = () => {
    const step6Output = {
      voicePrompts: voicePrompts,
      selectedVoices: selectedVoices,
      generatedAudios: generatedAudios
    }
    sessionStorage.setItem('step6-output', JSON.stringify(step6Output))
    router.push('/final-content')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">
            ← العودة للرئيسية
          </Link>
          <div className="bg-orange-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-orange-500/30">
            <span className="text-orange-300 font-semibold">الخطوة 6: التعليق الصوتي</span>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-8">
          
          <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-700">
            <div className="text-4xl">🎙️</div>
            <div>
              <h1 className="text-2xl font-bold text-white">توليد التعليق الصوتي</h1>
              <p className="text-gray-400 text-sm">إنشاء تعليقات صوتية احترافية بالذكاء الاصطناعي</p>
            </div>
          </div>

          {/* Success Message */}
          {hasImportedData && (
            <div className="mb-6 bg-green-500/10 border-r-4 border-green-500 p-3 rounded">
              <p className="text-sm text-green-400 font-semibold">
                ✅ تم استيراد 5 نصوص تلقائياً
              </p>
            </div>
          )}

          {/* Progress Bar */}
          <div className="bg-orange-500/10 border-r-4 border-orange-500 rounded p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-orange-300 font-semibold">
                🎙️ التعليق الصوتي {currentVoiceIndex + 1} من 5
              </p>
              <span className="text-xs text-orange-400 font-medium">
                {generatedAudios.filter(aud => aud).length} / 5 تم التوليد
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-orange-500 h-2 rounded-full transition-all"
                style={{ width: `${((generatedAudios.filter(aud => aud).length) / 5) * 100}%` }}
              />
            </div>
          </div>

          {/* Current Voice */}
          <div className="grid lg:grid-cols-2 gap-6">
            
            {/* Left: Input Controls */}
            <div className="space-y-6">
              
              {/* Voice Number Badge */}
              <div className="bg-orange-600 text-white w-16 h-16 rounded-full flex items-center justify-center font-bold text-2xl mx-auto">
                {currentVoiceIndex + 1}
              </div>

              {/* Voice Selection */}
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h3 className="text-lg font-bold text-white mb-4">1️⃣ اختيار الصوت</h3>
                
                <select
                  value={selectedVoices[currentVoiceIndex]}
                  onChange={(e) => handleVoiceChange(currentVoiceIndex, e.target.value)}
                  className="w-full p-3 bg-slate-800 border-2 border-orange-500 text-white rounded-lg focus:border-orange-400 focus:outline-none text-sm cursor-pointer"
                >
                  {voiceOptions.map((voice) => (
                    <option key={voice.name} value={voice.name}>
                      {voice.name} - {voice.style}
                    </option>
                  ))}
                </select>
                
                <p className="text-xs text-gray-400 mt-2">
                  💡 اختر الصوت المناسب لمحتواك
                </p>
              </div>

              {/* Voice Prompt */}
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
                <h3 className="text-lg font-bold text-white mb-4">2️⃣ نص التعليق الصوتي</h3>
                
                <textarea
                  value={voicePrompts[currentVoiceIndex]}
                  onChange={(e) => handlePromptChange(currentVoiceIndex, e.target.value)}
                  className="w-full p-3 bg-slate-800 border-2 border-orange-500 text-white rounded-lg focus:border-orange-400 focus:outline-none min-h-[200px] text-sm text-right resize-none"
                  dir="rtl"
                  placeholder="أدخل النص المطلوب تحويله لصوت..."
                />
              </div>

              {/* Generate Button */}
              {!generatedAudios[currentVoiceIndex] ? (
                <button 
                  onClick={handleGenerateVoice}
                  disabled={loading[currentVoiceIndex] || !voicePrompts[currentVoiceIndex].trim()}
                  className="w-full py-4 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl font-bold hover:from-orange-700 hover:to-red-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading[currentVoiceIndex] ? '⏳ جاري التوليد...' : '🎙️ توليد التعليق الصوتي'}
                </button>
              ) : (
                <button 
                  onClick={handleRegenerateVoice}
                  disabled={loading[currentVoiceIndex]}
                  className="w-full py-4 bg-yellow-600 text-white rounded-xl font-bold hover:bg-yellow-700 transition-all shadow-lg disabled:opacity-50"
                >
                  🔄 إعادة توليد التعليق
                </button>
              )}
            </div>

            {/* Right: Audio Display */}
            <div>
              <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden min-h-[500px] flex items-center justify-center p-6">
                {loading[currentVoiceIndex] ? (
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-orange-500 border-t-transparent mx-auto mb-4"></div>
                    <p className="text-gray-300 font-semibold">جاري توليد التعليق الصوتي...</p>
                    <p className="text-gray-500 text-sm mt-2">قد يستغرق هذا بضع ثوانٍ</p>
                  </div>
                ) : generatedAudios[currentVoiceIndex] ? (
                  <div className="w-full">
                    <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 p-6 rounded-lg border-2 border-orange-500/50 mb-4">
                      <div className="flex items-center justify-center mb-4">
                        <div className="text-5xl">🎧</div>
                      </div>
                      {/* ✅ إضافة key prop للـ audio element */}
                      <audio 
                        key={`audio-${currentVoiceIndex}-${generatedAudios[currentVoiceIndex].substring(0, 20)}`}
                        controls
                        className="w-full"
                      >
                        <source 
                          src={`data:audio/wav;base64,${generatedAudios[currentVoiceIndex]}`} 
                          type="audio/wav"
                        />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                    
                    <div className="bg-slate-800 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">
                          الصوت: <span className="text-orange-400 font-semibold">{selectedVoices[currentVoiceIndex]}</span>
                        </span>
                        <a 
                          href={`data:audio/wav;base64,${generatedAudios[currentVoiceIndex]}`}
                          download={`voice_${currentVoiceIndex + 1}.wav`}
                          className="text-orange-400 hover:text-orange-300 text-sm underline"
                        >
                          📥 تحميل
                        </a>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500">
                    <div className="text-6xl mb-4">🎙️</div>
                    <p className="text-lg mb-2">التعليق الصوتي سيظهر هنا</p>
                    <p className="text-sm text-gray-600">املأ النموذج واضغط "توليد التعليق الصوتي"</p>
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
                onClick={handlePreviousVoice}
                disabled={currentVoiceIndex === 0 || loading[currentVoiceIndex]}
                className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← السابق
              </button>
              <button
                onClick={handleNextVoice}
                disabled={currentVoiceIndex === 4 || loading[currentVoiceIndex]}
                className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold hover:bg-slate-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                التالي →
              </button>
            </div>

            {/* Finish Button */}
            {generatedAudios.filter(aud => aud).length === 5 && (
              <button
                onClick={handleFinish}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-bold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg"
              >
                🎉 إنهاء ومشاهدة المحتوى النهائي
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  )
}