import React, { useState } from 'react';
import { Question, QuestionType } from '../../types';
import './QuestionBuilder.css';

interface QuestionBuilderProps {
  question: Question;
  questionIndex: number;
  onUpdate: (updatedQuestion: Question) => void;
  onDelete: () => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  totalQuestions: number;
}

const QuestionBuilder: React.FC<QuestionBuilderProps> = ({
  question,
  questionIndex,
  onUpdate,
  onDelete,
  onReorder,
  totalQuestions
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const handleQuestionChange = (text: string) => {
    onUpdate({ ...question, question: text });
  };

  const handleRequiredChange = (required: boolean) => {
    onUpdate({ ...question, required });
  };

  const handleOptionChange = (optionIndex: number, value: string) => {
    if (!question.options) return;
    
    const updatedOptions = [...question.options];
    updatedOptions[optionIndex] = value;
    onUpdate({ ...question, options: updatedOptions });
  };

  const handleAddOption = () => {
    const updatedOptions = [...(question.options || []), ''];
    onUpdate({ ...question, options: updatedOptions });
  };

  const handleRemoveOption = (optionIndex: number) => {
    if (!question.options || question.options.length <= 1) return;
    
    const updatedOptions = question.options.filter((_, index) => index !== optionIndex);
    onUpdate({ ...question, options: updatedOptions });
  };

  const handleMinChange = (min: number) => {
    onUpdate({ ...question, min });
  };

  const handleMaxChange = (max: number) => {
    onUpdate({ ...question, max });
  };

  const handleMaxLengthChange = (maxLength: number) => {
    onUpdate({ ...question, maxLength });
  };

  const getQuestionTypeLabel = (type: QuestionType): string => {
    const labels: Record<QuestionType, string> = {
      'single-choice': 'Single Choice',
      'multi-choice': 'Multiple Choice',
      'short-text': 'Short Text',
      'long-text': 'Long Text',
      'numeric': 'Numeric',
      'file': 'File Upload'
    };
    return labels[type];
  };

  const canMoveUp = questionIndex > 0;
  const canMoveDown = questionIndex < totalQuestions - 1;

  return (
    <div className="question-builder">
      <div className="question-header">
        <div className="question-type-badge">
          {getQuestionTypeLabel(question.type)}
        </div>
        
        <div className="question-actions">
          {canMoveUp && (
            <button
              onClick={() => onReorder(questionIndex, questionIndex - 1)}
              className="move-btn"
              title="Move question up"
            >
              ↑
            </button>
          )}
          {canMoveDown && (
            <button
              onClick={() => onReorder(questionIndex, questionIndex + 1)}
              className="move-btn"
              title="Move question down"
            >
              ↓
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="expand-btn"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? '−' : '+'}
          </button>
          <button
            onClick={onDelete}
            className="delete-btn"
            title="Delete question"
          >
            🗑️
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="question-content">
          {/* Question Text */}
          <div className="form-group">
            <label>Question Text *</label>
            <input
              type="text"
              value={question.question}
              onChange={(e) => handleQuestionChange(e.target.value)}
              placeholder="Enter your question..."
              className="question-input"
            />
          </div>

          {/* Required Toggle */}
          <div className="form-group required-toggle">
            <label>
              <input
                type="checkbox"
                checked={question.required}
                onChange={(e) => handleRequiredChange(e.target.checked)}
              />
              Required question
            </label>
          </div>

          {/* Options for Choice Questions */}
          {(question.type === 'single-choice' || question.type === 'multi-choice') && (
            <div className="form-group">
              <label>Options</label>
              <div className="options-list">
                {question.options?.map((option, index) => (
                  <div key={index} className="option-item">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className="option-input"
                    />
                    <button
                      onClick={() => handleRemoveOption(index)}
                      disabled={question.options && question.options.length <= 1}
                      className="remove-option-btn"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  onClick={handleAddOption}
                  className="add-option-btn"
                >
                  + Add Option
                </button>
              </div>
            </div>
          )}

          {/* Numeric Range */}
          {question.type === 'numeric' && (
            <div className="form-group numeric-range">
              <label>Numeric Range</label>
              <div className="range-inputs">
                <div className="range-input">
                  <span>Min:</span>
                  <input
                    type="number"
                    value={question.min || 0}
                    onChange={(e) => handleMinChange(Number(e.target.value))}
                    className="numeric-input"
                  />
                </div>
                <div className="range-input">
                  <span>Max:</span>
                  <input
                    type="number"
                    value={question.max || 100}
                    onChange={(e) => handleMaxChange(Number(e.target.value))}
                    className="numeric-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Text Length Limits */}
          {(question.type === 'short-text' || question.type === 'long-text') && (
            <div className="form-group">
              <label>Maximum Length</label>
              <input
                type="number"
                value={question.maxLength || (question.type === 'short-text' ? 255 : 1000)}
                onChange={(e) => handleMaxLengthChange(Number(e.target.value))}
                className="length-input"
                min="1"
                max={question.type === 'short-text' ? 1000 : 5000}
              />
              <span className="input-hint">characters</span>
            </div>
          )}

          {/* File Upload Info */}
          {question.type === 'file' && (
            <div className="file-info">
              <p>📎 Candidates will be able to upload files for this question.</p>
              <p className="file-hint">Supported formats: PDF, DOC, DOCX, images</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QuestionBuilder;