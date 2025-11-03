import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function ExplorePage() {
  const supabase = await createClient();

  const { data: publications } = await supabase
    .from('publications')
    .select(`
      *,
      profiles (
        first_name,
        last_name,
        username
      )
    `)
    .order('published_at', { ascending: false })
    .limit(20);

  return (
    <main className="max-w-6xl mx-auto p-6 mt-24">
      <h1 className="text-4xl font-bold mb-8">Explore Research</h1>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {publications?.map((pub) => (
          <Link key={pub.id} href={`/research/${pub.id}`}>
            <Card className="hover:border-primary transition-colors h-full">
              <CardHeader>
                <Badge className="w-fit mb-2">{pub.research_field}</Badge>
                <CardTitle className="line-clamp-2">{pub.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                  {pub.abstract}
                </p>
                <p className="text-xs text-muted-foreground">
                  By {pub.profiles.first_name} {pub.profiles.last_name}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
