import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, BookOpen, Briefcase, Users } from "lucide-react";

const AdultTwinCourseDisciplines = () => {
  const courseCategories = [
    {
      title: "Business & Management",
      icon: Briefcase,
      color: "logo-blue",
      courses: [
        "Business Administration / Management",
        "Project Management",
        "Human Resource Management",
        "Marketing & Advertising",
        "Entrepreneurship"
      ]
    },
    {
      title: "Social Sciences & Policy",
      icon: Users,
      color: "cyber-blue",
      courses: [
        "Political Science / International Relations",
        "Sociology / Development Studies",
        "Public Policy & Governance",
        "Criminology & Peace Studies",
        "Law"
      ]
    },
    {
      title: "Media, Communications & Arts",
      icon: BookOpen,
      color: "ai-accent",
      courses: [
        "Journalism",
        "Public Relations",
        "Creative Writing / Literature",
        "Media & Cultural Studies"
      ]
    },
    {
      title: "Education & Development",
      icon: CheckCircle,
      color: "logo-teal",
      courses: [
        "Curriculum Studies / Instructional Design",
        "Educational Leadership & Management",
        "Adult & Community Education",
        "Agribusiness / Agricultural Economics",
        "Environmental Studies / Climate Policy"
      ]
    }
  ];

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-4">
            Course Disciplines Available
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Access specialized training modules once logged in to your Twin dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {courseCategories.map((category, idx) => {
            const IconComponent = category.icon;
            const colorClass = category.color;
            
            return (
              <Card key={idx} className={`border-2 border-${colorClass}/20 shadow-lg hover:shadow-xl transition-all duration-300`}>
                <CardContent className="p-6">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-${colorClass}/20 to-${colorClass}/40 mb-6`}>
                    <IconComponent className={`h-8 w-8 text-${colorClass}`} />
                  </div>
                  <h3 className="text-sm font-bold mb-4">{category.title}</h3>
                  <div className="space-y-2">
                    {category.courses.map((course, courseIdx) => (
                      <div key={courseIdx} className="flex items-start gap-2">
                        <CheckCircle className={`h-4 w-4 text-${colorClass} flex-shrink-0 mt-0.5`} />
                        <span className="text-xs leading-tight">{course}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AdultTwinCourseDisciplines;
