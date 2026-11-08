import { Link } from 'react-router-dom';
import {
  Brush,
  Landmark,
  Briefcase,
  Clock,
  ArrowLeft,
  Info,
} from 'lucide-react';
import { futureModules } from '../../data/mockData';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Brush,
  Landmark,
  Briefcase,
};

const statusLabels: Record<string, { label: string; style: string }> = {
  'coming-soon': { label: 'Coming Soon', style: 'badge-teal' },
  preview: { label: 'Preview', style: 'badge-lavender' },
  planned: { label: 'Planned', style: 'badge-warning' },
};

export default function FutureModulesPage() {
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <Link
          to="/student/dashboard"
          className="inline-flex items-center gap-1 text-sm text-text-light hover:text-teal transition-colors mb-3"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Dashboard
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-text">Upcoming Modules</h1>
        <p className="text-text-light mt-1">
          These features are planned for future development. They represent our vision
          for a comprehensive inclusive education platform.
        </p>
      </div>

      {/* Notice */}
      <div className="flex items-start gap-3 p-4 bg-lavender/30 rounded-xl border border-lavender-dark/20">
        <Info className="w-5 h-5 text-purple-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-sm text-text-light">
          <p className="font-medium text-text mb-1">These modules are not yet available</p>
          <p>
            The features listed below are part of our roadmap. They do not represent
            existing integrations or real listings. When developed, all information
            will link to verified official sources.
          </p>
        </div>
      </div>

      {/* Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {futureModules.map((module) => {
          const Icon = iconMap[module.icon] || Clock;
          const status = statusLabels[module.status] || statusLabels.planned;

          return (
            <div key={module.id} className="card flex flex-col">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-sage/60 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-teal" aria-hidden="true" />
                </div>
                <div>
                  <span className={`badge ${status.style} mb-1`}>{status.label}</span>
                  <h2 className="font-semibold text-text">{module.title}</h2>
                </div>
              </div>

              <p className="text-text-light text-sm leading-relaxed flex-1 mb-4">
                {module.description}
              </p>

              <div>
                <h3 className="text-xs font-semibold text-text-light uppercase tracking-wider mb-2">
                  Planned Features
                </h3>
                <ul className="space-y-1.5">
                  {module.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm text-text-light"
                    >
                      <Clock className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-text-light" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
