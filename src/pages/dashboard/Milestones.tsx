import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useRef } from "react";
import {
  Trophy,
  Users,
  BookOpen,
  MessageSquare,
  Zap,
  Sparkles,
  Award,
  Crown,
  Calendar,
  Target,
  Clock,
  TrendingUp,
  CheckCircle,
  Star,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { apiFetch, apiFetchWithTimeout, apiUrl } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { setLastAnsweredQuestion } from "@/lib/lastAnsweredQuestion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import InlineToast from "@/components/ui/InlineToast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ApiMilestone {
  id: string;
  week: number;
  topic: string; // title/topic
  objective?: string; // previously description
  task?: string; // new field
  phase: "autobiography" | "biography";
  completed: boolean;
  completedAt?: string;
  progress?: number;
}

const PersonalityCourseBlock = ({
  milestones,
  showApiMilestones,
  setLastApiResponse,
  setLastFollowUp,
}: any) => {
  const [lessons, setLessons] = useState<any[]>([]);
  const [dialogMilestone, setDialogMilestone] = useState<any | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogResponse, setDialogResponse] = useState("");
  const [dialogLoading, setDialogLoading] = useState(false);
  const [inlineToastVisible, setInlineToastVisible] = useState(false);

  useEffect(() => {
    // Populate lessons from API-driven milestones. Remove any hard-coded seed data.
    try {
      if (Array.isArray(milestones) && milestones.length > 0) {
        // Map API milestones to the lesson shape used by this UI. Take first 5 relevant items.
        const mapped = milestones.slice(0, 5).map((m: any) => {
          const rawTitle = String(m.topic || m.title || m.name || "").trim();
          let displayTitle = rawTitle || String(m.id) || "Untitled milestone";
          let displayObjective =
            m.objective ?? m.description ?? m.objectiveText ?? "";
          // If this milestone appears to be the 'Share with your twin' placeholder, tie it to the Personality Test
          if (/share( with)? your( )?twin?/i.test(rawTitle)) {
            displayTitle = "Personality Test";
            displayObjective =
              "Take this short assessment to teach your Twin about your personality and preferences.";
          }
          return {
            id: String(m.id),
            title: displayTitle,
            duration: m.progress ? `${m.progress} min` : undefined,
            objective: displayObjective,
            // Prefer AI-generated question (aiTask) for display in the Seed task area when available
            task: m.aiTask ?? m.task ?? "",
            completed: Boolean(m.completed),
          };
        });
        if (mapped.length) {
          // Remove the standalone Personality Test seed card while keeping the Start Course button intact
          const filtered = mapped.filter((m: any) => {
            try {
              const t = String(m.title || "")
                .trim()
                .toLowerCase();
              const o = String(m.objective || "")
                .trim()
                .toLowerCase();
              if (
                t === "personality test" &&
                (o.includes("take this short assessment") ||
                  o.includes("teach your twin") ||
                  o.includes("teach your twin about"))
              ) {
                return false;
              }
            } catch (e) {}
            return true;
          });
          if (filtered.length) setLessons(filtered);
        }
      }
      // Do not clear lessons while fetching — keep previous UI to avoid blink
    } catch (e) {
      console.debug("populate lessons from API failed", e);
      // keep existing lessons
    }
  }, [showApiMilestones, milestones]);

  const [showCourseDetails, setShowCourseDetails] = useState(false);
  const [selectedCourseDetails, setSelectedCourseDetails] = useState<
    any | null
  >(null);

  const fetchLatestFollowUpForMilestone = async (milestoneId: string) => {
    // Disabled GET-based fetches for follow-up tasks. The system should rely on
    // POST to api/biography-milestones/generate-follow-up-task which returns
    // any new follow-up. Return null to indicate no GET-sourced follow-up.
    return null;
  };

  // Local cache for milestone details and follow-ups to speed up subsequent opens
  const milestoneFastCacheRef = useRef<Map<string, any>>(new Map());

  const openMilestoneDialog = (milestone: any) => {
    setDialogMilestone({ ...milestone });
    setDialogResponse("");
    setDialogOpen(true);

    const id = String(
      milestone.id ?? milestone.milestoneId ?? milestone._id ?? "",
    );
    if (!id) return;

    const cache = milestoneFastCacheRef.current;

    // Quick local resolution: lessons -> selectedCourseDetails.milestones -> cache
    try {
      // 1) from lessons state
      const fromLesson = (lessons || []).find(
        (l: any) => String(l.id) === String(id),
      );
      if (fromLesson) {
        setDialogMilestone((prev: any) => ({
          ...(prev || {}),
          objective: prev?.objective || fromLesson.objective,
          task: prev?.task || fromLesson.task,
        }));
        // apply to lessons (no-op) and still continue to ensure cache refresh
      }

      // 2) from selectedCourseDetails if present
      if (
        !fromLesson &&
        selectedCourseDetails &&
        Array.isArray(selectedCourseDetails.milestones)
      ) {
        const fromCourse = selectedCourseDetails.milestones.find(
          (m: any) => String(m.id) === String(id),
        );
        if (fromCourse) {
          setDialogMilestone((prev: any) => ({
            ...(prev || {}),
            objective:
              prev?.objective || fromCourse.objective || fromCourse.description,
            task: prev?.task || fromCourse.task,
          }));
        }
      }

      // 3) from fast cache
      const cached = cache.get(id);
      if (cached) {
        setDialogMilestone((prev: any) => ({
          ...(prev || {}),
          ...(cached || {}),
        }));
        setLessons((prev: any) =>
          prev.map((m: any) =>
            String(m.id) === String(id)
              ? {
                  ...m,
                  objective: m.objective || cached.objective,
                  task: m.task || cached.task,
                }
              : m,
          ),
        );
        // still continue to do network refresh
      }
    } catch (e) {
      // ignore local errors
    }

    (async () => {
      try {
        // Run follow-up and detail fetches in parallel for minimal latency
        const followP = fetchLatestFollowUpForMilestone(id).catch((e) => {
          console.debug("follow fetch failed", e);
          return null;
        });

        const detailP = (async () => {
          try {
            const tryPaths = [
              `api/biography-milestones/milestones/${encodeURIComponent(id)}`,
              `api/biography-milestones/${encodeURIComponent(id)}`,
              `api/milestones/${encodeURIComponent(id)}`,
              `milestones/${encodeURIComponent(id)}`,
            ];

            for (const p of tryPaths) {
              try {
                const res = await apiFetch(p);
                if (!res || !res.ok) continue;
                let json: any = null;
                try {
                  json = await res.json().catch(() => null);
                } catch {
                  json = null;
                }
                if (!json) continue;

                const candidate = Array.isArray(json)
                  ? json[0] || null
                  : (json.data ?? json.result ?? json.value ?? json);
                const obj = Array.isArray(candidate) ? candidate[0] : candidate;
                if (!obj) continue;

                const objective =
                  obj.objective ??
                  obj.description ??
                  obj.objectiveText ??
                  obj.goal ??
                  null;
                const task =
                  obj.task ??
                  obj.seedTask ??
                  obj.question ??
                  obj.aiTask ??
                  null;
                const description = obj.description ?? null;

                if (objective || task) {
                  return { objective, task, description };
                }
              } catch (e) {
                // next candidate
              }
            }
            return null;
          } catch (e) {
            return null;
          }
        })().catch(() => null);

        const [follow, detail] = await Promise.all([followP, detailP]);

        // Merge results (follow-up preferred for task, detail preferred for objective)
        const updates: any = {};
        if (follow && follow.aiTask) updates.task = follow.aiTask;
        if (detail) {
          if (detail.objective) updates.objective = detail.objective;
          if (detail.task) updates.task = updates.task || detail.task;
          if (detail.description) updates.description = detail.description;
        }

        if (Object.keys(updates).length) {
          setDialogMilestone((prev: any) => ({ ...(prev || {}), ...updates }));
          setLessons((prev: any) =>
            prev.map((m: any) =>
              String(m.id) === String(id)
                ? {
                    ...m,
                    objective: m.objective || updates.objective,
                    task: m.task || updates.task,
                  }
                : m,
            ),
          );
          try {
            cache.set(id, { ...(cache.get(id) || {}), ...updates });
          } catch (e) {
            /* ignore */
          }
        }
      } catch (e) {
        console.debug("openMilestoneDialog parallel fetch failed", e);
      }
    })();
  };

  useEffect(() => {
    let mounted = true;
    const cache = milestoneFastCacheRef.current;
    const ids = (lessons || []).map((l: any) => String(l.id)).filter(Boolean);
    if (!ids.length)
      return () => {
        mounted = false;
      };
    const toFetch = ids.filter((id) => !cache.has(id));
    if (!toFetch.length)
      return () => {
        mounted = false;
      };

    // If offline, skip prefetch
    if (
      typeof navigator !== "undefined" &&
      (navigator as any).onLine === false
    ) {
      return () => {
        mounted = false;
      };
    }

    // Small delay to avoid competing with immediate UI work (renders, user interactions)
    const start = Date.now();
    const startDelayMs = 300;

    const startPrefetch = async () => {
      // postpone a bit to ensure instant UI updates are not delayed
      await new Promise((r) => setTimeout(r, startDelayMs));

      const concurrency = 2; // keep very small to avoid blocking the main thread/network
      let idx = 0;
      const workers: Promise<void>[] = [];

      const runNext = async () => {
        while (true) {
          const i = idx++;
          if (i >= toFetch.length) return;
          const id = toFetch[i];
          try {
            const [follow, detail] = await Promise.all([
              fetchLatestFollowUpForMilestone(id).catch(() => null),
              (async () => {
                try {
                  const tryPaths = [
                    `api/biography-milestones/milestones/${encodeURIComponent(id)}`,
                    `api/biography-milestones/${encodeURIComponent(id)}`,
                    `api/milestones/${encodeURIComponent(id)}`,
                    `milestones/${encodeURIComponent(id)}`,
                  ];
                  for (const p of tryPaths) {
                    try {
                      const res = await apiFetch(p);
                      if (!res || !res.ok) continue;
                      let json: any = null;
                      try {
                        json = await res.json().catch(() => null);
                      } catch {
                        json = null;
                      }
                      if (!json) continue;
                      const candidate = Array.isArray(json)
                        ? json[0] || null
                        : (json.data ?? json.result ?? json.value ?? json);
                      const obj = Array.isArray(candidate)
                        ? candidate[0]
                        : candidate;
                      if (!obj) continue;
                      const objective =
                        obj.objective ??
                        obj.description ??
                        obj.objectiveText ??
                        obj.goal ??
                        null;
                      const task =
                        obj.task ??
                        obj.seedTask ??
                        obj.question ??
                        obj.aiTask ??
                        null;
                      const description = obj.description ?? null;
                      if (objective || task)
                        return { objective, task, description };
                    } catch (e) {
                      /* ignore candidate error */
                    }
                  }
                } catch (e) {
                  /* ignore */
                }
                return null;
              })(),
            ]);

            const updates: any = {};
            if (follow && follow.aiTask) updates.task = follow.aiTask;
            if (detail) {
              if (detail.objective) updates.objective = detail.objective;
              if (detail.task) updates.task = updates.task || detail.task;
              if (detail.description) updates.description = detail.description;
            }

            if (Object.keys(updates).length) {
              if (!mounted) return;
              try {
                cache.set(id, { ...(cache.get(id) || {}), ...updates });
              } catch (e) {
                /* ignore */
              }
              setLessons((prev: any) =>
                prev.map((m: any) =>
                  String(m.id) === String(id)
                    ? {
                        ...m,
                        objective: m.objective || updates.objective,
                        task: m.task || updates.task,
                      }
                    : m,
                ),
              );
            }
          } catch (e) {
            console.debug("prefetch failed for milestone", id, e);
          }
          // gentle throttle between items
          await new Promise((r) => setTimeout(r, 80));
        }
      };

      for (let i = 0; i < Math.min(concurrency, toFetch.length); i++)
        workers.push(runNext());
      await Promise.allSettled(workers);
    };

    startPrefetch().catch(() => {});

    return () => {
      mounted = false;
    };
  }, [lessons]);

  const submitDialog = async () => {
    if (!dialogMilestone) return;
    if (!dialogResponse.trim()) return;

    const biographyMilestoneId =
      dialogMilestone.id ?? dialogMilestone.milestoneId ?? "";
    const payload: Record<string, any> = {
      biographyMilestoneId:
        (Number.isFinite(Number(biographyMilestoneId)) && Number(biographyMilestoneId) !== 0)
          ? Number(biographyMilestoneId)
          : null,
      conversationId: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      parentTaskAnswerId: null,
      aiTask: null,
      answer: dialogResponse.trim() || null,
      inference: null,
    };

    try {
      // Optimistic UI: capture and apply user's response immediately so submit feels instant
      const userResponseOptimistic = dialogResponse;
      try {
        setDialogResponse("");
      } catch (e) {
        console.debug("clear dialog response failed", e);
      }
      // Do NOT overwrite the original seed task. Only mark milestone completed optimistically.
      setDialogMilestone((prev) =>
        prev
          ? { ...prev, completed: true, completedAt: new Date().toISOString() }
          : prev,
      );
      setLessons((prev) =>
        prev.map((m) =>
          String(m.id) === String(dialogMilestone.id)
            ? { ...m, completed: true }
            : m,
        ),
      );

      // Fire network request in background; don't block UI
      // Fire network request in background; mirror MyTwin flow
      (async () => {
        setDialogLoading(true);
        const answeredFollowUp = dialogMilestone
          ? { ...dialogMilestone }
          : null;
        let pathUsed = "api/biography-milestones/generate-follow-up-task";
        try {
          console.debug('Posting (background) to', pathUsed, payload);
          let res = await apiFetch(pathUsed, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(payload),
          });
          let text = "";
          try {
            text = await res.text();
          } catch (e) {
            text = "";
          }
          let data: any = null;
          try {
            data = text ? JSON.parse(text) : null;
          } catch {
            data = text;
          }

          // If 400 mentioning createTaskAnswerDto, retry wrapped
          const needWrapper =
            !res.ok &&
            res.status === 400 &&
            text &&
            String(text).toLowerCase().includes("createtaskanswerdto");
          if (needWrapper) {
            pathUsed =
              "api/biography-milestones/task-answers (wrapped)";
            try {
              res = await apiFetch(
                "api/biography-milestones/task-answers",
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                  },
                  body: JSON.stringify({ createTaskAnswerDto: payload }),
                },
              );
              text = "";
              try {
                text = await res.text();
              } catch (e) {
                text = "";
              }
              try {
                data = text ? JSON.parse(text) : null;
              } catch {
                data = text;
              }
            } catch (e) {
              console.debug("wrapped retry failed", e);
            }
          }

          // capture raw response
          try {
            setLastApiResponse(data ?? text ?? { status: res?.status });
          } catch (e) {}

          if (!res.ok) {
            const msg =
              (data && (data.message || data.error)) ||
              text ||
              `HTTP ${res?.status}`;
            console.warn("Dialog submit failed", pathUsed, msg);
            // restore optimistic UI
            try {
              setDialogResponse(dialogResponse);
            } catch (e) {}
            try {
              setDialogMilestone(answeredFollowUp);
            } catch (e) {}
            try {
              setLessons((prev) =>
                prev.map((m) =>
                  String(m.id) === String(dialogMilestone.id)
                    ? { ...m, completed: false }
                    : m,
                ),
              );
            } catch (e) {}
            return;
          }

          // parse response
          let answerObj: any = null;
          let aiQuestion: string | undefined;
          const candidates = [
            data,
            data?.data,
            data?.result,
            data?.value,
          ].filter(Boolean);
          for (const c of candidates) {
            if (!c) continue;
            if (c.answer) {
              answerObj = c.answer;
              break;
            }
            if (c.Answer) {
              answerObj = c.Answer;
              break;
            }
            if (
              c.taskAnswerId ||
              c.TaskAnswerId ||
              c.biographyMilestoneId ||
              c.BiographyMilestoneId
            ) {
              answerObj = c;
              break;
            }
            if (c.value && (c.value.answer || c.value.Answer)) {
              answerObj = c.value.answer || c.value.Answer;
              break;
            }
          }
          if (!answerObj && data?.Answer) answerObj = data.Answer;
          if (!answerObj && data?.answer) answerObj = data.answer;
          aiQuestion =
            data?.aiQuestion ??
            data?.AIQuestion ??
            data?.AIquestion ??
            answerObj?.aiTask ??
            answerObj?.AITask ??
            undefined;

          const created = answerObj ?? data ?? null;
          const normalized = created
            ? {
                id:
                  created?.id ??
                  created?.taskAnswerId ??
                  created?.TaskAnswerId ??
                  null,
                biographyMilestoneId:
                  created?.biographyMilestoneId ??
                  created?.BiographyMilestoneId ??
                  payload.biographyMilestoneId,
                aiTask:
                  aiQuestion ?? created?.aiTask ?? created?.AITask ?? null,
                answer: created?.answer ?? created?.Answer ?? null,
                inference: created?.inference ?? null,
                conversationId: created?.conversationId ?? null,
                parentTaskAnswerId: created?.parentTaskAnswerId ?? null,
                raw: created,
              }
            : null;

          const aiText = normalized?.aiTask
            ? String(normalized.aiTask).trim()
            : "";
          const ansText = normalized?.answer
            ? String(normalized.answer).trim()
            : "";
          const lowerAi = aiText.toLowerCase();
          const isUnclear =
            !normalized ||
            !aiText;

          if (isUnclear) {
            try {
              setInlineToastVisible(true);
              setTimeout(() => setInlineToastVisible(false), 2000);
            } catch (e) {
              console.debug("inline toast failed", e);
            }
            // Do NOT overwrite the current seed task when AI generation is unclear — keep the existing task as-is
            return;
          }

          if (normalized) {
            setLastFollowUp(normalized);
          }

          try {
            setLastAnsweredQuestion(
              dialogMilestone?.task ?? dialogMilestone?.question ?? null,
            );
          } catch (e) {}

          const newTaskText =
            aiQuestion ??
            answeredFollowUp?.task ??
            dialogMilestone?.task ??
            dialogMilestone?.question ??
            dialogResponse;
          // Replace seed task with AI follow-up and keep dialog open
          setDialogMilestone((prev) =>
            prev
              ? {
                  ...prev,
                  task: newTaskText,
                  aiTask: newTaskText,
                  completed: false,
                }
              : prev,
          );
          setLessons((prev) =>
            prev.map((m) =>
              String(m.id) === String(dialogMilestone.id)
                ? {
                    ...m,
                    task: newTaskText,
                    aiTask: newTaskText,
                    completed: false,
                  }
                : m,
            ),
          );
        } catch (err) {
          console.error("Dialog background submit failed", err);
          try {
            setDialogMilestone(answeredFollowUp);
          } catch (e) {}
        } finally {
          setDialogLoading(false);
        }
      })();

      // Return immediately to make submit feel instant
      return;
    } catch (err) {
      console.error("Submit milestone response failed", err);
      alert("Network error while submitting response");
    } finally {
      setDialogLoading(false);
    }
  };

  return (
    <div className="w-full mt-1 -mt-2">
      <div className="flex justify-center -mt-2">
        <div className="w-full max-w-5xl flex flex-col items-center">
          <div className="w-full flex flex-col items-center justify-center mb-4">
            <p className="text-xs text-gray-600 mb-2 max-w-xl text-center leading-6">
              Take this short assessment to teach your Twin about your
              personality and preferences — it helps your Twin reflect your
              tone, values, and work style.
            </p>
            <Button
              size="sm"
              className="bg-blue-600 text-white text-xs px-3 py-1 rounded-md"
              onClick={async () => {
                // Try to fetch an authoritative "Personality Test" course from the backend. If unavailable,
                // fall back to the locally assembled course built from lessons so UI remains functional.
                const LOCAL_FALLBACK = {
                  id: "personality-test-course",
                  title: "Personality Test",
                  university: "Anansi Skilling Platform",
                  duration: "Self-paced",
                  price: 0,
                  // Do not include fallback/hardcoded milestones here to avoid showing seeded content.
                  milestones: [],
                };

                try {
                  const COURSE_ID_LOCAL = 44;
                  const tryPaths = [
                    `api/courses/${COURSE_ID_LOCAL}`,
                    `courses/${COURSE_ID_LOCAL}`,
                    `api/courses`,
                    `courses`,
                  ];

                  let found: any = null;
                  for (const p of tryPaths) {
                    try {
                      const res = await apiFetch(p);
                      if (!res || !res.ok) continue;
                      const data = await res.json().catch(() => null);
                      if (!data) continue;

                      if (Array.isArray(data)) {
                        // Find by numeric id, courseId, or title match
                        found = data.find(
                          (c: any) =>
                            Number(c.id) === COURSE_ID_LOCAL ||
                            Number(c.courseId) === COURSE_ID_LOCAL ||
                            /personality test/i.test(
                              String(c.title || c.name || ""),
                            ),
                        );
                        if (found) break;
                      } else if (
                        data &&
                        (Number(data.id) === COURSE_ID_LOCAL ||
                          Number(data.courseId) === COURSE_ID_LOCAL ||
                          /personality test/i.test(
                            String(data.title || data.name || ""),
                          ))
                      ) {
                        found = data;
                        break;
                      }
                    } catch (e) {
                      // continue to next path
                    }
                  }

                  if (found) {
                    const course = {
                      id: String(
                        found.id ?? found.courseId ?? "personality-test-course",
                      ),
                      title: found.title ?? found.name ?? "Personality Test",
                      university:
                        found.university ??
                        found.educationProvider ??
                        "Anansi Skilling Platform",
                      duration: found.duration ?? "Self-paced",
                      price: found.price ?? found.cost ?? 0,
                      milestones: Array.isArray(found.milestones)
                        ? found.milestones.map((m: any, i: number) => ({
                            id: String(
                              m.id ?? m.milestoneId ?? m._id ?? `m-${i}`,
                            ),
                            topic:
                              m.title ||
                              m.topic ||
                              m.name ||
                              m.objective ||
                              m.description ||
                              String(m),
                            ...m,
                          }))
                        : Array.isArray(found.milestoneTitles)
                          ? found.milestoneTitles.map((t: any, i: number) => ({
                              id: `title-${i}`,
                              topic: String(t),
                            }))
                          : lessons.map((l: any) => ({
                              id: l.id,
                              topic: l.title,
                              objective: l.objective,
                              task: l.task,
                            })),
                    };
                    setSelectedCourseDetails(course);
                    setShowCourseDetails(true);
                    return;
                  }
                } catch (err) {
                  console.debug(
                    "Failed to fetch personality course from API",
                    err,
                  );
                }

                // Fallback: use locally assembled course from current lessons but filter generic titles
                const isGeneric = (t: any) => {
                  try {
                    if (!t) return false;
                    const s = String(t).trim();
                    if (/^milestone\s*\d+\b[:\-\s]/i.test(s)) return true;
                    if (/^milestone\s*\d+$/i.test(s)) return true;
                    return false;
                  } catch (e) {
                    return false;
                  }
                };
                const localMilestones = Array.isArray(lessons)
                  ? lessons
                      .map((l: any, i: number) => ({
                        id: String(l.id ?? `local-${i}`),
                        topic: l.title,
                        objective: l.objective,
                        task: l.task,
                      }))
                      .filter((m: any) => !isGeneric(m.topic))
                  : [];
                const fallback = {
                  ...LOCAL_FALLBACK,
                  milestones: localMilestones,
                };
                setSelectedCourseDetails(fallback);
                setShowCourseDetails(true);
              }}
            >
              Start Journey
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 justify-items-center">
            {lessons.map((lesson) => (
              <div key={lesson.id} className="w-full flex justify-center">
                <Card className="w-full max-w-xs h-auto min-h-24 sm:min-h-20 text-center rounded-md shadow-sm overflow-hidden bg-gradient-to-br from-logo-teal/5 to-logo-blue/5 border border-logo-teal/10">
                  <CardContent className="p-2 sm:p-1 flex flex-col justify-between h-full">
                    <div className="text-xs sm:text-[10px] font-normal leading-relaxed break-words whitespace-normal text-gray-900 no-copy">
                      {lesson.title}
                    </div>
                    {lesson.objective ? (
                      <div className="text-[10px] text-gray-600 mt-2 sm:mt-1 line-clamp-3 sm:line-clamp-2 no-copy">
                        {lesson.objective}
                      </div>
                    ) : null}
                    <div className="mt-2 flex justify-center">
                      <Button
                        size="sm"
                        className="text-[10px] px-2 py-0.5 bg-electric-teal text-white hover:bg-electric-teal/90 rounded-sm"
                        onClick={() => openMilestoneDialog(lesson)}
                      >
                        {lesson.completed ? "View" : "Start"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>

          {showCourseDetails && selectedCourseDetails && (
            <div className="w-full max-w-2xl mx-auto -mt-3">
              <Card className="relative">
                <CardContent className="p-3">
                  <button
                    aria-label="Close"
                    type="button"
                    onClick={() => {
                      setShowCourseDetails(false);
                      setSelectedCourseDetails(null);
                    }}
                    className="absolute -top-3 right-3 inline-flex items-center justify-center w-8 h-8 text-sm rounded-full hover:bg-gray-100 font-normal"
                  >
                    ×
                  </button>

                  <div className="mb-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                      {selectedCourseDetails.milestones.map((m: any) => (
                        <div
                          key={m.id}
                          className="p-2 sm:p-1 rounded cursor-pointer text-xs sm:text-[11px] bg-gradient-to-br from-logo-teal/5 to-logo-blue/5 border border-logo-teal/10 hover:bg-gradient-to-br hover:from-logo-teal/10 hover:to-logo-blue/10 transition-colors"
                          onClick={() =>
                            openMilestoneDialog({
                              id: m.id,
                              title: m.topic,
                              objective:
                                m.objective ?? m.description ?? m.objectiveText,
                              task: m.task,
                            })
                          }
                        >
                          <div className="text-xs sm:text-[11px] font-normal break-words whitespace-normal no-copy">
                            {m.topic}
                          </div>
                          {m.objective ? (
                            <div className="text-[10px] text-gray-600 mt-1 line-clamp-3 sm:line-clamp-2 no-copy">
                              {m.objective}
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Milestone detail dialog */}
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setDialogOpen(false);
              setDialogMilestone(null);
            }
          }}
        >
          <DialogContent className="w-full max-h-[90vh] overflow-y-auto sm:max-w-lg md:max-w-2xl lg:max-w-3xl pt-6 sm:pt-8">
            <DialogHeader className="pb-2 sm:pb-3">
              <DialogTitle className="flex items-center space-x-2 no-copy text-base sm:text-lg">
                <span className="font-normal no-copy">
                  {dialogMilestone?.title ?? "Milestone"}
                </span>
              </DialogTitle>
              <DialogDescription>
                <span className="text-xs cv-notice-blink" style={{ color: '#14b8a6' }}>
                  NB: Any information you enter here will be captured and stored as your CV
                </span>
              </DialogDescription>
            </DialogHeader>

            <div className="px-2 sm:px-4 py-2 no-copy">
              <div className="mb-3 no-copy">
                <div className="text-[13px] font-semibold no-copy">Objective</div>
                <div className="text-sm text-gray-700 no-copy">
                  {dialogMilestone?.objective ??
                    dialogMilestone?.description ??
                    dialogMilestone?.objectiveText ??
                    "No objective provided."}
                </div>
              </div>
              <div className="mb-3 no-copy">
                <div className="text-[13px] font-semibold no-copy">Skill Task</div>
                <div className="text-sm text-gray-700 mb-2 no-copy">
                  {dialogMilestone?.aiTask ??
                    dialogMilestone?.task ??
                    "No task provided."}
                </div>
                <div className="relative no-copy">
                  {inlineToastVisible && (
                    <InlineToast
                      message="Kindly give a clearer response"
                      blink
                    />
                  )}
                  <textarea
                    value={dialogResponse}
                    onChange={(e) => setDialogResponse(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        if (!dialogLoading && dialogResponse.trim())
                          submitDialog();
                      }
                    }}
                    className="w-full p-2 border rounded text-sm no-copy"
                    placeholder="Type your response here"
                    rows={4}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setDialogOpen(false);
                    setDialogMilestone(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={() => submitDialog()}
                  disabled={dialogLoading || !dialogResponse.trim()}
                >
                  {dialogLoading ? "Submitting..." : "Submit"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

interface AnalyticsData {
  tasksCompleted: number;
  totalTasks: number;
  twinAccuracy: number;
  weeklyProgress: number;
  timeSpent: string;
  currentStreak?: number;
  focusArea?: string;
  nextGoal?: string;
}

const Milestones = () => {
  const [milestones, setMilestones] = useState<ApiMilestone[]>([]);
  const [loading, setLoading] = useState(false);
  const [showApiMilestones, setShowApiMilestones] = useState(false);
  const [selectedMilestone, setSelectedMilestone] =
    useState<ApiMilestone | null>(null);
  const [responseText, setResponseText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const location = useLocation();
  const targetMilestoneIdRef = useRef<string | null>(null);

  const [lastFollowUp, setLastFollowUp] = useState<any | null>(null);
  const [lastApiResponse, setLastApiResponse] = useState<any | null>(null);

  // Analytics state - fetch real data like Analytics.tsx does
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  // debug UI removed: no debugVisible/debugContent/fetchStatus state

  // IntroCards component: three presentable cards with CTA
  const IntroCards = () => {
    const navigate = useNavigate();

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
        <Card className="shadow-lg hover:shadow-xl transition">
          <CardContent className="p-4 font-sans">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-electric-teal/10 p-2">
                <Users className="h-5 w-5 text-electric-teal" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold mb-1">
                  Why you need your own AI
                </h3>
                <p className="text-xs text-gray-700 leading-7">
                  Capture your preferences and automate routine decisions.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg hover:shadow-xl transition">
          <CardContent className="p-4 font-sans">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-ai-accent/10 p-2">
                <Sparkles className="h-5 w-5 text-ai-accent" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold mb-1">
                  Anansi AI provides the solution
                </h3>
                <p className="text-xs text-gray-700 leading-7">
                  Tailored AI agents that learn from you and boost productivity.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg hover:shadow-xl transition">
          <CardContent className="p-4 flex flex-col justify-between font-sans">
            <div>
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-neural-blue/10 p-2">
                  <Target className="h-5 w-5 text-neural-blue" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold mb-1">
                    Start your personality test
                  </h3>
                  <p className="text-xs text-gray-700 leading-7">
                    Five quick steps to teach your AI who you are — fast and
                    private.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // If navigated with state (via react-router), use location state to pre-select a milestone
  let navStateMilestoneId: string | null = null;
  try {
    // Try to safely read history state if available (react-router exposes via window.history.state)
    const hist = (window as any).history?.state ?? null;
    if (hist && hist.idx !== undefined && hist.state) {
      // react-router stores push state under 'state'
      const s = hist.state as any;
      navStateMilestoneId = s?.milestoneId ?? s?.milestone?.id ?? null;
    }
  } catch (e) {
    // ignore
  }

  const adjustTextareaHeight = (el?: HTMLTextAreaElement | null) => {
    const ta = el || textareaRef.current;
    if (!ta) return;
    ta.style.overflowY = "hidden";
    ta.style.height = "auto";
    // set exact height to content height so it grows per line/sentence
    ta.style.height = `${Math.max(44, ta.scrollHeight + 2)}px`;
  };

  // Dynamically calculate weeks from milestones
  const getTotalWeeks = () => {
    if (milestones.length === 0) return 0;
    return Math.max(...milestones.map(m => m.week || 0));
  };

  const getCurrentWeek = () => {
    if (milestones.length === 0) return 1;
    const firstIncomplete = milestones.find(m => !m.completed);
    return firstIncomplete?.week || (milestones[milestones.length - 1]?.week || 1);
  };

  const totalWeeks = getTotalWeeks();
  const currentWeek = getCurrentWeek();

  console.log("Milestones component mounted/rendered");

  // State for Track Your Progress analytics
  const [analyticsState, setAnalyticsState] = useState<any>(() => {
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);

    const formatDate = (d: Date) => d.toISOString().split("T")[0];

    return {
      startDate: formatDate(thirtyDaysAgo),
      endDate: formatDate(today),
      dailyStreak: null,
      dailyData: [],
      loading: false,
      error: null,
    };
  });

  const [searchQuery, setSearchQuery] = useState("");


  const fetchDailyStreak = async () => {
    if (!analyticsState.startDate || !analyticsState.endDate) {
      setAnalyticsState((prev: any) => ({
        ...prev,
        error: "Start date and end date are required",
      }));
      return;
    }

    setAnalyticsState((prev: any) => ({
      ...prev,
      loading: true,
      error: null,
    }));

    try {
      const convertToISO = (dateStr: string) => {
        const date = new Date(dateStr + "T00:00:00Z");
        return date.toISOString();
      };

      const params = new URLSearchParams({
        startDate: convertToISO(analyticsState.startDate),
        endDate: convertToISO(analyticsState.endDate),
      });

      const response = await apiFetch(`api/Users/count-user-daily-streak?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      console.debug("Daily streak API response:", data);

      let streak = null;
      let dailyData: any[] = [];

      if (typeof data === "number") {
        streak = data;
      } else if (Array.isArray(data)) {
        streak = data.length;

        const dataMap = new Map<string, number>();
        data.forEach((item: any, index: number) => {
          let count = 0;
          if (typeof item === "number") {
            count = item;
          } else if (item?.count !== undefined) {
            count = item.count;
          } else if (item?.activityCount !== undefined) {
            count = item.activityCount;
          } else if (item?.activities !== undefined) {
            count = item.activities;
          } else if (item?.value !== undefined) {
            count = item.value;
          }

          let dateStr = "";
          if (item?.date) {
            dateStr = item.date.split("T")[0];
          } else {
            const startDateObj = new Date(analyticsState.startDate);
            const currentDate = new Date(startDateObj);
            currentDate.setDate(currentDate.getDate() + index);
            dateStr = currentDate.toISOString().split("T")[0];
          }

          dataMap.set(dateStr, count);
        });

        const startDateObj = new Date(analyticsState.startDate);
        const endDateObj = new Date(analyticsState.endDate);
        endDateObj.setHours(23, 59, 59, 999);

        const currentDate = new Date(startDateObj);
        while (currentDate <= endDateObj) {
          const dateStr = currentDate.toISOString().split("T")[0];
          const count = dataMap.get(dateStr) || 0;
          dailyData.push({ date: dateStr, count });
          currentDate.setDate(currentDate.getDate() + 1);
        }
      } else if (data?.streak !== undefined) {
        streak = data.streak;
      } else if (data?.dailyStreak !== undefined) {
        streak = data.dailyStreak;
      } else if (data?.count !== undefined) {
        streak = data.count;
      }

      setAnalyticsState((prev: any) => ({
        ...prev,
        dailyStreak: streak,
        dailyData,
        loading: false,
      }));
    } catch (err) {
      setAnalyticsState((prev: any) => ({
        ...prev,
        error: `Failed to fetch daily streak: ${err instanceof Error ? err.message : "Unknown error"}`,
        loading: false,
        dailyStreak: null,
        dailyData: [],
      }));
    }
  };

  const handleDateChange = (field: "startDate" | "endDate", value: string) => {
    setAnalyticsState((prev: any) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFetch = () => {
    fetchDailyStreak();
  };

  const TrackProgressSection = () => {
    const filteredDailyData = analyticsState.dailyData.filter((day: any) =>
      day.date.includes(searchQuery)
    );

    const displayedData = searchQuery ? filteredDailyData : analyticsState.dailyData.slice(0, 3);

    return (
      <TooltipProvider>
        <div className="space-y-2 sm:space-y-3 max-w-full">
          {/* Header */}
          <div className="mb-4">
            <h1 className="text-xs sm:text-sm font-semibold mb-0.5 bg-gradient-to-r from-electric-teal to-cyber-blue bg-clip-text text-transparent">
              Daily Streak Analytics
            </h1>
            <p className="text-xs text-gray-600 dark:text-gray-400 font-normal">
              Track your activity streak between two dates.
            </p>
          </div>

          {/* About Daily Streak */}
          <Card className="shadow-sm">
            <CardContent className="pt-2 pb-2 px-2 sm:px-4">
              <div className="text-[12px] leading-tight text-foreground/75 space-y-0.5">
                <p className="text-[12px] font-medium text-foreground/90">About Daily Streak</p>
                <p className="text-[12px]">
                  Your daily streak represents the number of consecutive days you've been active within the selected date range.
                </p>
                <p className="text-[12px]">
                  Select a start date and end date, then click "Get Streak" to calculate your activity streak.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Streak Calculator Card */}
          <Card className="shadow-sm">
            <CardHeader className="pb-2 px-2 sm:px-4">
              <CardTitle className="flex items-center gap-2 text-xs sm:text-sm">
                <Calendar className="h-4 w-4 text-electric-teal" />
                Streak Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 px-2 sm:px-4">
              {/* Date Range Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1 text-foreground">
                    Start Date
                  </label>
                  <Input
                    type="date"
                    value={analyticsState.startDate}
                    onChange={(e) => handleDateChange("startDate", e.target.value)}
                    className="w-full text-xs h-9 sm:h-8"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1 text-foreground">
                    End Date
                  </label>
                  <Input
                    type="date"
                    value={analyticsState.endDate}
                    onChange={(e) => handleDateChange("endDate", e.target.value)}
                    className="w-full text-xs h-9 sm:h-8"
                  />
                </div>
              </div>

              {/* Fetch Button */}
              <div className="flex gap-2">
                <Button
                  onClick={handleFetch}
                  disabled={analyticsState.loading}
                  className="bg-electric-teal hover:bg-electric-teal/90 h-9 sm:h-8 text-xs px-3 sm:px-4 flex-1 sm:flex-none"
                >
                  {analyticsState.loading ? "Loading..." : "Get Streak"}
                </Button>
              </div>

              {/* Error Message */}
              {analyticsState.error && (
                <div className="p-2 rounded bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-400">
                  {analyticsState.error}
                </div>
              )}

              {/* Daily Streak Result */}
              {analyticsState.dailyStreak !== null && (
                <div className="p-3 rounded-lg bg-gradient-to-br from-electric-teal/10 to-neural-blue/10 border border-electric-teal/20 text-center">
                  <div className="text-3xl font-bold text-electric-teal mb-1">
                    {analyticsState.dailyStreak}
                  </div>
                  <div className="text-xs text-foreground/70">
                    Day{analyticsState.dailyStreak !== 1 ? "s" : ""} Streak
                  </div>
                  <div className="text-xs text-foreground/60 mt-1">
                    From {analyticsState.startDate} to {analyticsState.endDate}
                  </div>
                </div>
              )}

              {/* Loading State */}
              {analyticsState.loading && (
                <div className="text-center py-4">
                  <div className="inline-block">
                    <div className="animate-spin h-6 w-6 border-2 border-electric-teal border-t-transparent rounded-full"></div>
                  </div>
                  <p className="text-xs text-foreground/70 mt-2">Fetching your daily streak...</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Heatmap */}
          {analyticsState.dailyData.length > 0 && (
            <Card className="shadow-sm">
              <CardHeader className="pb-2 px-2 sm:px-4">
                <CardTitle className="text-xs sm:text-sm">Streak Heatmap</CardTitle>
              </CardHeader>
              <CardContent className="px-2 sm:px-4">
                <div className="overflow-x-auto">
                  <div className="flex gap-0.5 sm:gap-1 min-w-min pb-2">
                    {analyticsState.dailyData.map((day: any, idx: number) => {
                      const maxCount = Math.max(...analyticsState.dailyData.map((d: any) => d.count), 1);
                      const intensity = day.count / maxCount;

                      let bgColor = "bg-gray-100 dark:bg-gray-800";

                      if (intensity === 0) {
                        bgColor = "bg-gray-100 dark:bg-gray-800";
                      } else if (intensity <= 0.2) {
                        bgColor = "bg-blue-200/40 dark:bg-blue-900/30";
                      } else if (intensity <= 0.4) {
                        bgColor = "bg-blue-300/60 dark:bg-blue-800/50";
                      } else if (intensity <= 0.6) {
                        bgColor = "bg-cyan-400/70 dark:bg-cyan-700/60";
                      } else if (intensity <= 0.8) {
                        bgColor = "bg-teal-400/80 dark:bg-teal-600/70";
                      } else {
                        bgColor = "bg-electric-teal/90 dark:bg-electric-teal/80";
                      }

                      return (
                        <Tooltip key={idx}>
                          <TooltipTrigger asChild>
                            <div
                              className={`w-6 h-6 sm:w-8 sm:h-8 rounded-sm flex items-center justify-center transition-all hover:scale-110 hover:shadow-md flex-shrink-0 ${bgColor}`}
                            >
                              <span className="text-xs sm:text-sm font-semibold text-foreground/80">{day.count > 0 ? day.count : ""}</span>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <div className="text-xs space-y-0.5">
                              <div className="font-semibold">{day.date}</div>
                              <div className="text-foreground/80">
                                {day.count} {day.count === 1 ? 'activity' : 'activities'}
                              </div>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex gap-2 sm:gap-3 text-xs sm:text-sm text-foreground/70 flex-wrap">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-sm bg-gray-100 dark:bg-gray-800"></div>
                      <span className="text-xs">None</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-sm bg-blue-200/40 dark:bg-blue-900/30"></div>
                      <span className="text-xs">Low</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-sm bg-cyan-400/70 dark:bg-cyan-700/60"></div>
                      <span className="text-xs">Medium</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-sm bg-electric-teal/90 dark:bg-electric-teal/80"></div>
                      <span className="text-xs">High</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Chart */}
          {analyticsState.dailyData.length > 0 && (
            <Card className="shadow-sm">
              <CardHeader className="pb-2 px-2 sm:px-4">
                <div className="flex flex-col gap-1">
                  <CardTitle className="text-xs sm:text-sm">Streak Trend</CardTitle>
                  <p className="text-xs text-foreground/60">
                    {analyticsState.startDate} to {analyticsState.endDate}
                  </p>
                </div>
              </CardHeader>
              <CardContent className="px-0 sm:px-4 pb-2">
                <div className="w-full h-40 sm:h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analyticsState.dailyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 10 }}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis tick={{ fontSize: 10 }} />
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: "rgba(0, 0, 0, 0.8)",
                          border: "1px solid #14b8a6",
                          fontSize: "12px",
                        }}
                        labelStyle={{ color: "#fff", fontSize: "12px" }}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="#14b8a6"
                        strokeWidth={2}
                        dot={{ fill: "#14b8a6", r: 3 }}
                        activeDot={{ r: 5 }}
                        name="Activity Count"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Daily Data Table */}
          {analyticsState.dailyData.length > 0 && (
            <Card className="shadow-sm">
              <CardHeader className="pb-2 px-2 sm:px-4">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <CardTitle className="text-xs sm:text-sm">Daily Breakdown</CardTitle>
                      <p className="text-xs text-foreground/60">
                        {analyticsState.dailyData.length} days tracked {searchQuery && `(${filteredDailyData.length} matching)`}
                      </p>
                    </div>
                  </div>
                  {analyticsState.dailyData.length > 3 && (
                    <Input
                      type="text"
                      placeholder="Search dates... (e.g., 2025-01)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full text-xs h-9 sm:h-8"
                    />
                  )}
                </div>
              </CardHeader>
              <CardContent className="px-2 sm:px-4">
                <div className="overflow-y-auto max-h-96">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-muted/50 z-10">
                      <tr className="border-b">
                        <th className="text-left py-2 px-2 font-semibold text-foreground/80">Date</th>
                        <th className="text-right py-2 px-2 font-semibold text-foreground/80">Activity Count</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedData.length > 0 ? (
                        displayedData.map((day: any, idx: number) => (
                          <tr key={idx} className="border-b hover:bg-muted/50 transition-colors">
                            <td className="py-2 px-2 text-foreground/90 font-medium">{day.date}</td>
                            <td className="text-right py-2 px-2">
                              <span className="inline-flex items-center justify-center min-w-6 px-2 py-1 rounded-md bg-electric-teal/10 text-electric-teal font-semibold">
                                {day.count}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={2} className="py-4 px-2 text-center text-foreground/60 text-xs">
                            No dates match your search
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                {!searchQuery && analyticsState.dailyData.length > 3 && (
                  <div className="mt-2 text-xs text-foreground/60 text-center">
                    Showing 3 of {analyticsState.dailyData.length} days. Use search to find more.
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </TooltipProvider>
    );
  };

  // Fetch analytics data on mount - replicate Analytics.tsx pattern
  useEffect(() => {
    const fetchAnalytics = async () => {
      setAnalyticsLoading(true);
      setAnalyticsError(null);

      const endpoints = [
        "api/user/analytics",
        "api/analytics",
        "api/progress/stats",
        "api/twin/analytics",
        "api/Users/analytics",
      ];

      for (const endpoint of endpoints) {
        try {
          const response = await apiFetch(endpoint);
          if (response.ok) {
            const data = await response.json();
            console.debug("Analytics API response:", data);

            // Parse the response based on available fields
            const analytics: AnalyticsData = {
              tasksCompleted: data.tasksCompleted || data.completedTasks || 0,
              totalTasks: data.totalTasks || 0,
              twinAccuracy: data.accuracy || data.twinAccuracy || 0,
              weeklyProgress: data.weeklyProgress || 0,
              timeSpent: data.timeSpent || "0 hrs",
              currentStreak: data.currentStreak,
              focusArea: data.focusArea,
              nextGoal: data.nextGoal,
            };

            setAnalyticsData(analytics);
            setAnalyticsLoading(false);
            return;
          }
        } catch (err) {
          console.debug(`Failed to fetch from ${endpoint}:`, err);
          continue;
        }
      }

      // If all endpoints fail, set error but don't crash
      setAnalyticsError("Unable to load analytics data");
      setAnalyticsLoading(false);
    };

    fetchAnalytics();
  }, []);

  // Use API data; no fallback to hard-coded values
  const twinData = analyticsData || {
    tasksCompleted: 0,
    totalTasks: 0,
    twinAccuracy: 0,
    weeklyProgress: 0,
    timeSpent: "0 hrs",
    currentStreak: 0,
    focusArea: "",
    nextGoal: "",
  };

  const COURSE_ID = 44; // Personality Test course id
  const milestonesRef = useRef<ApiMilestone[]>([]);
  // background=true means run silently and do not toggle loading state or clear UI
  const loadAllMilestones = async (background = true) => {
    if (!background) setLoading(true);

    if (
      typeof navigator !== "undefined" &&
      (navigator as any).onLine === false
    ) {
      if (!background) setLoading(false);
      console.debug("Offline: cannot fetch milestones");
      // keep existing milestones displayed when offline to avoid UI blinking
      setShowApiMilestones(false);
      return;
    }

    // Try course-specific endpoints first to ensure we only load Personality Test (course 44)
    const coursePaths = [
      `api/biography-milestones?biographyCourseId=${COURSE_ID}`,
      `biography-milestones?biographyCourseId=${COURSE_ID}`,
      `api/biography-milestones?courseId=${COURSE_ID}`,
      `biography-milestones?courseId=${COURSE_ID}`,
      `api/biography-milestones/course/${COURSE_ID}/milestones`,
      `biography-milestones/course/${COURSE_ID}/milestones`,
      `api/biography-milestones/biography-course/${COURSE_ID}/milestones`,
      `biography-milestones/biography-course/${COURSE_ID}/milestones`,
    ];

    const fallbackPaths = [
      "api/biography-milestones/milestones",
      "biography-milestones/milestones",
      "api/biography-milestones",
      "biography-milestones",
    ];

    let success = false;
    let lastDebug: any = null;

    const allPaths = [...coursePaths, ...fallbackPaths];

    for (const p of allPaths) {
      try {
        console.debug("loadAllMilestones trying", p);
        let res: Response | null = null;
        try {
          res = await apiFetch(p, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
          });
        } catch (e) {
          res = null;
          console.debug("apiFetch threw for", p, e);
        }

        let used = "apiFetch";
        let text = "";
        let data: any = null;

        if (!res) {
          try {
            const rel = "/" + p.replace(/^\/+/, "");
            const r2 = await fetch(rel, {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              credentials: "same-origin",
            });
            res = r2 as any;
            used = "fetch-rel";
          } catch (e) {
            console.debug("fetch-rel failed for", p, e);
          }
        }

        if (res) {
          try {
            text = await res.text();
          } catch (e) {
            text = "";
          }
          try {
            data = text ? JSON.parse(text) : null;
          } catch {
            data = text;
          }
        }

        if (!res || res.status === 599 || !data) {
          try {
            const full = apiUrl(p);
            const r3 = await fetch(full, {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
            });
            res = r3 as any;
            used = "fetch-full";
            try {
              text = await res.text();
            } catch (e) {
              text = "";
            }
            try {
              data = text ? JSON.parse(text) : null;
            } catch {
              data = text;
            }
          } catch (e) {
            console.debug("fetch-full failed for", p, e);
          }
        }

        lastDebug = {
          path: p,
          used,
          status: res ? res.status : "no-response",
          text: String(text).slice(0, 200),
        };
        try {
          setLastApiResponse(
            data ?? text ?? (res ? { status: res.status } : null),
          );
        } catch (e) {}

        if (!res || !res.ok) {
          console.debug("loadAllMilestones non-ok", p, res && res.status, data);
          continue;
        }

        let arr: any[] = [];
        if (Array.isArray(data)) arr = data;
        else if (Array.isArray(data?.items)) arr = data.items;
        else if (Array.isArray(data?.data)) arr = data.data;
        else if (Array.isArray(data?.taskAnswers)) arr = data.taskAnswers;
        else if (Array.isArray(data?.milestones)) arr = data.milestones;

        if (!arr || arr.length === 0) {
          console.debug("loadAllMilestones found no array in", p, data);
          continue;
        }

        // If we used a course-specific path, filter strictly by course id when possible
        const courseFiltered = arr.filter((it: any) => {
          try {
            if (it == null) return false;
            if (
              it?.biographyCourseId &&
              Number(it.biographyCourseId) === COURSE_ID
            )
              return true;
            if (it?.courseId && Number(it.courseId) === COURSE_ID) return true;
            if (it?.milestoneSetId && Number(it.milestoneSetId) === COURSE_ID)
              return true;
            if (
              it?.course &&
              (Number(it.course?.id) === COURSE_ID ||
                Number(it.course?.courseId) === COURSE_ID)
            )
              return true;
            return true; // if no course info present, allow and rely on path selection
          } catch (e) {
            return false;
          }
        });

        // Remove generic seeded titles like "Milestone 1: ..." which shouldn't come from DB
        const isGenericMilestoneTitle = (t: any) => {
          if (!t) return false;
          try {
            const s = String(t).trim();
            // matches 'Milestone 1: ...' or 'Milestone 2' at start
            if (/^milestone\s*\d+\b[:\-\s]/i.test(s)) return true;
            // also catch titles that are exactly 'Milestone 1' etc
            if (/^milestone\s*\d+$/i.test(s)) return true;
            return false;
          } catch (e) {
            return false;
          }
        };

        const finalArr = (courseFiltered.length ? courseFiltered : arr).filter(
          (it: any) => {
            const title = it?.title ?? it?.topic ?? it?.name ?? "";
            return !isGenericMilestoneTitle(title);
          },
        );

        const mapped: ApiMilestone[] = finalArr.map((item: any, i: number) => ({
          id: String(item?.id ?? item?.milestoneId ?? i),
          week: Number(item?.week ?? item?.weekNumber ?? i + 1) || i + 1,
          topic: item?.title ?? item?.topic ?? item?.name ?? String(i + 1),
          objective: item?.objective ?? item?.description ?? "",
          task: item?.task ?? item?.tasks ?? item?.taskDescription ?? "",
          phase:
            (item?.phase as "autobiography" | "biography") ?? "autobiography",
          completed: Boolean(item?.completed ?? false),
          completedAt: item?.completedAt,
          progress: Number(item?.progress ?? 0),
        }));

        mapped.sort((a, b) => (a.week || 0) - (b.week || 0));

        // Only update UI state if mapped data changed to avoid flicker
        try {
          const mappedJson = JSON.stringify(mapped);
          const currentJson = JSON.stringify(milestonesRef.current || []);
          if (mappedJson !== currentJson) {
            setMilestones(mapped);
            milestonesRef.current = mapped;
            setShowApiMilestones(true);
            setSelectedMilestone((prev) => prev ?? mapped[0]);
          } else {
            // no change, keep existing UI silently
            console.debug(
              "loadAllMilestones: no changes detected, skipping setMilestones",
            );
          }
        } catch (e) {
          // fallback to setting state if comparison fails
          setMilestones(mapped);
          milestonesRef.current = mapped;
          setShowApiMilestones(true);
          setSelectedMilestone((prev) => prev ?? mapped[0]);
        }

        success = true;
        break;
      } catch (err) {
        console.debug("loadAllMilestones attempt failed for", p, err);
        continue;
      }
    }

    if (!success) {
      console.debug(
        "loadAllMilestones: no milestones found from tried endpoints",
      );
      // keep existing milestones to avoid flicker; indicate no API-driven milestones
      setShowApiMilestones(false);
    }

    if (!background) setLoading(false);
  };

  useEffect(() => {
    setShowApiMilestones(false);
    // capture navigation state if provided
    try {
      const s: any = (location && (location as any).state) || null;
      if (s && (s.milestoneId || s.milestone)) {
        targetMilestoneIdRef.current =
          s.milestoneId ??
          (s.milestone && (s.milestone.id ?? s.milestone.milestoneId));
      }
    } catch (e) {
      // ignore
    }
  }, [location]);

  // On mount, load milestones from server so UI is DB-driven
  useEffect(() => {
    (async () => {
      try {
        // run initial fetch in background so UI is not blocked or flickering
        loadAllMilestones(true).catch((e) => {
          console.debug("background loadAllMilestones failed on mount", e);
        });
      } catch (e) {
        console.debug("loadAllMilestones failed on mount", e);
      }
    })();
  }, []);

  // keep ref up to date so comparisons are accurate
  useEffect(() => {
    milestonesRef.current = milestones;
  }, [milestones]);

  // Recalculate textarea height whenever width mode or content changes
  useEffect(() => {
    // slight delay to allow layout to update when width changes
    const t = setTimeout(() => adjustTextareaHeight(), 50);
    return () => clearTimeout(t);
  }, [responseText]);

  const getIconForWeek = (week: number) => {
    const iconMap = {
      1: Users,
      2: BookOpen,
      3: Zap,
      4: MessageSquare,
      5: Zap,
      6: Sparkles,
      7: Users,
      8: Award,
      9: Crown,
    };
    return iconMap[week as keyof typeof iconMap] || Target;
  };

  const getColorForWeek = (week: number) => {
    const colorMap = {
      1: "from-blue-500 to-cyan-500",
      2: "from-green-500 to-emerald-500",
      3: "from-purple-500 to-pink-500",
      4: "from-orange-500 to-red-500",
      5: "from-indigo-500 to-blue-500",
      6: "from-cyan-500 to-blue-500",
      7: "from-green-500 to-teal-500",
      8: "from-purple-500 to-indigo-500",
      9: "from-yellow-500 to-orange-500",
    };
    return (
      colorMap[week as keyof typeof colorMap] || "from-gray-500 to-gray-600"
    );
  };

  // activeMilestones is only from API now
  const activeMilestones =
    showApiMilestones && milestones.length > 0 ? milestones : [];
  const currentMilestone =
    selectedMilestone ||
    activeMilestones.find((m) => m.week === currentWeek) ||
    activeMilestones[0] ||
    null;
  const completedWeeks = activeMilestones.filter((m) => m.completed).length;
  const progressPercentage = (completedWeeks / totalWeeks) * 100;

  const analytics = {
    tasksCompleted: twinData.tasksCompleted,
    totalTasks: twinData.totalTasks,
    twinAccuracy: twinData.twinAccuracy,
    weeklyProgress: twinData.weeklyProgress,
    streakDays: twinData.currentStreak,
    timeSpent: twinData.timeSpent,
    focusArea: twinData.focusArea,
    insights: twinData.nextGoal,
  };

  const handleSubmitResponse = async () => {
    if (!currentMilestone) {
      alert("Select a milestone before submitting your response.");
      return;
    }

    const biographyMilestoneId = currentMilestone.id ?? "";

    const payload: Record<string, any> = {
      biographyMilestoneId:
        (Number.isFinite(Number(biographyMilestoneId)) && Number(biographyMilestoneId) !== 0)
          ? Number(biographyMilestoneId)
          : null,
      conversationId: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      parentTaskAnswerId: null,
      aiTask: null,
      answer: responseText.trim() || null,
      inference: null,
    };

    // Debug: log payload to console as JSON to ensure values are visible
    console.log("Follow-up payload (json):", JSON.stringify(payload));

    // Optimistic UI: apply user's response immediately so submit feels instant
    const userResponseOptimistic = responseText;
    try {
      setResponseText("");
    } catch (e) {
      console.debug("clear response failed", e);
    }
    if (currentMilestone) {
      const optimisticText = userResponseOptimistic;
      // Do not overwrite the seed task; only mark completed optimistically
      setMilestones((prev) =>
        prev.map((m) =>
          String(m.id) === String(currentMilestone.id)
            ? { ...m, completed: true, completedAt: new Date().toISOString() }
            : m,
        ),
      );
      setSelectedMilestone((prev) =>
        prev
          ? { ...prev, completed: true, completedAt: new Date().toISOString() }
          : prev,
      );
    }

    setLoading(true);
    try {
      let pathUsed = "api/biography-milestones/generate-follow-up-task";
      let res = await apiFetch(pathUsed, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      let text = "";
      try {
        text = await res.text();
      } catch (e) {
        text = "";
      }
      let data: any = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }

      const needWrapper =
        !res.ok &&
        res.status === 400 &&
        text &&
        String(text).toLowerCase().includes("createtaskanswerdto");
      if (needWrapper) {
        pathUsed = "api/biography-milestones/task-answers (wrapped)";
        try {
          res = await apiFetch(
            "api/biography-milestones/task-answers",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify({ createTaskAnswerDto: payload }),
            },
          );
          text = "";
          try {
            text = await res.text();
          } catch (e) {
            text = "";
          }
          try {
            data = text ? JSON.parse(text) : null;
          } catch {
            data = text;
          }
        } catch (e) {
          console.debug("wrapped retry failed", e);
        }
      }

      // capture raw response
      try {
        setLastApiResponse(data ?? text ?? { status: res?.status });
      } catch (e) {}

      if (!res.ok) {
        const msg =
          (data && (data.message || data.error)) ||
          text ||
          `HTTP ${res?.status}`;
        console.warn("Failed to create follow-up task:", msg);
        alert("Failed to create follow-up task: " + msg);
        setLoading(false);
        return;
      }

      let answerObj: any = null;
      let aiQuestion: string | undefined;
      const candidates = [data, data?.data, data?.result, data?.value].filter(
        Boolean,
      );
      for (const c of candidates) {
        if (!c) continue;
        if (c.answer) {
          answerObj = c.answer;
          break;
        }
        if (c.Answer) {
          answerObj = c.Answer;
          break;
        }
        if (
          c.taskAnswerId ||
          c.TaskAnswerId ||
          c.biographyMilestoneId ||
          c.BiographyMilestoneId
        ) {
          answerObj = c;
          break;
        }
        if (c.value && (c.value.answer || c.value.Answer)) {
          answerObj = c.value.answer || c.value.Answer;
          break;
        }
      }
      if (!answerObj && data?.Answer) answerObj = data.Answer;
      if (!answerObj && data?.answer) answerObj = data.answer;
      aiQuestion =
        data?.aiQuestion ??
        data?.AIQuestion ??
        data?.aiQuestion ??
        answerObj?.aiTask ??
        answerObj?.AITask ??
        undefined;

      const created = answerObj ?? data ?? null;
      const normalized = created
        ? {
            id:
              created?.id ??
              created?.taskAnswerId ??
              created?.TaskAnswerId ??
              null,
            biographyMilestoneId:
              created?.biographyMilestoneId ??
              created?.BiographyMilestoneId ??
              biographyMilestoneId,
            aiTask: (() => {
              const candidate = aiQuestion ?? created?.aiTask ?? created?.AITask ?? null;
              if (!candidate) return null;
              const s = String(candidate).trim();
              const isInternal = /(^|\W)follow[_-]up[_-]task[\w\.\-:]*($|\W)/i.test(s) || (/^[\w\.\-:]+$/.test(s) && !/\s/.test(s) && /[\.:]/.test(s));
              if (isInternal) return null;
              return s;
            })(),
            answer: created?.answer ?? created?.Answer ?? null,
            inference: created?.inference ?? null,
            conversationId: created?.conversationId ?? null,
            parentTaskAnswerId: created?.parentTaskAnswerId ?? null,
            raw: created,
          }
        : null;

      const aiText = normalized?.aiTask ? String(normalized.aiTask).trim() : "";
      const ansText = normalized?.answer
        ? String(normalized.answer).trim()
        : "";
      const lowerAi = aiText.toLowerCase();
      const isUnclear =
        !normalized ||
        !aiText;

      try {
        setResponseText("");
      } catch (e) {
        console.debug("clear response failed", e);
      }

      if (isUnclear) {
        try {
          toast({
            title: "Good effort! Can you add a little more detail?",
            blink: true,
            duration: 3000,
          });
        } catch (e) {
          console.debug("toast", e);
        }
        // AI generation unclear ��� do not overwrite the existing milestone task. Keep current task as-is.
        setLoading(false);
        return;
      }

      if (normalized) {
        setLastFollowUp(normalized);
      }

      try {
        setLastAnsweredQuestion(
          currentMilestone?.task ?? currentMilestone?.question ?? null,
        );
      } catch (e) {}

      // Replace the current task with the AI question and mark NOT completed so the cycle continues
      if (currentMilestone) {
        const replacementTask =
          normalized?.aiTask ??
          currentMilestone.task ??
          currentMilestone.question ??
          "";
        setMilestones((prev) =>
          prev.map((m) =>
            String(m.id) === String(currentMilestone.id)
              ? {
                  ...m,
                  task: replacementTask,
                  aiTask: replacementTask,
                  completed: false,
                  completedAt: undefined,
                }
              : m,
          ),
        );
        setSelectedMilestone((prev) =>
          prev
            ? {
                ...prev,
                task: replacementTask,
                aiTask: replacementTask,
                completed: false,
                completedAt: undefined,
              }
            : prev,
        );
      }
    } catch (err) {
      console.error("Submit error:", err);
      alert("Network error while creating follow-up task.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2 sm:space-y-3 lg:space-y-4 max-w-full mobile-scroll-safe">
      {/* Personality Course block inserted to replace the CTA link; wide full-page UI */}
      <PersonalityCourseBlock
        milestones={milestones}
        showApiMilestones={showApiMilestones}
        setLastApiResponse={setLastApiResponse}
        setLastFollowUp={setLastFollowUp}
      />


      {/* Track Your Progress */}
      <TrackProgressSection />
    </div>
  );
};

export default Milestones;
