import { Link } from 'react-router-dom';
import {
  BookOpen,
  Brain,
  Users,
  Accessibility,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Heart,
  Shield,
} from 'lucide-react';

const features = [
  {
    icon: BookOpen,
    title: 'Bite-Sized Lessons',
    description:
      'Short, focused lessons with clear objectives. Learn at your own pace, one concept at a time.',
  },
  {
    icon: Brain,
    title: 'Adaptive Learning',
    description:
      'Transparent recommendations based on your progress. The platform suggests what to learn next — you choose.',
  },
  {
    icon: Accessibility,
    title: 'Built for Accessibility',
    description:
      'Text-to-speech, adjustable text size, high contrast, keyboard navigation, and screen reader support.',
  },
  {
    icon: Users,
    title: 'Inclusive by Design',
    description:
      'Designed with learners of all abilities. Personalize your learning environment without disclosing anything.',
  },
  {
    icon: Sparkles,
    title: 'Encouraging Progress',
    description:
      'Celebrate milestones with optional achievements. Non-punitive, motivating, and easy to disable.',
  },
  {
    icon: Shield,
    title: 'Safe & Respectful',
    description:
      'Your privacy matters. No diagnosis disclosure required. You choose your own support features.',
  },
];

const howItWorks = [
  {
    step: '01',
    title: 'Create Your Profile',
    description: 'Sign up and set your accessibility preferences. Choose the support features that work for you.',
  },
  {
    step: '02',
    title: 'Explore Courses',
    description: 'Browse courses across subjects. Each course is broken into short, manageable lessons.',
  },
  {
    step: '03',
    title: 'Learn & Practice',
    description: 'Read lessons, complete activities, and take quizzes. Get helpful feedback and recommendations.',
  },
  {
    step: '04',
    title: 'Track Your Growth',
    description: 'See your progress across courses and topics. Celebrate what you\'ve learned.',
  },
];

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden" aria-labelledby="hero-heading">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-100/60 via-bg to-fuchsia-100/40" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-6">
              <span className="badge sparkle-badge text-sm px-3.5 py-1.5 font-semibold flex items-center gap-1.5 shadow-md shadow-purple-500/20">
                <Sparkles className="w-4 h-4 text-amber-300 sparkle-icon" aria-hidden="true" />
                Education for All — Inclusive Learning
              </span>
            </div>
            <h1
              id="hero-heading"
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-text leading-tight tracking-tight"
            >
              Learning Without{' '}
              <span className="bg-gradient-to-r from-purple-700 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent">
                Limits
              </span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-text-light leading-relaxed max-w-2xl">
              An inclusive, accessible learning platform designed for students of all abilities.
              Featuring AI-assisted adaptive recommendations, personalized paces, text-to-speech, and administrative oversight.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/login" className="btn btn-primary btn-lg shadow-lg shadow-purple-500/25">
                Start Learning
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
              <Link to="/login" className="btn btn-outline btn-lg">
                Admin & Student Sign In
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-light">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-success" aria-hidden="true" />
                WCAG 2.2 AA Accessible
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-success" aria-hidden="true" />
                Two-Level Role Support
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-success" aria-hidden="true" />
                AI Adaptive Engine
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 sm:py-24" aria-labelledby="features-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2
              id="features-heading"
              className="text-3xl sm:text-4xl font-bold text-text"
            >
              Designed for Every Learner
            </h2>
            <p className="mt-4 text-text-light text-lg">
              Every feature is built with accessibility, inclusivity, and respect at its core.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div key={feature.title} className="card card-interactive">
                <div className="w-12 h-12 rounded-xl bg-sage/60 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-teal" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-text mb-2">{feature.title}</h3>
                <p className="text-text-light text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 sm:py-24 bg-sage/20" aria-labelledby="how-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2
              id="how-heading"
              className="text-3xl sm:text-4xl font-bold text-text"
            >
              How It Works
            </h2>
            <p className="mt-4 text-text-light text-lg">
              Getting started is simple. No complicated setup, no barriers.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map((item) => (
              <div key={item.step} className="text-center sm:text-left">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal text-white font-bold text-lg mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-text mb-2">{item.title}</h3>
                <p className="text-text-light text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Accessibility Commitment */}
      <section className="py-20 sm:py-24" aria-labelledby="a11y-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card p-8 sm:p-12 bg-lavender/30 border-lavender-dark/30">
            <div className="max-w-3xl mx-auto text-center">
              <div className="w-16 h-16 rounded-2xl bg-lavender flex items-center justify-center mx-auto mb-6">
                <Heart className="w-8 h-8 text-purple-700" aria-hidden="true" />
              </div>
              <h2
                id="a11y-heading"
                className="text-2xl sm:text-3xl font-bold text-text mb-4"
              >
                Our Commitment to Accessibility
              </h2>
              <p className="text-text-light text-lg leading-relaxed mb-6">
                We believe education should be available to everyone. Beyond Limits is designed with
                WCAG 2.2 AA practices, semantic HTML, keyboard navigation, screen reader support,
                and user-controlled accessibility preferences.
              </p>
              <p className="text-text-light leading-relaxed mb-8">
                We do not assume what any learner needs based on a label. You choose the support
                features that work best for you, and you can change them any time.
              </p>
              <Link to="/accessibility" className="btn btn-primary">
                Learn About Our Accessibility Features
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-24 bg-teal text-white" aria-labelledby="cta-heading">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2
            id="cta-heading"
            className="text-3xl sm:text-4xl font-bold mb-4"
          >
            Ready to Start Learning?
          </h2>
          <p className="text-teal-100 text-lg mb-8 opacity-90">
            Join a community where every learner is valued. Explore courses, track your progress,
            and grow at your own pace.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/student/dashboard"
              className="btn btn-lg bg-white text-teal hover:bg-gray-100"
            >
              Start Learning
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
            <Link
              to="/features"
              className="btn btn-lg border-2 border-white/40 text-white hover:bg-white/10"
            >
              Explore Features
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
