import { Link } from 'react-router-dom';
import {
  Eye,
  Keyboard,
  Volume2,
  Type,
  Monitor,
  Accessibility,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

const a11yFeatures = [
  {
    icon: Type,
    title: 'Adjustable Text Size',
    description: 'Choose from default, large, or extra-large text. Your preference is applied across the entire platform and saved for future visits.',
    available: true,
  },
  {
    icon: Eye,
    title: 'High Contrast Mode',
    description: 'Increases contrast between text and backgrounds for better readability. Designed to meet WCAG contrast requirements.',
    available: true,
  },
  {
    icon: Volume2,
    title: 'Text-to-Speech',
    description: 'Lessons include a "Read Aloud" button that uses your browser\'s speech synthesis to read content. You control the playback.',
    available: true,
  },
  {
    icon: Keyboard,
    title: 'Keyboard Navigation',
    description: 'Every interactive element is reachable and operable with a keyboard. Focus indicators clearly show your position.',
    available: true,
  },
  {
    icon: Monitor,
    title: 'Reduced Motion',
    description: 'Disables transitions and animations for users who prefer minimal motion. Respects your system preferences and can be toggled manually.',
    available: true,
  },
  {
    icon: Accessibility,
    title: 'Screen Reader Support',
    description: 'Semantic HTML, ARIA labels, descriptive link text, and properly structured headings ensure screen readers work effectively.',
    available: true,
  },
];

const principles = [
  'We do not assume what you need based on a label or diagnosis.',
  'Every accessibility feature is available to every user, always.',
  'You control your preferences — they are independent of your learning progress.',
  'We use semantic HTML and WCAG 2.2 AA practices throughout the platform.',
  'Accessibility is a foundation, not an afterthought.',
  'We welcome feedback on how to improve.',
];

export default function AccessibilityPage() {
  return (
    <div>
      {/* Header */}
      <section className="bg-gradient-to-br from-lavender/40 to-bg py-16 sm:py-20" aria-labelledby="a11y-page-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <Accessibility className="w-7 h-7 text-teal" aria-hidden="true" />
              <span className="badge badge-lavender">Accessibility</span>
            </div>
            <h1
              id="a11y-page-heading"
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text"
            >
              Accessibility at Beyond Limits
            </h1>
            <p className="mt-4 text-lg text-text-light leading-relaxed">
              We believe technology should adapt to people, not the other way around.
              Here is how Beyond Limits supports diverse learning needs.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 sm:py-20" aria-labelledby="a11y-features-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 id="a11y-features-heading" className="text-2xl sm:text-3xl font-bold text-text mb-10">
            Available Features
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {a11yFeatures.map((feature) => (
              <div key={feature.title} className="card">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-lavender/60 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-5 h-5 text-purple-700" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-text mb-1">{feature.title}</h3>
                    <p className="text-text-light text-sm leading-relaxed">{feature.description}</p>
                    {feature.available && (
                      <span className="inline-flex items-center gap-1 text-xs text-success font-medium mt-2">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Available now
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="py-16 sm:py-20 bg-sage/15" aria-labelledby="principles-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h2 id="principles-heading" className="text-2xl sm:text-3xl font-bold text-text mb-8 text-center">
              Our Accessibility Principles
            </h2>
            <ul className="space-y-4">
              {principles.map((principle) => (
                <li key={principle} className="flex items-start gap-3 card">
                  <CheckCircle2 className="w-5 h-5 text-teal mt-0.5 flex-shrink-0" aria-hidden="true" />
                  <span className="text-text leading-relaxed">{principle}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Customize */}
      <section className="py-16 sm:py-20" aria-labelledby="customize-heading">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 id="customize-heading" className="text-2xl sm:text-3xl font-bold text-text mb-4">
            Customize Your Experience
          </h2>
          <p className="text-text-light text-lg mb-8">
            Visit the settings page to adjust text size, contrast, motion preferences,
            and more. Your choices are saved and applied everywhere on the platform.
          </p>
          <Link to="/student/settings" className="btn btn-primary btn-lg">
            Open Accessibility Settings
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
