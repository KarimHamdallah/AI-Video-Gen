'use client'

import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            🎬 AI Video Generator Platform
          </h1>
          <p className="text-xl text-gray-300">
            أدوات احترافية لتوليد محتوى الفيديو بالذكاء الاصطناعي
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Step 1: Scenarios */}
          <Link href="/step1-scenarios">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-2 cursor-pointer hover:border-purple-500">
              <div className="text-5xl mb-4">📋</div>
              <h3 className="text-xl font-bold text-white mb-2">
                الخطوة 1
              </h3>
              <h4 className="text-lg font-semibold text-purple-400 mb-2">
                السيناريوهات
              </h4>
              <p className="text-gray-400 text-sm mb-4">
                توليد 3 سيناريوهات إبداعية مختلفة
              </p>
              <span className="text-purple-400 font-semibold text-sm">
                ابدأ من هنا →
              </span>
            </div>
          </Link>

          {/* Step 2: Scenes */}
          <Link href="/step2-scenes">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-2 cursor-pointer hover:border-pink-500">
              <div className="text-5xl mb-4">🎬</div>
              <h3 className="text-xl font-bold text-white mb-2">
                الخطوة 2
              </h3>
              <h4 className="text-lg font-semibold text-pink-400 mb-2">
                المشاهد
              </h4>
              <p className="text-gray-400 text-sm mb-4">
                تحويل السيناريو إلى 5 مشاهد تفصيلية
              </p>
              <span className="text-pink-400 font-semibold text-sm">
                خدمة مستقلة →
              </span>
            </div>
          </Link>

          {/* Step 3: Images */}
          <Link href="/step3-images">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-2 cursor-pointer hover:border-blue-500">
              <div className="text-5xl mb-4">🖼️</div>
              <h3 className="text-xl font-bold text-white mb-2">
                الخطوة 3
              </h3>
              <h4 className="text-lg font-semibold text-blue-400 mb-2">
                توليد الصور
              </h4>
              <p className="text-gray-400 text-sm mb-4">
                توليد صور واقعية لكل مشهد
              </p>
              <span className="text-blue-400 font-semibold text-sm">
                خدمة مستقلة →
              </span>
            </div>
          </Link>

          {/* Step 4: Image Editing */}
          <Link href="/step4-image-editing">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-2 cursor-pointer hover:border-cyan-500">
              <div className="text-5xl mb-4">✨</div>
              <h3 className="text-xl font-bold text-white mb-2">
                الخطوة 4
              </h3>
              <h4 className="text-lg font-semibold text-cyan-400 mb-2">
                تعديل الصور
              </h4>
              <p className="text-gray-400 text-sm mb-4">
                تعديل الصور بصور مرجعية (اختياري)
              </p>
              <span className="text-cyan-400 font-semibold text-sm">
                خدمة مستقلة →
              </span>
            </div>
          </Link>

          {/* Step 5: Videos */}
          <Link href="/step5-videos">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-2 cursor-pointer hover:border-green-500">
              <div className="text-5xl mb-4">🎥</div>
              <h3 className="text-xl font-bold text-white mb-2">
                الخطوة 5
              </h3>
              <h4 className="text-lg font-semibold text-green-400 mb-2">
                توليد الفيديوهات
              </h4>
              <p className="text-gray-400 text-sm mb-4">
                تحويل الصور لفيديوهات بالذكاء الاصطناعي
              </p>
              <span className="text-green-400 font-semibold text-sm">
                خدمة مستقلة →
              </span>
            </div>
          </Link>

          {/* Step 6: Voices */}
          <Link href="/step6-voices">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-2 cursor-pointer hover:border-orange-500">
              <div className="text-5xl mb-4">🎙️</div>
              <h3 className="text-xl font-bold text-white mb-2">
                الخطوة 6
              </h3>
              <h4 className="text-lg font-semibold text-orange-400 mb-2">
                التعليق الصوتي
              </h4>
              <p className="text-gray-400 text-sm mb-4">
                إنشاء تعليقات صوتية احترافية بالذكاء الاصطناعي
              </p>
              <span className="text-orange-400 font-semibold text-sm">
                خدمة مستقلة →
              </span>
            </div>
          </Link>

          {/* ✅ Final Content Card */}
          <Link href="/final-content">
            <div className="bg-slate-800 border-2 border-yellow-500 rounded-xl p-6 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-2 cursor-pointer hover:border-yellow-400 bg-gradient-to-br from-yellow-500/10 to-orange-500/10">
              <div className="text-5xl mb-4">📊</div>
              <h3 className="text-xl font-bold text-white mb-2">
                المحتوى النهائي
              </h3>
              <h4 className="text-lg font-semibold text-yellow-400 mb-2">
                عرض كل الأصول
              </h4>
              <p className="text-gray-400 text-sm mb-4">
                مشاهدة وتحميل جميع الملفات المولدة
              </p>
              <span className="text-yellow-400 font-semibold text-sm">
                عرض الملفات →
              </span>
            </div>
          </Link>

        </div>

        {/* Info Section */}
        <div className="mt-12 bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
          <h3 className="text-2xl font-bold mb-4 text-white">💡 كيف تستخدم المنصة؟</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-bold mb-2 text-purple-400">🔄 كخدمات مستقلة:</h4>
              <p className="text-sm text-gray-400">
                استخدم أي خطوة بشكل منفصل عن طريق إدخال البيانات يدوياً
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-2 text-blue-400">🔗 مع ربط الخطوات:</h4>
              <p className="text-sm text-gray-400">
                كل خطوة يمكنها استيراد نتائج الخطوة السابقة تلقائياً لتسهيل العمل
              </p>
            </div>
          </div>
        </div>

        {/* Workflow Visual */}
        <div className="mt-12 bg-gradient-to-r from-purple-500/10 via-blue-500/10 via-green-500/10 to-orange-500/10 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-bold mb-6 text-white text-center">🔗 مسار العمل الكامل</h3>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <div className="bg-purple-600 text-white px-3 py-2 rounded-lg font-bold text-xs">
              1. السيناريوهات
            </div>
            <span className="text-gray-400 text-lg">→</span>
            <div className="bg-pink-600 text-white px-3 py-2 rounded-lg font-bold text-xs">
              2. المشاهد
            </div>
            <span className="text-gray-400 text-lg">→</span>
            <div className="bg-blue-600 text-white px-3 py-2 rounded-lg font-bold text-xs">
              3. توليد الصور
            </div>
            <span className="text-gray-400 text-lg">→</span>
            <div className="bg-cyan-600 text-white px-3 py-2 rounded-lg font-bold text-xs">
              4. تعديل الصور
            </div>
            <span className="text-gray-400 text-lg">→</span>
            <div className="bg-green-600 text-white px-3 py-2 rounded-lg font-bold text-xs">
              5. توليد الفيديوهات
            </div>
            <span className="text-gray-400 text-lg">→</span>
            <div className="bg-orange-600 text-white px-3 py-2 rounded-lg font-bold text-xs">
              6. التعليق الصوتي
            </div>
            <span className="text-gray-400 text-lg">→</span>
            <div className="bg-yellow-600 text-white px-3 py-2 rounded-lg font-bold text-xs">
              📊 المحتوى النهائي
            </div>
          </div>
        </div>

        {/* Features Highlight */}
        <div className="mt-12 grid md:grid-cols-4 gap-6">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="text-4xl mb-3">⚡</div>
            <h4 className="text-lg font-bold text-white mb-2">سريع وفعال</h4>
            <p className="text-sm text-gray-400">
              توليد محتوى فيديو كامل في دقائق معدودة
            </p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="text-4xl mb-3">🎨</div>
            <h4 className="text-lg font-bold text-white mb-2">تحكم كامل</h4>
            <p className="text-sm text-gray-400">
              تعديل وتخصيص كل خطوة حسب احتياجاتك
            </p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="text-4xl mb-3">🤖</div>
            <h4 className="text-lg font-bold text-white mb-2">ذكاء اصطناعي متقدم</h4>
            <p className="text-sm text-gray-400">
              استخدام أحدث نماذج الذكاء الاصطناعي
            </p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="text-4xl mb-3">🎙️</div>
            <h4 className="text-lg font-bold text-white mb-2">أصوات احترافية</h4>
            <p className="text-sm text-gray-400">
              30+ صوت مختلف للتعليق الصوتي
            </p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-6 border border-purple-500/30">
            <div className="text-4xl mb-2">📊</div>
            <h3 className="text-3xl font-bold text-white mb-1">6</h3>
            <p className="text-sm text-purple-300">خطوات متكاملة</p>
          </div>
          <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl p-6 border border-blue-500/30">
            <div className="text-4xl mb-2">🎬</div>
            <h3 className="text-3xl font-bold text-white mb-1">5</h3>
            <p className="text-sm text-blue-300">مشاهد لكل فيديو</p>
          </div>
          <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-xl p-6 border border-orange-500/30">
            <div className="text-4xl mb-2">🎙️</div>
            <h3 className="text-3xl font-bold text-white mb-1">30+</h3>
            <p className="text-sm text-orange-300">صوت للاختيار</p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-8 text-center">
          <h3 className="text-3xl font-bold text-white mb-4">
            جاهز لإنشاء فيديو احترافي؟
          </h3>
          <p className="text-lg text-purple-100 mb-6">
            ابدأ الآن مع الخطوة الأولى وأنشئ محتوى فيديو كامل بالذكاء الاصطناعي
          </p>
          <Link href="/step1-scenarios">
            <button className="bg-white text-purple-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-purple-50 transition-all shadow-lg">
              🚀 ابدأ الآن
            </button>
          </Link>
        </div>

      </div>
    </div>
  )
}