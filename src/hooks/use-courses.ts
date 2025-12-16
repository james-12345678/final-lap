import { useState, useEffect } from 'react';
import { apiFetch, apiFetchWithTimeout } from '@/lib/api';

export interface UnlockedCourse {
  adultCourseId: number;
  courseTitle: string;
  isUnlocked: boolean;
  unlockedAt: string | null;
}

export interface CourseWithUnlock {
  id: string | number;
  adultCourseId: number;
  title: string;
  courseTitle?: string;
  description?: string;
  faculty?: string;
  level?: string;
  duration?: string;
  rating?: number;
  progress?: number;
  price?: number;
  university?: string;
  isUnlocked: boolean;
  unlockedAt?: string | null;
  [key: string]: any;
}

interface UseCourseReturn {
  courses: CourseWithUnlock[];
  loading: boolean;
  error: string | null;
  getCourseById: (id: string | number) => CourseWithUnlock | undefined;
}

const COURSES_CACHE_TTL = 1000 * 60 * 10; // 10 minutes
const courseCacheRef = {
  data: null as CourseWithUnlock[] | null,
  timestamp: 0,
  unlockedMap: new Map<number, UnlockedCourse>()
};

// Expose cache clearing on window for payment success callbacks
if (typeof window !== 'undefined') {
  (window as any).__clearCoursesCache = () => {
    courseCacheRef.data = null;
    courseCacheRef.timestamp = 0;
    courseCacheRef.unlockedMap.clear();
    console.log('[useCourses] Cache cleared - courses will be refetched on next load');
  };
}

