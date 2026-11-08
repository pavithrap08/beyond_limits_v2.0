import { Link } from 'react-router-dom';
import {
  BookOpen,
  Brain,
  Accessibility,
  MessageSquare,
  BarChart3,
  Settings,
  Keyboard,
  Volume2,
  Mic,
  Eye,
  Gauge,
  Trophy,
  ArrowRight,
  Sparkles,
  Shield,
  Users,
} from 'lucide-react';

const featureSections = [
  {
    id: 'accessible-learning',
    title: 'Accessible Learning Tools',
    description: 'Every tool is designed to work for learners of all abilities.',
    features: [
      {
        icon: Volume2,
        title: 'Text-to-Speech',
        description:
          'Listen to lesson content read aloud. Pause, resume, and stop at any time. Uses your browser\'s built-in speech capabilities.',
      },
      {
        icon: Mic,
        title: 'Speech-to-Text',
        description:
          'Answer quiz questions and navigate by voice where your browser supports it. No setup required.',
      },
      {
        icon: Eye,
        title: 'Visual Customization',
        description:
          'Adjust text size, enable high contrast mode, and reduce motion. Your preferences are saved automatically.',
      },
      {
        icon: Keyboard,
        title: 'Full Keyboard Support',
        description:
          'Navigate every page, take every quiz, and access every feature using only your keyboard. Clear focus indicators show where you are.',
      },
      {
        icon: MessageSquare,
        title: 'Captions & Transcripts',
        description:
          'All media content includes captions and text transcripts so no information is locked behind audio or video only.',
      },
      {
        icon: Accessibility,
        title: 'Screen Reader Optimized',
        description:
          'Semantic HTML, ARIA labels, and a clear heading structure ensure screen readers can navigate content effectively.',
      },
    ],
  },
  {
    id: 'personalized',
    title: 'Personalized Learning Experience',
    description: 'Learn your way, at your pace, with intelligent support.',
    features: [
      {
        icon: Brain,
        title: 'Transparent Recommendations',
        description:
          'After quizzes, the platform suggests practice, review, or challenges based on your topic-level performance. Every recommendation explains why it was made.',
      },
      {
        icon: BookOpen,
        title: 'Bite-Sized Lessons',
        description:
          'Courses are divided into short, focused lessons you can complete in 15–30 minutes. Pick up where you left off any time.',
      },
      {
        icon: Gauge,
        title: 'Progress Tracking',
        description:
          'See clear progress indicators for each course, lesson, and topic. Understand where you are and where to go next.',
      },
      {
        icon: Settings,
        title: 'Your Preferences, Your Way',
        description:
          'Accessibility settings are independent of learning recommendations. You control your interface without affecting your learning path.',
      },
    ],
  },
  {
    id: 'motivation',
    title: 'Encouragement & Motivation',
    description: 'Celebrate progress without pressure.',
    features: [
      {
        icon: Trophy,
        title: 'Optional Achievements',
        description:
          'Earn achievements for milestones like completing your first lesson or getting a perfect quiz score. Achievements are encouraging, non-punitive, and can be hidden in settings.',
      },
      {
        icon: BarChart3,
        title: 'Visual Progress',
        description:
          'See your learning journey through clear charts and progress bars. Focus on growth, not comparison.',
      },
      {
        icon: Sparkles,
        title: 'Encouraging Feedback',
        description:
          'Quiz results include helpful explanations and supportive language. Every score is a step forward.',
      },
    ],
  },
  {
    id: 'safety',
    title: 'Safety & Privacy',
    description: 'Your information and dignity are protected.',
    features: [
      {
        icon: Shield,
        title: 'No Diagnosis Required',
        description:
          'You never need to disclose a disability to use any feature. Choose the support tools that work for you, no questions asked.',
      },
      {
        icon: Users,
        title: 'Inclusive Design',
        description:
          'We don\'t assume what you need based on a category. Every learner can customize their experience independently.',
      },
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div>
      {/* Header */}
      <section className="bg-gradient-to-br from-sage/30 to-bg py-16 sm:py-20" aria-labelledby="features-page-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1
              id="features-page-heading"
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text"
            >
              Platform Features
            </h1>
            <p className="mt-4 text-lg text-text-light leading-relaxed">
              Every feature in Beyond Limits is designed with accessibility, transparency,
              and learner empowerment at its core. Here is a detailed look at what the
              platform offers.
            </p>
          </div>
        </div>
      </section>

      {/* Feature Sections */}
      {featureSections.map((section) => (
        <section
          key={section.id}
          className="py-16 sm:py-20 even:bg-sage/10"
          aria-labelledby={`${section.id}-heading`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <h2
                id={`${section.id}-heading`}
                className="text-2xl sm:text-3xl font-bold text-text"
              >
                {section.title}
              </h2>
              <p className="mt-3 text-text-light text-lg">{section.description}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {section.features.map((feature) => (
                <div key={feature.title} className="card">
                  <div className="w-10 h-10 rounded-lg bg-sage/60 flex items-center justify-center mb-3">
                    <feature.icon className="w-5 h-5 text-teal" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-text mb-2">{feature.title}</h3>
                  <p className="text-text-light text-sm leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-teal text-white" aria-labelledby="features-cta">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 id="features-cta" className="text-2xl sm:text-3xl font-bold mb-4">
            Experience It Yourself
          </h2>
          <p className="text-white/80 mb-8">
            The best way to understand Beyond Limits is to try it. Explore the student
            dashboard, take a lesson, and customize your settings.
          </p>
          <Link
            to="/student/dashboard"
            className="btn btn-lg bg-white text-teal hover:bg-gray-100"
          >
            Go to Dashboard
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
