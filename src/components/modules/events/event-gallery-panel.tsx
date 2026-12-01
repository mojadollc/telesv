"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/shared/empty-state";
import { Image, Plus, Trash2, Video } from "lucide-react";

export function EventGalleryPanel({ eventId, items }: { eventId: string; items: any[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ url: "", type: "IMAGE", caption: "" });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch(`/api/events/${eventId}/gallery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ url: "", type: "IMAGE", caption: "" });
    setAdding(false);
    setLoading(false);
    router.refresh();
  }

  async function handleDelete(itemId: string) {
    await fetch(`/api/events/${eventId}/gallery?itemId=${itemId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-brand-primary">Event Gallery</h3>
        <Button size="sm" onClick={() => setAdding(true)}><Plus className="w-3.5 h-3.5" /> Add Media</Button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="bg-brand-bg rounded-xl p-4 mb-5 space-y-3 border border-border">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Type</Label>
              <select
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-white"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="IMAGE">Image</option>
                <option value="VIDEO">Video</option>
              </select>
            </div>
            <div><Label>Caption</Label><Input value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} /></div>
          </div>
          <div><Label>URL *</Label><Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." required /></div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" size="sm" onClick={() => setAdding(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={loading}>{loading ? "Adding..." : "Add"}</Button>
          </div>
        </form>
      )}

      {items.length === 0 && !adding ? (
        <EmptyState icon={Image} title="No gallery items" description="Add photos and videos from your event." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {items.map((item) => (
            <div key={item.id} className="relative group rounded-xl overflow-hidden border border-border aspect-video bg-brand-bg">
              {item.type === "IMAGE" ? (
                <img src={item.url} alt={item.caption ?? ""} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-brand-primary/5">
                  <Video className="w-8 h-8 text-brand-secondary" />
                </div>
              )}
              {item.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1.5 truncate">
                  {item.caption}
                </div>
              )}
              <button
                onClick={() => handleDelete(item.id)}
                className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
