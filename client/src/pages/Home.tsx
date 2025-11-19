import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { Dna, Zap, Eye, Boxes, ArrowRight, Github } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-slate-800 backdrop-blur-sm bg-slate-950/50">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Dna className="w-8 h-8 text-emerald-500" />
            <span className="text-2xl font-bold">{APP_TITLE}</span>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-slate-400">{user?.name || user?.email}</span>
                <Link href="/projects">
                  <Button>My Projects</Button>
                </Link>
                <Button variant="outline" onClick={() => logout()}>
                  Sign Out
                </Button>
              </>
            ) : (
              <Button asChild>
                <a href={getLoginUrl()}>Sign In</a>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="container py-20 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="inline-block px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-sm font-medium mb-4">
              World-Class Genetic Algorithms Platform
            </div>
            
            <h1 className="text-6xl font-bold leading-tight">
              Democratize
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500"> Evolutionary </span>
              Computation
            </h1>
            
            <p className="text-xl text-slate-300 max-w-2xl mx-auto">
              Model, solve, and understand complex optimization problems without writing code.
              Visual constraint building, AI-powered acceleration, and real-time steering.
            </p>

            <div className="flex items-center justify-center gap-4 pt-4">
              {isAuthenticated ? (
                <Link href="/projects">
                  <Button size="lg" className="text-lg px-8">
                    Go to Projects
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
              ) : (
                <Button size="lg" className="text-lg px-8" asChild>
                  <a href={getLoginUrl()}>
                    Get Started
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </a>
                </Button>
              )}
              <Button size="lg" variant="outline" className="text-lg px-8">
                View Templates
              </Button>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="container py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <Boxes className="w-12 h-12 text-emerald-500 mb-4" />
                <CardTitle>No-Code Modeling</CardTitle>
                <CardDescription>
                  Define problems using visual gene blocks and constraint builders.
                  No Python scripts required.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <Zap className="w-12 h-12 text-blue-500 mb-4" />
                <CardTitle>Smart Acceleration</CardTitle>
                <CardDescription>
                  Surrogate modeling with RBF and Kriging for 100x speedup on expensive evaluations.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <Eye className="w-12 h-12 text-purple-500 mb-4" />
                <CardTitle>Interactive Steering</CardTitle>
                <CardDescription>
                  Pause, visualize, and manually guide evolution in real-time.
                  White-box transparency.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </section>

        {/* Use Cases */}
        <section className="container py-20">
          <h2 className="text-4xl font-bold text-center mb-12">Ready-to-Run Templates</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              { name: "Vehicle Routing", icon: "🚚", category: "Logistics" },
              { name: "Portfolio Optimizer", icon: "📈", category: "Finance" },
              { name: "Nurse Rostering", icon: "👨‍⚕️", category: "HR" },
              { name: "Job Scheduling", icon: "🏭", category: "Industrial" },
              { name: "Truss Design", icon: "🌉", category: "Engineering" },
              { name: "Shelf Space", icon: "🛒", category: "Retail" },
              { name: "Cell Tower", icon: "📡", category: "Telecom" },
              { name: "Wind Farm", icon: "💨", category: "Energy" },
              { name: "Ad Budget", icon: "📊", category: "Marketing" },
              { name: "Image Evolution", icon: "🎨", category: "Creative" },
            ].map((template, i) => (
              <Card key={i} className="bg-slate-900/50 border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer">
                <CardContent className="pt-6 text-center">
                  <div className="text-4xl mb-3">{template.icon}</div>
                  <div className="font-semibold">{template.name}</div>
                  <div className="text-xs text-slate-500 mt-1">{template.category}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="container py-20 text-center">
          <Card className="bg-gradient-to-r from-emerald-500/10 to-blue-500/10 border-emerald-500/20 max-w-3xl mx-auto">
            <CardHeader className="space-y-4 py-12">
              <CardTitle className="text-3xl">Start Optimizing Today</CardTitle>
              <CardDescription className="text-lg">
                Join domain experts solving complex problems with evolutionary algorithms
              </CardDescription>
              {isAuthenticated ? (
                <Link href="/projects">
                  <Button size="lg" className="mt-4">
                    Create Your First Project
                  </Button>
                </Link>
              ) : (
                <Button size="lg" className="mt-4" asChild>
                  <a href={getLoginUrl()}>Get Started Free</a>
                </Button>
              )}
            </CardHeader>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8">
        <div className="container text-center text-sm text-slate-500">
          <p>&copy; 2025 {APP_TITLE}. Built with genetic algorithms and passion.</p>
        </div>
      </footer>
    </div>
  );
}
