import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { X, Plus, Trash2, FileText } from "lucide-react";

interface NotesAppProps {
  onClose: () => void;
}

interface Note {
  id: string;
  title: string;
  content: string;
  updated: number;
}

const NotesApp = ({ onClose }: NotesAppProps) => {
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("nexus-notes") || "[]");
    } catch { return []; }
  });
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem("nexus-notes", JSON.stringify(notes));
  }, [notes]);

  const active = notes.find((n) => n.id === activeId);

  const create = () => {
    const note: Note = { id: Date.now().toString(), title: "New Note", content: "", updated: Date.now() };
    setNotes((p) => [note, ...p]);
    setActiveId(note.id);
  };

  const update = (field: keyof Note, value: string) => {
    setNotes((p) => p.map((n) => n.id === activeId ? { ...n, [field]: value, updated: Date.now() } : n));
  };

  const remove = (id: string) => {
    setNotes((p) => p.filter((n) => n.id !== id));
    if (activeId === id) setActiveId(null);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col">
      <div className="flex items-center justify-between p-3 border-b border-border bg-card">
        <h2 className="text-primary text-glow font-bold text-sm flex items-center gap-2">
          <FileText className="w-4 h-4" /> Notes
        </h2>
        <div className="flex gap-1">
          {active && (
            <Button variant="ghost" size="icon" onClick={() => setActiveId(null)}>
              <span className="text-xs">←</span>
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
        </div>
      </div>

      {!active ? (
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <Button onClick={create} className="w-full glow-primary mb-4">
            <Plus className="w-4 h-4 mr-2" /> New Note
          </Button>
          {notes.length === 0 && (
            <p className="text-center text-muted-foreground text-sm mt-8">No notes yet. Create one!</p>
          )}
          {notes.map((n) => (
            <Card
              key={n.id}
              className="p-3 bg-muted/30 border-border cursor-pointer hover:border-primary/50 transition-all"
              onClick={() => setActiveId(n.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{n.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{n.content.slice(0, 60) || "Empty"}</p>
                  <p className="text-[10px] text-muted-foreground/60 mt-1">
                    {new Date(n.updated).toLocaleString()}
                  </p>
                </div>
                <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); remove(n.id); }}>
                  <Trash2 className="w-3 h-3 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col p-4 gap-3">
          <Input
            value={active.title}
            onChange={(e) => update("title", e.target.value)}
            className="bg-input border-border font-bold"
            placeholder="Note title"
          />
          <Textarea
            value={active.content}
            onChange={(e) => update("content", e.target.value)}
            className="flex-1 bg-input border-border resize-none font-mono text-sm"
            placeholder="Write your note..."
          />
        </div>
      )}
    </div>
  );
};

export default NotesApp;
