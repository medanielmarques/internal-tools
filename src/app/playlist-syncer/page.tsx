"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Source = {
  id: number;
  url: string;
  type: "playlist" | "channel";
  title: string | null;
  lastJob: {
    id: number;
    status: "queued" | "running" | "success" | "failed";
    lastMessage: string | null;
  } | null;
};

const statusVariant: Record<string, "default" | "destructive" | "secondary"> = {
  running: "default",
  success: "secondary",
  failed: "destructive",
  queued: "default",
};

export default function PlaylistSyncerDashboardPage() {
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingSourceId, setSyncingSourceId] = useState<number | null>(null);

  const fetchSources = async () => {
    const response = await fetch("/api/playlist-syncer/sources", { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    setSources(data);
    setLoading(false);
  };

  useEffect(() => {
    void fetchSources();
  }, []);

  const handleSync = async (sourceId: number) => {
    setSyncingSourceId(sourceId);
    try {
      const response = await fetch("/api/playlist-syncer/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceId }),
      });
      if (response.ok) {
        await fetchSources();
      }
    } finally {
      setSyncingSourceId(null);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Playlist Syncer</h1>
        <Link href="/playlist-syncer/sources/new">
          <Button>Add source</Button>
        </Link>
      </div>

      {loading ? (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">Carregando sources...</CardContent>
        </Card>
      ) : sources.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            Nenhuma source adicionada ainda.
          </CardContent>
        </Card>
      ) : (
        sources.map((source) => (
          <Card key={source.id}>
            <CardHeader>
              <CardTitle className="text-base">{source.title ?? source.url}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="break-all text-muted-foreground">{source.url}</p>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{source.type}</Badge>
                {source.lastJob && (
                  <Badge variant={statusVariant[source.lastJob.status] ?? "default"}>
                    {source.lastJob.status}
                  </Badge>
                )}
                {source.lastJob?.id ? (
                  <Link className="text-xs underline" href={`/playlist-syncer/jobs/${source.lastJob.id}`}>
                    Ver último job
                  </Link>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  disabled={syncingSourceId === source.id}
                  onClick={() => handleSync(source.id)}
                  size="sm"
                >
                  {syncingSourceId === source.id ? "Sincronizando..." : "Sync"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </main>
  );
}
