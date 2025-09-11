'use client'

import Header from '../../components/layout/Header'
import ConnectionStatus from '../../components/ui/ConnectionStatus'
import Link from 'next/link'

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <ConnectionStatus />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Help & Support</h1>
          <p className="text-gray-600 mt-1">
            Get help with EASYकक्षा and optimize your rural learning experience
          </p>
        </div>

        {/* Quick Help Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <HelpCard
            title="🚀 Getting Started"
            description="New to EASYकक्षा? Start here for a quick overview"
            items={[
              "Create your account",
              "Join your first class", 
              "Download the mobile app",
              "Set up offline learning"
            ]}
          />
          
          <HelpCard
            title="📡 Connection Issues"
            description="Tips for poor internet connectivity"
            items={[
              "Switch to audio-only mode",
              "Download content for offline use",
              "Use low-bandwidth settings",
              "Find the best connection times"
            ]}
          />
          
          <HelpCard
            title="🎓 For Students"
            description="Make the most of your learning experience"
            items={[
              "Join live sessions",
              "Access recorded lectures",
              "Submit assignments",
              "Track your progress"
            ]}
          />
          
          <HelpCard
            title="👨‍🏫 For Educators"
            description="Tools for effective online teaching"
            items={[
              "Create and manage classes",
              "Host live sessions",
              "Upload course materials",
              "Monitor student progress"
            ]}
          />
          
          <HelpCard
            title="📱 Mobile Learning"
            description="Optimize EASYकक्षा for mobile devices"
            items={[
              "Install as PWA app",
              "Save mobile data",
              "Use offline features",
              "Manage storage space"
            ]}
          />
          
          <HelpCard
            title="🔧 Technical Support"
            description="Solve common technical problems"
            items={[
              "Audio/video issues",
              "Login problems",
              "Download failures",
              "Performance optimization"
            ]}
          />
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-lg border p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Frequently Asked Questions</h2>
          
          <div className="space-y-6">
            <FAQItem
              question="How do I join a class with a class code?"
              answer="Go to Classes page, click 'Join Class', enter the 6-digit code provided by your educator, and click 'Join'. You'll be enrolled immediately if the class is active."
            />
            
            <FAQItem
              question="What should I do if my internet connection is poor?"
              answer="Switch to audio-only mode in sessions, download materials when connection is stable, use the offline features, and consider joining during off-peak hours for better connectivity."
            />
            
            <FAQItem
              question="Can I use EASYकक्षा without constant internet?"
              answer="Yes! Download lectures, documents, and materials when connected. You can study offline and sync your progress when internet returns."
            />
            
            <FAQItem
              question="How do I download content for offline viewing?"
              answer="Visit the Downloads page, select the content you need, and click download. Ensure you have sufficient storage space and a stable connection for large files."
            />
            
            <FAQItem
              question="What devices are supported?"
              answer="EASYकक्षा works on smartphones, tablets, and computers. We support Android 5+, iOS 12+, and modern web browsers. The app is optimized for low-end devices."
            />
          </div>
        </div>

        {/* Rural-Specific Tips */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-green-900 mb-4">
            🌾 Rural Learning Success Tips
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-green-800 mb-2">Connectivity Optimization:</h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Find the strongest signal spot in your area</li>
                <li>• Use Wi-Fi when available to save mobile data</li>
                <li>• Learn during off-peak hours (early morning/late evening)</li>
                <li>• Keep devices charged for uninterrupted learning</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-green-800 mb-2">Study Strategies:</h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Download content in advance when connected</li>
                <li>• Take handwritten notes during offline study</li>
                <li>• Form study groups with local classmates</li>
                <li>• Use audio content while doing other activities</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Contact Support */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">
            📞 Still Need Help?
          </h3>
          <p className="text-blue-800 mb-4">
            Our support team understands the unique challenges of rural education and is here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/contact" className="btn-primary">
              Contact Support
            </Link>
            <Link href="/demo" className="btn-secondary">
              Try Demo First
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

interface HelpCardProps {
  title: string
  description: string
  items: string[]
}

function HelpCard({ title, description, items }: HelpCardProps) {
  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600 mb-4">{description}</p>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="text-sm text-gray-700 flex items-start">
            <span className="text-primary-500 mr-2">•</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

interface FAQItemProps {
  question: string
  answer: string
}

function FAQItem({ question, answer }: FAQItemProps) {
  return (
    <div className="border-b border-gray-200 pb-4 last:border-b-0">
      <h4 className="font-medium text-gray-900 mb-2">{question}</h4>
      <p className="text-sm text-gray-600">{answer}</p>
    </div>
  )
}