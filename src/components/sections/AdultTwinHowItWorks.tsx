import { Cpu, Target } from "lucide-react";

const AdultTwinHowItWorks = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-4">
            How It Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-blue to-cyber-blue text-white mb-8">
              <Cpu className="h-10 w-10" />
            </div>
            <h3 className="text-base font-bold mb-2">
              1. Create Your Living CV
            </h3>
            <p className="text-muted-foreground text-xs leading-tight">
              Build your digital portfolio. Showcase your skills, projects, and achievements in one place. Your Living CV becomes your professional presence online.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-cyber-blue to-ai-accent text-white mb-8">
              <Cpu className="h-10 w-10" />
            </div>
            <h3 className="text-base font-bold mb-2">2. Gain Experience</h3>
            <p className="text-muted-foreground text-xs leading-tight">
              Complete internship simulations and real tasks using our AI tool. Learn by doing and build the practical experience employers value.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-ai-accent to-logo-teal text-white mb-8">
              <Target className="h-10 w-10" />
            </div>
            <h3 className="text-base font-bold mb-2">
              3. Launch Your Career
            </h3>
            <p className="text-muted-foreground text-xs leading-tight">
              Stand out to employers with your documented skills and real experience. Your Living CV and portfolio make you globally recognized.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdultTwinHowItWorks;
