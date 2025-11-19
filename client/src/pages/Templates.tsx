import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Search, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

const templateCategories = [
  { id: 'all', label: 'All Templates' },
  { id: 'business', label: 'Business & Operations' },
  { id: 'engineering', label: 'Engineering & Design' },
  { id: 'data-science', label: 'Data Science & ML' },
  { id: 'creative', label: 'Creative & Games' },
];

export default function Templates() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const { data: templates, isLoading } = trpc.templates.list.useQuery(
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
          <h2 className="text-2xl font-bold text-white">Sign in to view templates</h2>
          <Button onClick={() => window.location.href = getLoginUrl()}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  const filteredTemplates = templates?.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
            <h1 className="text-xl font-bold">Problem Templates</h1>
          </div>
          <Button onClick={() => setLocation('/projects')}>
            My Projects
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Search and Filter */}
        <div className="mb-8 space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-900 border-slate-800 text-white"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {templateCategories.map(category => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Templates Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
          </div>
        ) : filteredTemplates && filteredTemplates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map(template => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold mb-2">No templates found</h3>
            <p className="text-slate-400">
              {searchQuery ? 'Try adjusting your search' : 'Templates will appear here'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface TemplateCardProps {
  template: {
    id: number;
    name: string;
    description: string | null;
    category: string | null;
    difficulty: string | null;
  };
}

function TemplateCard({ template }: TemplateCardProps) {
  const [, setLocation] = useLocation();
  const createProjectMutation = trpc.projects.create.useMutation({
    onSuccess: (project) => {
      toast.success('Project created from template!');
      setLocation(`/studio/${project.projectId}`);
    },
    onError: (error) => {
      toast.error(`Failed to create project: ${error.message}`);
    },
  });

  const handleUseTemplate = () => {
    createProjectMutation.mutate({
      name: `${template.name} - ${new Date().toLocaleDateString()}`,
      description: template.description || '',
      problemType: template.category || 'general',
    });
  };

  const difficultyColors = {
    beginner: 'bg-green-500/20 text-green-400 border-green-500/50',
    intermediate: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
    advanced: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
    expert: 'bg-red-500/20 text-red-400 border-red-500/50',
  };

  return (
    <Card className="bg-slate-900 border-slate-800 hover:border-emerald-500/50 transition-colors">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-white">{template.name}</CardTitle>
            <CardDescription className="mt-1">
              {template.description || 'No description available'}
            </CardDescription>
          </div>
          {template.difficulty && (
            <Badge
              variant="outline"
              className={difficultyColors[template.difficulty as keyof typeof difficultyColors] || 'bg-slate-500/20'}
            >
              {template.difficulty}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Category:</span>
            <span className="capitalize">{template.category || 'General'}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          onClick={handleUseTemplate}
          disabled={createProjectMutation.isPending}
        >
          {createProjectMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            'Use Template'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
