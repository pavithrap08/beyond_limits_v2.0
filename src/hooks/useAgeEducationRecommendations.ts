import { useMemo } from 'react';
import { useAuth } from './useAuth';
import { courses } from '../data/mockData';
import type { Course } from '../types';

export interface RecommendedCourseItem {
  course: Course;
  ageTag: string;
  relevanceScore: number;
  learningFocus: string;
}

export function useAgeEducationRecommendations() {
  const { user } = useAuth();

  const age = user?.age ?? 16;
  const educationTier = user?.highestEducation ?? 'SECONDARY_6_12';
  const disability = user?.disabilityCategory ?? 'GENERAL';

  const recommendation = useMemo(() => {
    let tierLabel = 'Classes 6–12 (Middle & High School)';
    let rationale = '';
    let ageGroup = 'secondary';

    if (educationTier === 'PRIMARY_1_5' || age <= 10) {
      ageGroup = 'primary';
      tierLabel = 'Classes 1–5 (Primary School)';
      rationale = `Curated for early learners (Age ${age}). Focuses on intuitive numbers, exploratory science, and sensory expression with gentle pacing.`;
    } else if (educationTier === 'SECONDARY_6_12' || (age >= 11 && age <= 17)) {
      ageGroup = 'secondary';
      tierLabel = 'Classes 6–12 (Middle & High School)';
      rationale = `Tailored for secondary students (Age ${age}). Focuses on algebraic problem-solving, digital safety, and time management skills.`;
    } else if (educationTier === 'UNDERGRADUATE_UG' || (age >= 18 && age <= 24)) {
      ageGroup = 'ug';
      tierLabel = 'Undergraduate (College & Diploma)';
      rationale = `Engineered for college & career readiness (Age ${age}). Emphasizes digital workplace security, professional communication, and 4% government reservation quotas.`;
    } else {
      ageGroup = 'adult';
      tierLabel = 'Postgraduate & Lifelong Learner';
      rationale = `Personalized for adult learners (Age ${age}). Focuses on career independence, self-employment financing (NDFDC 4% loans), and executive life skills.`;
    }

    const items: RecommendedCourseItem[] = courses.map((course) => {
      let score = 70;
      let ageTag = 'All Ages';
      let learningFocus = 'Foundational concept mastery';

      if (ageGroup === 'primary') {
        if (course.id === 'math-foundations') {
          score = 98;
          ageTag = '🌟 Top Pick for Age 5–10';
          learningFocus = 'Counting, fractions, and visual pattern recognition';
        } else if (course.id === 'science-world') {
          score = 95;
          ageTag = '🪐 Top Pick for Age 5–10';
          learningFocus = 'Our Solar System, plants, animals, and curiosity';
        } else if (course.id === 'creative-arts') {
          score = 92;
          ageTag = '🎨 Sensory & Creative Art';
          learningFocus = 'Tactile drawing, colors, and rhythm';
        }
      } else if (ageGroup === 'secondary') {
        if (course.id === 'math-foundations') {
          score = 96;
          ageTag = '📐 Core High School Math';
          learningFocus = 'Intro to Algebra, variables, equations, and logic';
        } else if (course.id === 'digital-literacy') {
          score = 94;
          ageTag = '💻 Essential Tech & Cyber';
          learningFocus = 'Strong passwords, phishing detection, and safe browsing';
        } else if (course.id === 'life-skills') {
          score = 90;
          ageTag = '⏰ Study & Time Skills';
          learningFocus = 'Setting SMART goals and managing homework rhythm';
        } else if (course.id === 'english-communication') {
          score = 88;
          ageTag = '📖 Reading & Vocabulary';
          learningFocus = 'Text comprehension and expressive writing';
        }
      } else if (ageGroup === 'ug') {
        if (course.id === 'digital-literacy') {
          score = 98;
          ageTag = '💼 Workplace Technology';
          learningFocus = 'Account security, digital tools, and accessibility software';
        } else if (course.id === 'life-skills') {
          score = 95;
          ageTag = '🌱 Independence & Career';
          learningFocus = 'Interview readiness, self-advocacy, and independence';
        } else if (course.id === 'math-foundations') {
          score = 85;
          ageTag = '📊 Quantitative Aptitude';
          learningFocus = 'Problem-solving for competitive & government examinations';
        }
      } else {
        if (course.id === 'life-skills') {
          score = 98;
          ageTag = '🚀 Lifelong Independence';
          learningFocus = 'Workplace self-advocacy and daily executive function';
        } else if (course.id === 'digital-literacy') {
          score = 92;
          ageTag = '🔐 Modern Digital Tools';
          learningFocus = 'Navigating modern government portals & cloud productivity';
        }
      }

      return {
        course,
        ageTag,
        relevanceScore: score,
        learningFocus,
      };
    });

    items.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return {
      age,
      educationTier,
      tierLabel,
      ageGroup,
      rationale,
      disability,
      recommendedCourses: items,
    };
  }, [age, educationTier, disability]);

  return recommendation;
}

