import React, { useState, useRef, useEffect } from 'react';
import { Note, Candidate } from '../../types';
import { db } from '../../services/database/db';
import './NotesSection.css';

interface NotesSectionProps {
  candidate: Candidate;
  onNoteAdded: (note: Note) => void;
}

const NotesSection: React.FC<NotesSectionProps> = ({ 
  candidate, 
  onNoteAdded 
}) => {
  const [notes, setNotes] = useState<Note[]>(candidate.notes || []);
  const [newNote, setNewNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionPosition, setMentionPosition] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Mock team members for mentions
  const teamMembers = [
    { id: '1', name: 'John Doe', role: 'HR Manager' },
    { id: '2', name: 'Jane Smith', role: 'Tech Lead' },
    { id: '3', name: 'Mike Johnson', role: 'Hiring Manager' },
    { id: '4', name: 'Sarah Wilson', role: 'Recruiter' }
  ];

  const filteredMembers = teamMembers.filter(member =>
    member.name.toLowerCase().includes(mentionQuery.toLowerCase())
  );

  useEffect(() => {
    loadNotes();
  }, [candidate.id]);

  const loadNotes = async () => {
    // In a real app, you'd fetch notes from the database
    // For now, we'll use the notes from candidate object
    setNotes(candidate.notes || []);
  };

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const note: Note = {
        id: `note-${Date.now()}`,
        content: newNote,
        author: 'Current User', // In real app, get from auth context
        createdAt: new Date(),
        candidateId: candidate.id,
        mentions: extractMentions(newNote)
      };

      // Update candidate notes in database
      const updatedNotes = [...notes, note];
      await db.candidates.update(candidate.id, { notes: updatedNotes });
      
      setNotes(updatedNotes);
      setNewNote('');
      onNoteAdded(note);

    } catch (error) {
      console.error('Error adding note:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const extractMentions = (text: string): string[] => {
    const mentionRegex = /@(\w+)/g;
    const matches = text.match(mentionRegex);
    return matches ? matches.map(match => match.substring(1)) : [];
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setNewNote(value);

    // Handle mention detection
    const cursorPosition = e.target.selectionStart;
    const textBeforeCursor = value.substring(0, cursorPosition);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');

    if (lastAtSymbol !== -1 && !textBeforeCursor.substring(lastAtSymbol).includes(' ')) {
      const query = textBeforeCursor.substring(lastAtSymbol + 1);
      setMentionQuery(query);
      setMentionPosition(lastAtSymbol);
      setShowMentions(true);
    } else {
      setShowMentions(false);
    }
  };

  const handleMentionSelect = (memberName: string) => {
    const textBeforeMention = newNote.substring(0, mentionPosition);
    const textAfterMention = newNote.substring(mentionPosition + mentionQuery.length + 1);
    const updatedNote = `${textBeforeMention}@${memberName} ${textAfterMention}`;
    
    setNewNote(updatedNote);
    setShowMentions(false);
    
    // Focus back to textarea
    if (textareaRef.current) {
      textareaRef.current.focus();
      const newCursorPos = mentionPosition + memberName.length + 2;
      textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
    }
  };

  const renderNoteContent = (content: string) => {
    return content.split(' ').map((word, index) => {
      if (word.startsWith('@')) {
        return (
          <span key={index} className="mention">
            {word}
          </span>
        );
      }
      return word + ' ';
    });
  };

  return (
    <div className="notes-section">
      <div className="notes-header">
        <h3>Candidate Notes</h3>
        <p>Add notes and mention team members using @</p>
      </div>

      {/* Add Note Form */}
      <form onSubmit={handleNoteSubmit} className="add-note-form">
        <div className="note-input-container">
          <textarea
            ref={textareaRef}
            value={newNote}
            onChange={handleTextareaChange}
            placeholder="Add a note about this candidate... Use @ to mention team members"
            className="note-textarea"
            rows={4}
          />
          
          {showMentions && (
            <div className="mentions-dropdown">
              {filteredMembers.map(member => (
                <button
                  key={member.id}
                  type="button"
                  className="mention-option"
                  onClick={() => handleMentionSelect(member.name)}
                >
                  <strong>{member.name}</strong>
                  <span>{member.role}</span>
                </button>
              ))}
              
              {filteredMembers.length === 0 && (
                <div className="no-mentions">No team members found</div>
              )}
            </div>
          )}
        </div>

        <button 
          type="submit" 
          disabled={!newNote.trim() || isSubmitting}
          className="add-note-btn"
        >
          {isSubmitting ? 'Adding...' : 'Add Note'}
        </button>
      </form>

      {/* Notes List */}
      <div className="notes-list">
        {notes.map(note => (
          <div key={note.id} className="note-item">
            <div className="note-header">
              <strong className="note-author">{note.author}</strong>
              <span className="note-date">
                {note.createdAt.toLocaleDateString()} at {note.createdAt.toLocaleTimeString()}
              </span>
            </div>
            <div className="note-content">
              {renderNoteContent(note.content)}
            </div>
            {note.mentions && note.mentions.length > 0 && (
              <div className="note-mentions">
                Mentions: {note.mentions.map(mention => `@${mention}`).join(', ')}
              </div>
            )}
          </div>
        ))}

        {notes.length === 0 && (
          <div className="empty-notes">
            <p>No notes yet. Add the first note to start the conversation.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesSection;