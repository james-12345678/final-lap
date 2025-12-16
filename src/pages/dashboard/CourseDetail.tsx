import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ArrowLeft,
  Clock,
  Users,
  Star,
  PlayCircle,
  CheckCircle,
  DollarSign,
  Lock,
  Loader2,
} from "lucide-react";
import PaymentForm from "@/components/PaymentForm";
import { useCourses } from "@/hooks/use-courses";

const CourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { courses, loading } = useCourses();
  const [showPayment, setShowPayment] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");

  // Find the current course from the loaded courses
  const currentCourse = courses.find(
    course =>
      String(course.id) === String(courseId) ||
      String(course.adultCourseId) === String(courseId)
  );

  // Determine if this is a personality test course
  const isPersonalityTest = String(courseId).toLowerCase().includes('personality');

  // Use real course data or fallback to minimal default
  const courseData = currentCourse || {
    id: courseId,
    title: 'Course',
    description: 'Loading course information...',
    level: 'Beginner' as const,
    duration: 'Self-paced',
    rating: 0,
    progress: 0,
    price: 0,
    isUnlocked: false,
  };

  const handleStartContinue = () => {
    // Check if user has paid for this course
    if (!courseData.isUnlocked) {
      setShowPayment(true);
      return;
    }

    navigate(`/train-your-twin-app/courses/${courseId}/content`);
  };

  const handlePaymentSubmit = () => {
    if (courseData.price && courseData.price > 0 && !selectedPaymentMethod) {
      alert('Please select a payment method');
      return;
    }
    console.log(`Processing enrollment for: ${courseData.title}`, {
      method: selectedPaymentMethod,
      amount: courseData.price
    });
    alert(`${courseData.price && courseData.price > 0 ? 'Payment processed successfully! Course unlocked.' : 'Enrolled successfully!'}`);
    setShowPayment(false);
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto p-4 flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-logo-teal" />
          <p className="text-sm text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (!currentCourse) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <Button
          variant="ghost"
          onClick={() => navigate("/train-your-twin-app/courses")}
          className="mb-4 text-sm"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Courses
        </Button>
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-orange-600" />
              <div>
                <h3 className="font-semibold text-sm text-orange-900">Course Not Found</h3>
                <p className="text-xs text-orange-800 mt-1">
                  The course you're looking for could not be found.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={() => navigate("/train-your-twin-app/courses")}
        className="mb-4 text-sm"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Courses
      </Button>

      {/* Course Info */}
      <Card className={`mb-4 ${!courseData.isUnlocked ? 'border-orange-200 bg-orange-50' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h1 className="text-base font-bold">{courseData.title}</h1>
            {!courseData.isUnlocked && (
              <div className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1">
                <Lock className="h-3 w-3" />
                Locked
              </div>
            )}
          </div>
          <p className="text-xs text-gray-600 mb-3">{courseData.description}</p>

          <div className="flex gap-4 mb-3 text-xs text-gray-600">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {courseData.duration}
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {courseData.students.toLocaleString()}
            </div>
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              {courseData.rating}
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <Badge>{courseData.level}</Badge>
            <Badge variant="outline">Computer Science</Badge>
            <Badge variant="outline">Technology & Engineering</Badge>
          </div>

          {/* Progress */}
          {courseData.progress && courseData.progress > 0 && courseData.isUnlocked && (
            <div className="mb-4">
              <div className="flex justify-between mb-1 text-xs">
                <span>Course Progress</span>
                <span>{courseData.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${courseData.progress}%` }}
                />
              </div>
            </div>
          )}

          {!courseData.isUnlocked ? (
            <Button
              onClick={() => setShowPayment(true)}
              className="w-full mb-4 bg-orange-600 hover:bg-orange-700"
            >
              <Lock className="h-4 w-4 mr-2" />
              Unlock Course - KSh {courseData.price || 0}
            </Button>
          ) : (
            <Button
              onClick={handleStartContinue}
              className="w-full mb-4"
            >
              <PlayCircle className="h-4 w-4 mr-2" />
              {courseData.progress && courseData.progress > 0 ? "Continue Course" : "Start Course"}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Locked Message */}
      {!courseData.isUnlocked && (
        <Card className="mb-4 bg-orange-50 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Lock className="h-5 w-5 text-orange-600" />
              <div>
                <h3 className="font-semibold text-sm text-orange-900">This course is locked</h3>
                <p className="text-xs text-orange-800 mt-1">
                  Purchase this course to unlock all modules and start learning.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment */}
      {showPayment && (
        <Card>
          <CardContent className="p-4">
            {courseData.price && courseData.price > 0 ? (
              <>
                <h3 className="font-semibold mb-3 text-xs flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Unlock Course - KSh {courseData.price}
                </h3>
                <PaymentForm
                  courseTitle={courseData.title}
                  amount={courseData.price}
                  courseId={courseId || ''}
                  onCancel={() => setShowPayment(false)}
                />
              </>
            ) : (
              <div className="space-y-3">
                <h3 className="font-semibold text-xs">This course is free</h3>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowPayment(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      setShowPayment(false);
                      navigate(`/train-your-twin-app/courses/${courseId}`);
                    }}
                    className="flex-1"
                  >
                    Enroll for free
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CourseDetail;
