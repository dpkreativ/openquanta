import { createClient } from '@/utils/supabase/server';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, ExternalLink, FileText } from 'lucide-react';

export default async function ResearchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: publication, error } = await supabase
    .from('publications')
    .select(`
      *,
      profiles (
        first_name,
        last_name,
        username,
        avatar_url
      )
    `)
    .eq('id', id)
    .single();

  if (error || !publication) {
    notFound();
  }

  return (
    <main className="max-w-4xl mx-auto p-6 mt-24 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-4">
              <Badge>{publication.research_field}</Badge>
              <CardTitle className="text-3xl">{publication.title}</CardTitle>
              
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span>By {publication.profiles.first_name} {publication.profiles.last_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="mr-2 h-4 w-4" />
                  <span>{new Date(publication.publication_date).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold mb-2">Abstract</h3>
            <p className="text-muted-foreground leading-relaxed">{publication.abstract}</p>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-2">Keywords</h3>
            <div className="flex flex-wrap gap-2">
              {publication.keywords?.map((keyword: string) => (
                <Badge key={keyword} variant="outline">{keyword}</Badge>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <Button asChild>
              <a href={publication.ardrive_content_uri} target="_blank" rel="noopener noreferrer">
                <FileText className="mr-2 h-4 w-4" />
                View Full Paper
              </a>
            </Button>
            
            {publication.github_repository && (
              <Button variant="outline" asChild>
                <a href={publication.github_repository} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  GitHub
                </a>
              </Button>
            )}
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              Content Hash: <code className="text-xs">{(publication.content_hash as string).substring(0, 10)}...</code>
            </p>
            <p className="text-xs text-muted-foreground">
              Stored on Arweave: <a href={publication.ardrive_content_uri} className="underline" target="_blank" rel="noopener noreferrer">View on Arweave</a>
            </p>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
