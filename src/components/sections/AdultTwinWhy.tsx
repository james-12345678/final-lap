import { Card, CardContent } from "@/components/ui/card";
import { Award, TrendingUp, UserCheck } from "lucide-react";

const AdultTwinWhy = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-lg sm:text-xl font-bold mb-4">
            What You Get
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <CardContent className="p-10 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 mb-8">
                <Award className="h-10 w-10 text-logo-blue" />
              </div>
              <h3 className="text-sm sm:text-base font-black mb-4 font-sans bg-gradient-to-r from-logo-teal to-logo-blue bg-clip-text text-transparent">Living CV</h3>
              <p className="text-muted-foreground text-xs leading-tight">
                Your GitHub for all industries. Showcase your skills, projects, and achievements in a digital portfolio that employers can explore and understand who you really are.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <CardContent className="p-10 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-cyber-blue/20 to-cyber-blue/40 mb-8">
                <TrendingUp className="h-10 w-10 text-cyber-blue" />
              </div>
              <h3 className="text-sm sm:text-base font-black mb-4 font-sans bg-gradient-to-r from-cyber-blue to-ai-accent bg-clip-text text-transparent">Experience</h3>
              <p className="text-muted-foreground text-xs leading-tight">
                Internship and attachment simulation programs. Practice real-world scenarios and build experience before entering the job market with confidence.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <CardContent className="p-10 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-ai-accent/20 to-ai-accent/40 mb-8">
                <UserCheck className="h-10 w-10 text-ai-accent" />
              </div>
              <h3 className="text-sm sm:text-base font-black mb-4 font-sans bg-gradient-to-r from-ai-accent to-logo-teal bg-clip-text text-transparent">Learn & Gain Skills</h3>
              <p className="text-muted-foreground text-xs leading-tight">
                Use our AI tool just like you use ChatGPT to complete real tasks. Learn by doing and build the practical skills employers are looking for.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default AdultTwinWhy;
