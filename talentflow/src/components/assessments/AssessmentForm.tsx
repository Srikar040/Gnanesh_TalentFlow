import React, { useState } from 'react';
import { Assessment, AssessmentSection, Question, QuestionType } from '../../types';
import SectionBuilder from './SectionBuilder';
import './AssessmentForm.css';

interface AssessmentFormProps {
  assessment: Assessment;
  onChange: (updates: Partial<Assessment>) => void;
  onSave: (assessment: Assessment) => void;
}

const AssessmentForm: React.FC<AssessmentFormProps> = ({
  assessment,
  onChange,
  onSave
}) => {
  const [activeSection, setActiveSection] = useState(0);

  const handleTitleChange = (title: string) => {
    onChange({ title });
  };

  const handleDescriptionChange = (description: string) => {
    onChange({ description });
  };

  const handleAddSection = () => {
    const newSection: AssessmentSection = {
      id: `section-${Date.now()}`,
      title: `New Section ${assessment.sections.length + 1}`,
      questions: []
    };
    
    onChange({
      sections: [...assessment.sections, newSection]
    });
    setActiveSection(assessment.sections.length);
  };

  const handleSectionUpdate = (sectionIndex: number, updatedSection: AssessmentSection) => {
    const updatedSections = [...assessment.sections];
    updatedSections[sectionIndex] = updatedSection;
    onChange({ sections: updatedSections });
  };

  const handleSectionDelete = (sectionIndex: number) => {
    if (assessment.sections.length <= 1) {
      alert('Assessment must have at least one section');
      return;
    }

    const updatedSections = assessment.sections.filter((_, index) => index !== sectionIndex);
    onChange({ sections: updatedSections });
    
    if (activeSection >= updatedSections.length) {
      setActiveSection(updatedSections.length - 1);
    }
  };

  const handleSectionReorder = (fromIndex: number, toIndex: number) => {
    const updatedSections = [...assessment.sections];
    const [movedSection] = updatedSections.splice(fromIndex, 1);
    updatedSections.splice(toIndex, 0, movedSection);
    onChange({ sections: updatedSections });
    setActiveSection(toIndex);
  };

  return (
    <div className="assessment-form">
      {/* Assessment Header */}
      <div className="assessment-header">
        <div className="form-group">
          <label htmlFor="assessment-title">Assessment Title</label>
          <input
            id="assessment-title"
            type="text"
            value={assessment.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Enter assessment title"
            className="title-input"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="assessment-description">Description</label>
          <textarea
            id="assessment-description"
            value={assessment.description || ''}
            onChange={(e) => handleDescriptionChange(e.target.value)}
            placeholder="Enter assessment description"
            rows={3}
            className="description-input"
          />
        </div>
      </div>

      {/* Sections Navigation */}
      <div className="sections-nav">
        <div className="sections-tabs">
          {assessment.sections.map((section, index) => (
            <button
              key={section.id}
              className={`section-tab ${activeSection === index ? 'active' : ''}`}
              onClick={() => setActiveSection(index)}
            >
              {section.title}
              <span className="question-count">
                ({section.questions.length})
              </span>
            </button>
          ))}
        </div>
        
        <button
          onClick={handleAddSection}
          className="add-section-btn"
        >
          + Add Section
        </button>
      </div>

      {/* Active Section Builder */}
      {assessment.sections[activeSection] && (
        <SectionBuilder
          section={assessment.sections[activeSection]}
          sectionIndex={activeSection}
          onUpdate={(updatedSection) => handleSectionUpdate(activeSection, updatedSection)}
          onDelete={() => handleSectionDelete(activeSection)}
          onReorder={handleSectionReorder}
          totalSections={assessment.sections.length}
        />
      )}

      {/* Assessment Stats */}
      <div className="assessment-stats">
        <div className="stat">
          <span className="stat-label">Sections:</span>
          <span className="stat-value">{assessment.sections.length}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Total Questions:</span>
          <span className="stat-value">
            {assessment.sections.reduce((total, section) => total + section.questions.length, 0)}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Required Questions:</span>
          <span className="stat-value">
            {assessment.sections.reduce((total, section) => 
              total + section.questions.filter(q => q.required).length, 0
            )}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AssessmentForm;