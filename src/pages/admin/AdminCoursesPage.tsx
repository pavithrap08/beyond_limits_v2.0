import { useEffect, useState } from 'react';
import { BookOpen, Clock, Sparkles } from 'lucide-react';
import { api } from '../../services/apiClient';

interface Course {
  id: string;
  title: string;
  subject: string;
  level: string;
  estimatedMinutes: number;
  description: string;
}

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCourses()
      .then((data: any) => setCourses(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-teal border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-text">Course Curriculum</h1>
            <span className="badge badge-lavender font-mono text-xs">{courses.length} Active Courses</span>
          </div>
          <p className="text-sm text-text-light">
            Review inclusive subjects and structured modules available to students
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {courses.map((course) => (
          <div key={course.id} className="card card-interactive border-border bg-card p-5">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-purple-100 flex items-center justify-center text-teal flex-shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-base text-text mb-1">{course.title}</h3>
                <p className="text-xs text-text-light line-clamp-2 mb-3">{course.description}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="badge badge-teal uppercase font-semibold text-[10px]">
                    {course.subject}
                  </span>
                  <span className="badge badge-lavender uppercase font-semibold text-[10px]">
                    {course.level}
                  </span>
                  <span className="inline-flex items-center gap-1 text-text-light text-[11px]">
                    <Clock className="w-3 h-3" />
                    {course.estimatedMinutes} mins
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl p-4 bg-purple-50 border border-purple-200 flex items-center gap-3">
        <Sparkles className="w-5 h-5 text-teal flex-shrink-0" />
        <p className="text-xs text-text-light">
          Course catalog synchronization is managed automatically with the Spring Boot JPA repository.
        </p>
      </div>
    </div>
  );
}
