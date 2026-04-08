import React, { useState, useRef, useEffect, useCallback } from "react";
import { Note, NOTE_COLORS, getDateKey, format } from "@/lib/calendar-utils";
import { Plus, Trash2, StickyNote, Edit3, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface NotesPanelProps {
  selectedDate: Date | null;
  notes: Record<string, Note[]>;
  onAddNote: (dateKey: string, text: string, color: string) => void;
  onDeleteNote: (dateKey: string, noteId: string) => void;
  onEditNote: (dateKey: string, noteId: string, newText: string) => void;
}

const NoteItem = React.memo(({
  note, dateKey, editingId, editText, editRef,
  onStartEdit, onSaveEdit, onCancelEdit, onEditTextChange, onDelete,
}: {
  note: Note;
  dateKey: string;
  editingId: string | null;
  editText: string;
  editRef: React.RefObject<HTMLInputElement>;
  onStartEdit: (note: Note) => void;
  onSaveEdit: (noteId: string) => void;
  onCancelEdit: () => void;
  onEditTextChange: (text: string) => void;
  onDelete: (dateKey: string, noteId: string) => void;
}) => (
  <div className="flex items-start gap-2 rounded-md bg-card p-3 shadow-sm animate-fade-in-up group">
    <div className="mt-1 h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: note.color }} />
    {editingId === note.id ? (
      <div className="flex-1 flex gap-1">
        <input
          ref={editRef}
          value={editText}
          onChange={(e) => onEditTextChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSaveEdit(note.id);
            if (e.key === "Escape") onCancelEdit();
          }}
          className="flex-1 rounded border border-border bg-background px-2 py-0.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        />
        <button onClick={() => onSaveEdit(note.id)} className="text-calendar-today hover:scale-110 transition-transform" aria-label="Save">
          <Check className="h-3.5 w-3.5" />
        </button>
        <button onClick={onCancelEdit} className="text-muted-foreground hover:scale-110 transition-transform" aria-label="Cancel">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    ) : (
      <>
        <p className="flex-1 text-sm text-foreground leading-relaxed">{note.text}</p>
        <button onClick={() => onStartEdit(note)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-primary transition-all" aria-label="Edit">
          <Edit3 className="h-3.5 w-3.5" />
        </button>
        <button onClick={() => onDelete(dateKey, note.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all" aria-label="Delete">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </>
    )}
  </div>
));

NoteItem.displayName = "NoteItem";

const NotesPanel = React.memo(React.forwardRef<HTMLDivElement, NotesPanelProps>(({ selectedDate, notes, onAddNote, onDeleteNote, onEditNote }, ref) => {
  const [text, setText] = useState("");
  const [selectedColor, setSelectedColor] = useState(NOTE_COLORS[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const editRef = useRef<HTMLInputElement>(null);

  const dateKey = selectedDate ? getDateKey(selectedDate) : null;
  const dateNotes = dateKey ? notes[dateKey] || [] : [];

  useEffect(() => {
    if (editingId && editRef.current) editRef.current.focus();
  }, [editingId]);

  const handleAdd = useCallback(() => {
    if (!text.trim() || !dateKey) return;
    onAddNote(dateKey, text.trim(), selectedColor);
    setText("");
  }, [text, dateKey, selectedColor, onAddNote]);

  const handleSaveEdit = useCallback((noteId: string) => {
    if (!editText.trim() || !dateKey) return;
    onEditNote(dateKey, noteId, editText.trim());
    setEditingId(null);
    setEditText("");
  }, [editText, dateKey, onEditNote]);

  const handleCancelEdit = useCallback(() => {
    setEditingId(null);
    setEditText("");
  }, []);

  const startEdit = useCallback((note: Note) => {
    setEditingId(note.id);
    setEditText(note.text);
  }, []);

  return (
    <div className="bg-calendar-note-bg rounded-lg p-4 lg:p-5 note-line min-h-[200px]">
      <div className="flex items-center gap-2 mb-4">
        <StickyNote className="h-4 w-4 text-muted-foreground" />
        <h3 className="font-display text-lg font-semibold text-foreground">
          {selectedDate ? format(selectedDate, "MMMM d, yyyy") : "Select a date"}
        </h3>
        {dateNotes.length > 0 && (
          <span className="ml-auto text-xs rounded-full bg-calendar-accent px-2 py-0.5 text-primary-foreground font-medium">
            {dateNotes.length} note{dateNotes.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {selectedDate && (
        <>
          <div className="flex gap-2 mb-3">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              placeholder="Add a note…"
              className="flex-1 rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="New note text"
            />
            <button onClick={handleAdd} disabled={!text.trim()} className="rounded-md bg-primary px-3 py-2 text-primary-foreground hover:bg-primary/90 disabled:opacity-40 transition-colors" aria-label="Add note">
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="flex gap-2 mb-4" role="radiogroup" aria-label="Note color">
            {NOTE_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedColor(c)}
                role="radio"
                aria-checked={selectedColor === c}
                className={cn(
                  "h-5 w-5 rounded-full border-2 transition-transform hover:scale-110",
                  selectedColor === c ? "border-foreground scale-110" : "border-transparent"
                )}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto" role="list" aria-label="Notes">
            {dateNotes.length === 0 && (
              <p className="text-sm text-muted-foreground italic">No notes for this date.</p>
            )}
            {dateNotes.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                dateKey={dateKey!}
                editingId={editingId}
                editText={editText}
                editRef={editRef as React.RefObject<HTMLInputElement>}
                onStartEdit={startEdit}
                onSaveEdit={handleSaveEdit}
                onCancelEdit={handleCancelEdit}
                onEditTextChange={setEditText}
                onDelete={onDeleteNote}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}));

NotesPanel.displayName = "NotesPanel";

export default NotesPanel;
