import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Footer from "@/components/Footer";
import BackButton from "@/components/BackButton";
import {
  Building2,
  Users,
  Shield,
  Target,
  CheckCircle,
  ArrowRight,
  Cpu,
  Network,
  Lock,
  TrendingUp,
  Clock,
  BookOpen,
  UserCheck,
  Zap,
  Mail,
  Copy,
} from "lucide-react";

const ProfessionalTwin = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="container mx-auto px-4 pt-6">
        <BackButton fallbackPath="/" />
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-cyber-blue/8 via-logo-blue/5 to-logo-teal/6" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,theme(colors.border)_1px,transparent_1px),linear-gradient(to_bottom,theme(colors.border)_1px,transparent_1px)] bg-[size:6rem_4rem] opacity-20" />

        <div className="container relative mx-auto px-4">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center rounded-full border bg-background/60 px-4 py-2 text-sm font-medium text-foreground/80 backdrop-blur-sm mb-8">
              <Building2 className="mr-2 h-5 w-5 text-cyber-blue" />
              Professional Twin
            </div>

            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight mb-8">
              <span className="bg-gradient-to-br from-cyber-blue to-logo-blue bg-clip-text text-transparent">
                Professionals.
              </span>
              <br />
              <span className="text-foreground">Career Powered by Your Digital Twin.</span>
            </h1>

            <p className="mx-auto max-w-3xl text-xs sm:text-sm text-muted-foreground mb-8 leading-relaxed">
              Your AI Twin becomes your competitive advantage—providing objective performance data, closing skill gaps, and giving you complete ownership of your career narrative.
            </p>

            <div className="flex flex-col items-center gap-4">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-cyber-blue to-logo-blue hover:from-cyber-blue/90 hover:to-logo-blue/90 text-white border-none px-10 py-7 text-sm sm:text-base lg:text-lg font-bold shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300"
              >
                <Link to="/enterprise-waiting-list">
                  Deploy Twin
                  <ArrowRight className="ml-3 h-6 w-6" />
                </Link>
              </Button>

            </div>
          </div>
        </div>
      </section>

      {/* Key Pillars */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-4">
              Your Competitive Edge
            </h2>
            <p className="text-sm text-muted-foreground max-w-3xl mx-auto">
              Three pillars that transform how you advance your career and negotiate your worth.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-10 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-cyber-blue/20 to-cyber-blue/40 mb-8">
                  <TrendingUp className="h-10 w-10 text-cyber-blue" />
                </div>
                <h3 className="text-sm font-bold mb-4">
                  Irrefutable Promotion Proof
                </h3>
                <p className="text-muted-foreground text-xs">
                  The Personalized AI generates an objective Promotion Readiness Score, providing quantifiable, auditable data to defend your value in performance reviews and salary negotiations against subjective bias.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-10 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 mb-8">
                  <Zap className="h-10 w-10 text-logo-blue" />
                </div>
                <h3 className="text-sm font-bold mb-4">
                  Surgical Skill Gap Closure
                </h3>
                <p className="text-muted-foreground text-xs">
                  Instead of generic training, the AI benchmarks your competence data against the "Best of the Best" to identify and close micro-specific skill deficits, ensuring your upskilling investment results in immediate, high-impact performance gains.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-10 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-teal/20 to-logo-teal/40 mb-8">
                  <Lock className="h-10 w-10 text-logo-teal" />
                </div>
                <h3 className="text-sm font-bold mb-4">Career Data Sovereignty</h3>
                <p className="text-muted-foreground text-xs">
                  You own the private key to your Digital Twin. This provides a secure, portable, and verifiable audit trail of your competence, allowing you to grant trusted recruiters read-only access for secure, accelerated career transitions without relying on former employers.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Powers Your Career */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-4">
              How Your Twin Powers Your Career
            </h2>
            <p className="text-xs text-muted-foreground max-w-3xl mx-auto">
              From hiring negotiation to promotion readiness, your Digital Twin becomes your career partner.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            <Card className="border-0 bg-background shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-start space-x-4">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-cyber-blue/20 to-cyber-blue/40 flex-shrink-0">
                    <UserCheck className="h-6 w-6 text-cyber-blue" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold mb-2">
                      Objective Performance Data
                    </h3>
                    <p className="text-muted-foreground text-xs">
                      Generate a Promotion Readiness Score backed by verifiable competence data.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-background shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-start space-x-4">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 flex-shrink-0">
                    <Target className="h-6 w-6 text-logo-blue" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold mb-2">
                      Benchmark Against the Best
                    </h3>
                    <p className="text-muted-foreground text-xs">
                      Identify skill gaps by comparing your competence against industry leaders and top performers.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-background shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-start space-x-4">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-logo-teal/20 to-logo-teal/40 flex-shrink-0">
                    <Lock className="h-6 w-6 text-logo-teal" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold mb-2">
                      Own Your Career Data
                    </h3>
                    <p className="text-muted-foreground text-xs">
                      You hold the private key. Share read-only access with recruiters or employers on your terms.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-background shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-start space-x-4">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-ai-accent/20 to-ai-accent/40 flex-shrink-0">
                    <TrendingUp className="h-6 w-6 text-ai-accent" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold mb-2">
                      Accelerated Growth
                    </h3>
                    <p className="text-muted-foreground text-xs">
                      Get targeted guidance on closing skill gaps for immediate, measurable performance improvements.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Getting Started */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-4">
              Deploy Your Twin in Four Steps
            </h2>
            <p className="text-xs text-muted-foreground max-w-3xl mx-auto">
              From credential to career acceleration, your path is clear and secure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-6xl mx-auto">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-cyber-blue to-logo-blue text-white mb-6">
                <span className="text-sm font-bold">1</span>
              </div>
              <h3 className="text-xs font-bold mb-3">Verify Your Credentials</h3>
              <p className="text-muted-foreground text-xs">
                Connect your verified skills and competencies to create your credentials foundation.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-logo-blue to-logo-teal text-white mb-6">
                <span className="text-sm font-bold">2</span>
              </div>
              <h3 className="text-xs font-bold mb-3">Train Your Twin</h3>
              <p className="text-muted-foreground text-xs">
                Feed your Twin with performance data, achievements, and competency evidence.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-logo-teal to-ai-accent text-white mb-6">
                <span className="text-sm font-bold">3</span>
              </div>
              <h3 className="text-xs font-bold mb-3">Generate Insights</h3>
              <p className="text-muted-foreground text-xs">
                Receive your Promotion Readiness Score and targeted skill gap analysis.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-ai-accent to-cyber-blue text-white mb-6">
                <span className="text-sm font-bold">4</span>
              </div>
              <h3 className="text-xs font-bold mb-3">Advance Your Career</h3>
              <p className="text-muted-foreground text-xs">
                Share your Twin data with recruiters or employers to accelerate negotiations and growth.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Career Benefits */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-4">
              Transform Your Career Narrative
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            <div className="p-6 rounded-lg bg-background border shadow-lg">
              <UserCheck className="h-8 w-8 text-cyber-blue mb-4" />
              <h3 className="text-sm font-bold mb-2">Defend Your Value</h3>
              <p className="text-xs text-muted-foreground">
                Use objective, auditable data to challenge subjective bias in performance reviews and salary negotiations.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-background border shadow-lg">
              <Target className="h-8 w-8 text-logo-blue mb-4" />
              <h3 className="text-sm font-bold mb-2">Precision Upskilling</h3>
              <p className="text-xs text-muted-foreground">
                Stop wasting time on generic training. Close only the skills that matter for your next role.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-background border shadow-lg">
              <Lock className="h-8 w-8 text-logo-teal mb-4" />
              <h3 className="text-sm font-bold mb-2">Career Autonomy</h3>
              <p className="text-xs text-muted-foreground">
                You own your career data. Share it on your terms with no dependency on past employers.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-background border shadow-lg">
              <TrendingUp className="h-8 w-8 text-ai-accent mb-4" />
              <h3 className="text-sm font-bold mb-2">Accelerated Growth</h3>
              <p className="text-xs text-muted-foreground">
                Immediate, high-impact performance gains from targeted skill development.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-background border shadow-lg">
              <Clock className="h-8 w-8 text-cyber-blue mb-4" />
              <h3 className="text-sm font-bold mb-2">Faster Transitions</h3>
              <p className="text-xs text-muted-foreground">
                Accelerate hiring negotiations with secure, verifiable competence proof.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-background border shadow-lg">
              <BookOpen className="h-8 w-8 text-logo-blue mb-4" />
              <h3 className="text-sm font-bold mb-2">Portable Credentials</h3>
              <p className="text-xs text-muted-foreground">
                Your Digital Twin travels with you—a permanent, verifiable record of your competence.
              </p>
            </div>
          </div>
        </div>
      </section>


      <Footer />
    </div>
  );
};

export default ProfessionalTwin;