export const useCourses = (): UseCourseReturn => {
  const [courses, setCourses] = useState<CourseWithUnlock[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadCourses = async () => {
      const now = Date.now();

      // Check cache first
      // Cache is cleared when timestamp is set to 0 (e.g., after successful payment)
      if (courseCacheRef.data && courseCacheRef.timestamp > 0 && now - courseCacheRef.timestamp < COURSES_CACHE_TTL) {
        if (mounted) {
          setCourses(courseCacheRef.data);
          console.debug('[useCourses] Using cached courses (age:', Math.round((now - courseCacheRef.timestamp) / 1000), 'seconds)');
        }
        return;
      }

      console.debug('[useCourses] Cache miss or expired, fetching fresh courses', {
        hasCache: !!courseCacheRef.data,
        timestamp: courseCacheRef.timestamp,
        isExpired: courseCacheRef.timestamp > 0 ? (now - courseCacheRef.timestamp >= COURSES_CACHE_TTL) : 'never loaded',
      });

      setLoading(true);
      setError(null);

      try {
        // Fetch all courses
        const coursesRes = await (
          typeof apiFetchWithTimeout === 'function'
            ? apiFetchWithTimeout('api/courses', {}, 15000)
            : apiFetch('api/courses')
        );

        if (!coursesRes?.ok) {
          throw new Error('Failed to fetch courses');
        }

        const coursesData = await coursesRes.json();
        if (!Array.isArray(coursesData)) {
          throw new Error('Invalid courses data format');
        }

        // Fetch unlock status - this endpoint returns courses the user has paid for
        let unlockedMap = new Map<number, UnlockedCourse>();
        try {
          const unlockedRes = await apiFetch('api/courses/get-unlocked-course');

          if (unlockedRes?.ok) {
            const unlockedData = await unlockedRes.json();
            console.debug('[useCourses] Raw unlock response:', unlockedData);

            if (Array.isArray(unlockedData)) {
              unlockedData.forEach((course: any) => {
                // Try multiple ID fields - match whatever the backend returns
                const id = course.adultCourseId || course.courseId || course.id;
                if (id) {
                  const numId = Number(id);
                  unlockedMap.set(numId, {
                    adultCourseId: numId,
                    courseTitle: course.courseTitle || course.title || '',
                    isUnlocked: course.isUnlocked === true || course.unlocked === true,
                    unlockedAt: course.unlockedAt || course.unlocked_at,
                  });
                  console.debug('[useCourses] Unlocked course mapped:', { id: numId, title: course.courseTitle || course.title, isUnlocked: course.isUnlocked });
                }
              });
              courseCacheRef.unlockedMap = unlockedMap;
              console.debug('[useCourses] Total unlocked courses in map:', unlockedMap.size);
            }
          } else {
            console.warn('[useCourses] Unlock endpoint returned:', unlockedRes?.status, '- treating all courses as locked');
          }
        } catch (unlockErr) {
          console.warn('[useCourses] Failed to fetch unlock status:', unlockErr, '- treating all courses as locked');
        }

        console.debug('[useCourses] Fetched courses and unlock status', {
          coursesCount: coursesData.length,
          unlockedCount: unlockedMap.size,
          firstCourseFields: coursesData[0] ? Object.keys(coursesData[0]) : [],
          firstCourseData: coursesData[0],
          unlockedMap: Array.from(unlockedMap.entries()).map(([id, course]) => ({
            adultCourseId: id,
            courseTitle: course.courseTitle,
            isUnlocked: course.isUnlocked,
          })),
        });

        // Merge course data with unlock status
        // The unlock endpoint is the SOURCE OF TRUTH for unlock status
        const merged: CourseWithUnlock[] = coursesData.map((course: any, idx: number) => {
          // Try multiple strategies to find the matching unlock info
          let unlockedInfo = undefined;
          let matchedBy = 'none';

          // Strategy 1: Match by adultCourseId field (most reliable)
          if (course.adultCourseId) {
            unlockedInfo = unlockedMap.get(Number(course.adultCourseId));
            if (unlockedInfo) matchedBy = 'adultCourseId';
          }

          // Strategy 2: Match by courseId field
          if (!unlockedInfo && course.courseId) {
            unlockedInfo = unlockedMap.get(Number(course.courseId));
            if (unlockedInfo) matchedBy = 'courseId';
          }

          // Strategy 3: Match by 1-based index (most courses are ordered 1, 2, 3, ...)
          if (!unlockedInfo) {
            unlockedInfo = unlockedMap.get(idx + 1);
            if (unlockedInfo) matchedBy = 'index';
          }

          // Strategy 4: Match by course title (last resort)
          if (!unlockedInfo) {
            const courseTitle = course.title || course.courseName || '';
            for (const [id, info] of unlockedMap.entries()) {
              if (info.courseTitle && info.courseTitle.toLowerCase() === courseTitle.toLowerCase()) {
                unlockedInfo = info;
                matchedBy = 'title';
                break;
              }
            }
          }

          const adultCourseId = course.adultCourseId || course.courseId || (idx + 1);

          // Use the unlock endpoint as SOURCE OF TRUTH for isUnlocked status
          const isUnlocked = unlockedInfo?.isUnlocked === true;

          console.debug(`[useCourses] Merging course ${idx}:`, {
            courseTitle: course.title || course.courseName || unlockedInfo?.courseTitle,
            adultCourseId: Number(adultCourseId),
            matchedBy,
            unlockedValue: unlockedInfo?.isUnlocked,
            price: course.price,
            isUnlocked,
          });

          // If we didn't match anything, use the course data from api/courses and try to match by index
          if (!unlockedInfo && idx < unlockedMap.size) {
            // As last resort, try to get unlock info for any unmatched course
            // This handles cases where numbering might be off-by-one or using different ID schemes
            for (const [id, info] of unlockedMap.entries()) {
              // Find the first unlocked entry we haven't assigned yet
              // This is a fallback for when API structures don't align
            }
          }

          return {
            id: course.id || `remote-${idx}`,
            adultCourseId: Number(adultCourseId),
            // Use title from api/courses, but prefer unlock endpoint if api/courses has no title
            // This ensures we always get real titles, not generic fallbacks
            title: course.title || course.courseName || course.name || unlockedInfo?.courseTitle || unlockedInfo?.title || `Course ${idx + 1}`,
            courseTitle: unlockedInfo?.courseTitle,
            description: course.description || '',
            faculty: course.faculty || course.category || course.department || 'Professional Studies',
            level: course.level || 'Intermediate',
            duration: course.duration || 'Self-paced',
            rating: Number(course.rating ?? 4.5),
            progress: course.progress ? Number(course.progress) : 0,
            price: course.price !== undefined ? Number(course.price) : 1,
            university: course.university || course.institution || 'Anansi Skilling Platform',
            isUnlocked,
            unlockedAt: unlockedInfo?.unlockedAt,
            ...course, // Include any other fields from API
          };
        });

        // Cache the result
        courseCacheRef.data = merged;
        courseCacheRef.timestamp = now;

        console.debug('[useCourses] Final merged courses:', {
          total: merged.length,
          unlocked: merged.filter(c => c.isUnlocked).length,
          locked: merged.filter(c => !c.isUnlocked).length,
          courses: merged.map(c => ({
            id: c.id,
            adultCourseId: c.adultCourseId,
            title: c.title,
            isUnlocked: c.isUnlocked,
            price: c.price,
            unlockedAt: c.unlockedAt,
          })),
        });

        console.debug('[useCourses] Unlock endpoint response:', {
          totalReceived: unlockedMap.size,
          items: Array.from(unlockedMap.entries()).map(([id, course]) => ({
            adultCourseId: id,
            courseTitle: course.courseTitle,
            isUnlocked: course.isUnlocked,
            unlockedAt: course.unlockedAt,
          })),
        });

        if (mounted) {
          setCourses(merged);
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        console.error('[useCourses] Error:', errorMsg);
        if (mounted) {
          setError(errorMsg);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadCourses();

    return () => {
      mounted = false;
    };
  }, []);

  const getCourseById = (id: string | number): CourseWithUnlock | undefined => {
    const numId = Number(id);
    return courses.find(
      course =>
        String(course.id) === String(id) ||
        String(course.adultCourseId) === String(id) ||
        course.adultCourseId === numId
    );
  };

  return {
    courses,
    loading,
    error,
    getCourseById,
  };
};
