'use client'

export default function Features() {
  const features = [
    {
      icon: '📶',
      title: 'Low Bandwidth Optimized',
      description: 'Designed to work smoothly even with poor internet connections. Audio-first approach with adaptive quality.',
      highlight: 'Works on 2G networks'
    },
    {
      icon: '📱',
      title: 'Mobile-First Design',
      description: 'Optimized for smartphones and entry-level devices. Simple interface that anyone can navigate.',
      highlight: 'Works on any phone'
    },
    {
      icon: '📚',
      title: 'Offline Learning',
      description: 'Download sessions and materials during off-peak hours. Study without internet connectivity.',
      highlight: 'Learn anywhere, anytime'
    },
    {
      icon: '🎧',
      title: 'Audio-Focused Classes',
      description: 'High-quality audio transmission with minimal data usage. Perfect for rural connectivity.',
      highlight: 'Crystal clear sound'
    },
    {
      icon: '💬',
      title: 'Interactive Features',
      description: 'Participate in polls, quizzes, and discussions even with slow connections.',
      highlight: 'Stay engaged'
    },
    {
      icon: '🆓',
      title: 'Free & Open Source',
      description: 'No licensing costs. Built with sustainability and rural colleges budget constraints in mind.',
      highlight: 'Zero cost to start'
    }
  ]

  return (
    <section className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Built for Rural Education Challenges
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Every feature is designed with rural diploma colleges in mind - 
            from unreliable connections to limited resources.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>

        {/* Research Insights Section */}
        <div className="mt-16 bg-earth-50 rounded-2xl p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            📊 Research-Based Solutions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900">Rural College Challenges</h4>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start space-x-2">
                  <span className="text-red-500 mt-1">•</span>
                  <span>Unreliable internet with speeds as low as 64 kbps</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-red-500 mt-1">•</span>
                  <span>Limited access to skilled faculty and resources</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-red-500 mt-1">•</span>
                  <span>High data costs affecting students and institutions</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-red-500 mt-1">•</span>
                  <span>Lack of technical expertise for platform management</span>
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900">Our Solutions</h4>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start space-x-2">
                  <span className="text-green-500 mt-1">✓</span>
                  <span>Adaptive streaming that works down to 32 kbps</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-green-500 mt-1">✓</span>
                  <span>Connect rural students with urban expert educators</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-green-500 mt-1">✓</span>
                  <span>Offline-first approach minimizes data consumption</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-green-500 mt-1">✓</span>
                  <span>Zero-training interface with visual guides</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

interface FeatureCardProps {
  icon: string
  title: string
  description: string
  highlight: string
}

function FeatureCard({ icon, title, description, highlight }: FeatureCardProps) {
  return (
    <div className="card group hover:shadow-lg transition-all duration-300">
      <div className="text-center">
        <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-3">{title}</h3>
        <p className="text-gray-600 text-sm leading-relaxed mb-4">{description}</p>
        <div className="inline-block bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-xs font-medium">
          {highlight}
        </div>
      </div>
    </div>
  )
}