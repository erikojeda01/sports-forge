import { useState } from 'react';
import { filmNotes } from '@/lib/mock-data';
import type { Sport } from '@/lib/types';

const allTags = ['batting-order', 'platoon-advantage', 'pitcher-leash', 'groundball', 'lineup-weakness', 'pace-mismatch', 'defensive-mismatch', 'rotation-risk', 'weather-concern', 'blowout-risk', 'scheme-advantage', 'injury-limitation', 'role-change'];

export default function FilmRoom() {
  const [sportFilter, setSportFilter] = useState<'all' | Sport>('all');
  const [tagFilter, setTagFilter] = useState<string | null>(null);

  const filtered = filmNotes
    .filter(n => sportFilter === 'all' || n.sport === sportFilter)
    .filter(n => !tagFilter || n.tags.includes(tagFilter));

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Film Room</h1>
          <p className="text-sm text-muted-foreground mt-1">Qualitative notes, scouting tags, and context that stats miss</p>
        </div>
        <button className="px-4 py-2 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
          + Add Note
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'mlb', 'nba', 'nfl', 'nhl', 'soccer'] as const).map(s => (
          <button
            key={s}
            onClick={() => setSportFilter(s)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              sportFilter === s ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'
            }`}
          >
            {s === 'all' ? 'All Sports' : s.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Tag Cloud */}
      <div className="flex flex-wrap gap-1.5">
        {allTags.map(tag => (
          <button
            key={tag}
            onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
            className={`px-2.5 py-1 text-[11px] rounded-md border transition-colors ${
              tagFilter === tag
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Notes */}
      <div className="space-y-3">
        {filtered.map((note) => (
          <div key={note.id} className="bg-card border border-border rounded-lg p-4 hover:border-primary/20 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{note.sport.toUpperCase()}</span>
                <span className="text-xs text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">{note.date}</span>
                {note.noteType && (
                  <>
                    <span className="text-xs text-muted-foreground">·</span>
                    <span className="text-xs text-primary">{note.noteType}</span>
                  </>
                )}
              </div>
            </div>
            {(note.player || note.team) && (
              <p className="text-sm font-semibold mb-1">
                {note.player}{note.player && note.team ? ' — ' : ''}{note.team}
              </p>
            )}
            <p className="text-sm text-muted-foreground leading-relaxed">{note.content}</p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {note.tags.map(tag => (
                <span key={tag} className="px-2 py-0.5 text-[10px] rounded border border-border bg-muted text-muted-foreground">{tag}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-sm">No notes match the current filters.</p>
        </div>
      )}
    </div>
  );
}
