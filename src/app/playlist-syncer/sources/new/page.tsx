"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AddSourcePage() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [type, setType] = useState("playlist");
  const [saving, setSaving] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);

    try {
      const response = await fetch("/api/playlist-syncer/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, type }),
      });

      if (response.ok) {
        router.push("/playlist-syncer");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Add source</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1">
              <label className="text-sm font-medium" htmlFor="source-url">
                URL
              </label>
              <Input
                id="source-url"
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://www.youtube.com/playlist?..."
                required
                value={url}
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Type</label>
              <Select onValueChange={setType} value={type}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="playlist">playlist</SelectItem>
                  <SelectItem value="channel">channel</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button className="w-full" disabled={saving} type="submit">
              {saving ? "Salvando..." : "Salvar"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
