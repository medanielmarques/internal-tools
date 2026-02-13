"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Event = {
  id: number;
  level: "info" | "warn" | "error";
  message: string;
  ts: string;
};

type JobResponse = {
  id: number;
  sourceId: number;
  sourceUrl: string;
  status: "queued" | "running" | "success" | "failed";
  lastMessage: string | null;
  latestEvents: Event[];
};

export default function JobDetailsPage() {
  const params = useParams<{ id: string }>();
  const jobId = Number(params.id);
  const [job, setJob] = useState<JobResponse | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [retrying, setRetrying] = useState(false);
  const router = useRouter();

  const isFinished = useMemo(() => {
    return job?.status === "success" || job?.status === "failed";
  }, [job?.status]);

  const fetchJob = async () => {
    const response = await fetch(`/api/playlist-syncer/jobs/${jobId}`, { cache: "no-store" });
    if (!response.ok) return;
    const data = (await response.json()) as JobResponse;
    setJob(data);
    setEvents(data.latestEvents ?? []);
  };

  const fetchEvents = async () => {
    const response = await fetch(`/api/playlist-syncer/jobs/${jobId}/events?limit=200`, {
      cache: "no-store",
    });
    if (!response.ok) return;
    const data = (await response.json()) as Event[];
    setEvents(data);
  };

  useEffect(() => {
    void fetchJob();
  }, [jobId]);

  useEffect(() => {
    const interval = setInterval(() => {
      void fetchJob();
      void fetchEvents();
    }, 1000);

    if (isFinished) {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [jobId, isFinished]);

  const retry = async () => {
    if (!job) return;
    setRetrying(true);
    try {
      const response = await fetch("/api/playlist-syncer/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceId: job.sourceId }),
      });
      if (!response.ok) return;
      const data = await response.json();
      router.push(`/playlist-syncer/jobs/${data.jobId}`);
      router.refresh();
    } finally {
      setRetrying(false);
    }
  };

  const openFolder = async () => {
    await fetch(`/api/playlist-syncer/sources/${job?.sourceId}/open-folder`, {
      method: "POST",
    });
  };

  if (!job) {
    return <main className="p-6 text-sm text-muted-foreground">Carregando job...</main>;
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Job #{job.id}</h1>
          <p className="text-sm text-muted-foreground">{job.sourceUrl}</p>
        </div>
        <Link href="/playlist-syncer">
          <Button variant="outline">Voltar</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Status</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2 text-sm">
          <Badge>{job.status}</Badge>
          <span className="text-muted-foreground">{job.lastMessage ?? "Sem mensagens"}</span>
          <Button disabled={retrying} onClick={retry} size="sm" variant="secondary">
            {retrying ? "Criando retry..." : "Retry"}
          </Button>
          <Button onClick={openFolder} size="sm" variant="outline">
            Open folder
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[420px] overflow-y-auto rounded-md border bg-muted/30 p-3 font-mono text-xs leading-relaxed">
            {events.length === 0 ? (
              <p className="text-muted-foreground">Sem eventos ainda...</p>
            ) : (
              events.map((event) => (
                <div key={event.id}>
                  <span className="text-muted-foreground">[{new Date(event.ts).toLocaleTimeString()}] </span>
                  <span>{event.message}</span>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
