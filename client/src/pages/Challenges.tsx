import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Trophy, ChevronLeft, Lock, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

const difficultyLevels = [
  { id: 'all', label: 'All Levels', color: 'slate' },
  { id: 'beginner', label: 'Beginner', color: 'green' },
  { id: 'intermediate', label: 'Intermediate', color: 'yellow' },
  { id: 'advanced', label: 'Advanced', color: 'orange' },
  { id: 'expert', label: 'Expert', color: 'red' },
];

export default function Challenges() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');

  const { data: challenges, isLoading } = trpc.challenges.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-white">Sign in to view challenges</h2>
          <Button onClick={() => window.location.href = getLoginUrl()}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  const filteredChallenges = challenges?.filter(challenge => 
    selectedDifficulty === 'all' || challenge.tier === selectedDifficulty
  );

  // Calculate progress
  const totalChallenges = challenges?.length || 0;
  const completedChallenges = 0; // TODO: Track user progress
  const progressPercentage = totalChallenges > 0 ? (completedChallenges / totalChallenges) * 100 : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/')}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
            <h1 className="text-xl font-bold">Mastery Challenges</h1>
          </div>
          <Button onClick={() => setLocation('/projects')}>
            My Projects
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Progress Overview */}
        <Card className="bg-gradient-to-br from-emerald-900/20 to-blue-900/20 border-emerald-500/30 mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  Your Progress
                </CardTitle>
                <CardDescription>
                  {completedChallenges} of {totalChallenges} challenges completed
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-emerald-400">{Math.round(progressPercentage)}%</div>
                <div className="text-xs text-slate-400">Overall completion</div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={progressPercentage} className="h-2" />
          </CardContent>
        </Card>

        {/* Difficulty Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {difficultyLevels.map(level => (
            <Button
              key={level.id}
              variant={selectedDifficulty === level.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedDifficulty(level.id)}
            >
              {level.label}
            </Button>
          ))}
        </div>

        {/* Challenges Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
          </div>
        ) : filteredChallenges && filteredChallenges.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChallenges.map((challenge, index) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                isLocked={index > 0 && completedChallenges < index}
                isCompleted={false}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-xl font-semibold mb-2">No challenges found</h3>
            <p className="text-slate-400">Challenges will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface ChallengeCardProps {
  challenge: {
    id: number;
    name: string;
    description: string | null;
    tier: string | null;
    targetFitness: number | null;
  };
  isLocked: boolean;
  isCompleted: boolean;
}

function ChallengeCard({ challenge, isLocked, isCompleted }: ChallengeCardProps) {
  const [, setLocation] = useLocation();
  const createProjectMutation = trpc.projects.create.useMutation({
    onSuccess: (project) => {
      toast.success('Challenge started!');
      setLocation(`/studio/${project.projectId}`);
    },
    onError: (error) => {
      toast.error(`Failed to start challenge: ${error.message}`);
    },
  });

  const handleStartChallenge = () => {
    if (isLocked) {
      toast.error('Complete previous challenges to unlock this one');
      return;
    }
    createProjectMutation.mutate({
      name: `Challenge: ${challenge.name}`,
      description: challenge.description || '',
      problemType: 'challenge',
    });
  };

  const difficultyColors = {
    beginner: 'bg-green-500/20 text-green-400 border-green-500/50',
    intermediate: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
    advanced: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
    expert: 'bg-red-500/20 text-red-400 border-red-500/50',
  };

  return (
    <Card className={`bg-slate-900 border-slate-800 ${isLocked ? 'opacity-60' : 'hover:border-emerald-500/50'} transition-colors relative`}>
      {isCompleted && (
        <div className="absolute top-4 right-4">
          <CheckCircle2 className="w-6 h-6 text-emerald-500" />
        </div>
      )}
      {isLocked && (
        <div className="absolute top-4 right-4">
          <Lock className="w-6 h-6 text-slate-600" />
        </div>
      )}
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1 pr-8">
            <CardTitle className="text-white">{challenge.name}</CardTitle>
            <CardDescription className="mt-1">
              {challenge.description || 'No description available'}
            </CardDescription>
          </div>
        </div>
        {challenge.tier && (
          <Badge
            variant="outline"
            className={`mt-2 w-fit ${difficultyColors[challenge.tier as keyof typeof difficultyColors] || 'bg-slate-500/20'}`}
          >
            {challenge.tier}
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm">
          {challenge.targetFitness !== null && (
            <div className="flex items-center justify-between text-slate-400">
              <span>Target Fitness:</span>
              <span className="font-mono text-emerald-400">{challenge.targetFitness}</span>
            </div>
          )}

        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          onClick={handleStartChallenge}
          disabled={isLocked || createProjectMutation.isPending}
          variant={isCompleted ? 'outline' : 'default'}
        >
          {createProjectMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Starting...
            </>
          ) : isLocked ? (
            <>
              <Lock className="w-4 h-4 mr-2" />
              Locked
            </>
          ) : isCompleted ? (
            'Retry Challenge'
          ) : (
            'Start Challenge'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
