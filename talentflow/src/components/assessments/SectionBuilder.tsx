import React from 'react';
import { AssessmentSection, Question, QuestionType } from '../../types';
import QuestionBuilder from './QuestionBuilder';
import './SectionBuilder.css';

interface SectionBuilderProps {
  section: AssessmentSection;
  sectionIndex: number;
  onUpdate: (section: AssessmentSection) => void;
  onDelete: () => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  totalSections: number;
}

const SectionBuilder: React.FC<SectionBuilderProps> = ({
  section,
  sectionIndex,
  onUpdate,
  onDelete,
  onReorder,
  totalSections
}) => {
  const handleTitleChange = (title: string) => {
    onUpdate({ ...section, title });
  };

  const handleAddQuestion = (type: QuestionType) => {
    const newQuestion: Question = {
      id: `question-${Date.now()}`,
      type,
      question: '',
      required: false,
      ...(type === 'single-choice' || type === 'multi-choice' ? { options: [''] } : {}),
      ...(type === 'numeric' ? { min: 0, max: 100 } : {}),
      ...(type === 'short-text' || type === 'long-text' ? { maxLength: type === 'short-text' ? 255 : 1000 } : {})
    };

    onUpdate({
      ...section,
      questions: [...section.questions, newQuestion]
    });
  };

  const handleQuestionUpdate = (questionIndex: number, updatedQuestion: Question) => {
    const updatedQuestions = [...section.questions];
    updatedQuestions[questionIndex] = updatedQuestion;
    onUpdate({ ...section, questions: updatedQuestions });
  };

  const handleQuestionDelete = (questionIndex: number) => {
    const updatedQuestions = section.questions.filter((_, index) => index !== questionIndex);
    onUpdate({ ...section, questions: updatedQuestions });
  };

  const handleQuestionReorder = (fromIndex: number, toIndex: number) => {
    const updatedQuestions = [...section.questions];
    const [movedQuestion] = updatedQuestions.splice(fromIndex, 1);
    updatedQuestions.splice(toIndex, 0, movedQuestion);
    onUpdate({ ...section, questions: updatedQuestions });
  };

  const canMoveUp = sectionIndex > 0;
  const canMoveDown = sectionIndex < totalSections - 1;

  return (
    <div className="section-builder">
      {/* Section Header */}
      <div className="section-header">
        <div className="section-title-input">
          <input
            type="text"
            value={section.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Enter section title"
            className="section-title"
          />
        </div>
        
        <div className="section-actions">
          {canMoveUp && (
            <button
              onClick={() => onReorder(sectionIndex, sectionIndex - 1)}
              className="move-btn"
              title="Move section up"
            >
              ↑
            </button>
          )}
          {canMoveDown && (
            <button
              onClick={() => onReorder(sectionIndex, sectionIndex + 1)}
              className="move-btn"
              title="Move section down"
            >
              ↓
            </button>
          )}
          <button
            onClick={onDelete}
            className="delete-btn"
            title="Delete section"
          >
            🗑️
          </button>
        </div>
      </div>

      {/* Question Type Selector */}
      <div className="question-type-selector">
        <label>Add Question:</label>
        <div className="question-type-buttons">
          <button onClick={() => handleAddQuestion('single-choice')} className="type-btn">
            Single Choice
          </button>
          <button onClick={() => handleAddQuestion('multi-choice')} className="type-btn">
            Multiple Choice
          </button>
          <button onClick={() => handleAddQuestion('short-text')} className="type-btn">
            Short Text
          </button>
          <button onClick={() => handleAddQuestion('long-text')} className="type-btn">
            Long Text
          </button>
          <button onClick={() => handleAddQuestion('numeric')} className="type-btn">
            Numeric
          </button>
          <button onClick={() => handleAddQuestion('file')} className="type-btn">
            File Upload
          </button>
        </div>
      </div>

      {/* Questions List */}
      <div className="questions-list">
        {section.questions.map((question, index) => (
          <QuestionBuilder
            key={question.id}
            question={question}
            questionIndex={index}
            onUpdate={(updatedQuestion) => handleQuestionUpdate(index, updatedQuestion)}
            onDelete={() => handleQuestionDelete(index)}
            onReorder={handleQuestionReorder}
            totalQuestions={section.questions.length}
          />
        ))}
        
        {section.questions.length === 0 && (
          <div className="empty-questions">
            <p>No questions yet. Add your first question using the buttons above.</p>
          </div>
        )}
      </div>

      {/* Section Stats */}
      <div className="section-stats">
        <span>{section.questions.length} questions in this section</span>
        <span>
          {section.questions.filter(q => q.required).length} required
        </span>
      </div>
    </div>
  );
};

export default SectionBuilder;