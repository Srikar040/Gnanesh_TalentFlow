import React, { useState } from 'react';
import { Assessment, Job, Question, QuestionType } from '../../types';
import './AssessmentPreview.css';

interface AssessmentPreviewProps {
  assessment: Assessment;
  job: Job;
}

const AssessmentPreview: React.FC<AssessmentPreviewProps> = ({
  assessment,
  job
}) => {
  const [currentSection, setCurrentSection] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    console.log('Assessment submitted:', { answers, assessmentId: assessment.id });
  };

  const renderQuestion = (question: Question) => {
    const currentAnswer = answers[question.id];

    switch (question.type) {
      case 'single-choice':
        return (
          <div className="question-preview">
            <label className="question-text">{question.question} {question.required && '*'}</label>
            <div className="options-list">
              {question.options?.map((option, index) => (
                <label key={index} className="option-label">
                  <input
                    type="radio"
                    name={question.id}
                    value={option}
                    checked={currentAnswer === option}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    required={question.required}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </div>
        );

      case 'multi-choice':
        return (
          <div className="question-preview">
            <label className="question-text">{question.question} {question.required && '*'}</label>
            <div className="options-list">
              {question.options?.map((option, index) => (
                <label key={index} className="option-label">
                  <input
                    type="checkbox"
                    value={option}
                    checked={Array.isArray(currentAnswer) && currentAnswer.includes(option)}
                    onChange={(e) => {
                      const currentArray = Array.isArray(currentAnswer) ? currentAnswer : [];
                      const newArray = e.target.checked
                        ? [...currentArray, option]
                        : currentArray.filter(item => item !== option);
                      handleAnswerChange(question.id, newArray);
                    }}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </div>
        );

      case 'short-text':
        return (
          <div className="question-preview">
            <label className="question-text">{question.question} {question.required && '*'}</label>
            <input
              type="text"
              value={currentAnswer || ''}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
              required={question.required}
              maxLength={question.maxLength}
              className="text-input"
              placeholder="Enter your answer..."
            />
            {question.maxLength && (
              <div className="character-count">
                {currentAnswer?.length || 0} / {question.maxLength} characters
              </div>
            )}
          </div>
        );

      case 'long-text':
        return (
          <div className="question-preview">
            <label className="question-text">{question.question} {question.required && '*'}</label>
            <textarea
              value={currentAnswer || ''}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
              required={question.required}
              maxLength={question.maxLength}
              className="textarea-input"
              placeholder="Enter your detailed answer..."
              rows={4}
            />
            {question.maxLength && (
              <div className="character-count">
                {currentAnswer?.length || 0} / {question.maxLength} characters
              </div>
            )}
          </div>
        );

      case 'numeric':
        return (
          <div className="question-preview">
            <label className="question-text">{question.question} {question.required && '*'}</label>
            <input
              type="number"
              value={currentAnswer || ''}
              onChange={(e) => handleAnswerChange(question.id, Number(e.target.value))}
              required={question.required}
              min={question.min}
              max={question.max}
              className="numeric-input"
              placeholder="Enter a number..."
            />
            <div className="range-hint">
              Range: {question.min || 0} to {question.max || 100}
            </div>
          </div>
        );

      case 'file':
        return (
          <div className="question-preview">
            <label className="question-text">{question.question} {question.required && '*'}</label>
            <div className="file-upload-area">
              <input
                type="file"
                onChange={(e) => handleAnswerChange(question.id, e.target.files?.[0])}
                required={question.required}
                className="file-input"
              />
              <div className="file-hint">
                📎 Upload your file (PDF, DOC, DOCX, or images)
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const currentSectionData = assessment.sections[currentSection];
  const totalQuestions = assessment.sections.reduce((total, section) => total + section.questions.length, 0);

  if (submitted) {
    return (
      <div className="assessment-preview submitted">
        <div className="submission-success">
          <h2>✅ Assessment Submitted Successfully!</h2>
          <p>Thank you for completing the assessment.</p>
          <button 
            onClick={() => {
              setSubmitted(false);
              setAnswers({});
            }}
            className="retry-btn"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="assessment-preview">
      <div className="preview-header">
        <h2>{assessment.title}</h2>
        <p className="job-info">For: {job.title}</p>
        {assessment.description && (
          <p className="assessment-description">{assessment.description}</p>
        )}
        <div className="assessment-stats">
          <span>{assessment.sections.length} sections</span>
          <span>{totalQuestions} questions</span>
        </div>
      </div>

      {/* Section Navigation */}
      {assessment.sections.length > 1 && (
        <div className="section-navigation">
          {assessment.sections.map((section, index) => (
            <button
              key={section.id}
              className={`section-nav-btn ${currentSection === index ? 'active' : ''}`}
              onClick={() => setCurrentSection(index)}
            >
              {section.title}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="assessment-form">
        {/* Current Section */}
        <div className="section-preview">
          <h3 className="section-title">{currentSectionData.title}</h3>
          
          {currentSectionData.questions.length === 0 ? (
            <div className="empty-section">
              <p>No questions in this section yet.</p>
            </div>
          ) : (
            <div className="questions-container">
              {currentSectionData.questions.map((question, index) => (
                <div key={question.id} className="question-container">
                  <div className="question-number">Q{index + 1}</div>
                  {renderQuestion(question)}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Navigation and Submit */}
        <div className="preview-actions">
          <div className="navigation-buttons">
            {currentSection > 0 && (
              <button
                type="button"
                onClick={() => setCurrentSection(currentSection - 1)}
                className="nav-btn prev-btn"
              >
                ← Previous Section
              </button>
            )}
            
            {currentSection < assessment.sections.length - 1 && (
              <button
                type="button"
                onClick={() => setCurrentSection(currentSection + 1)}
                className="nav-btn next-btn"
              >
                Next Section →
              </button>
            )}
          </div>

          {currentSection === assessment.sections.length - 1 && (
            <button type="submit" className="submit-btn">
              Submit Assessment
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default AssessmentPreview;