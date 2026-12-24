import { useId, useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '../../../components/LandingIcons';

interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: 'visibility',
    question: 'Can other people see my notes?',
    answer: 'No. Each account sees only its own notes and tags.',
  },
  {
    id: 'export',
    question: 'Can I take my notes out?',
    answer: 'Yes. Export all your notes as a JSON file whenever you like.',
  },
  {
    id: 'mobile',
    question: 'Does it work on a phone?',
    answer: 'Yes. The app adapts to smaller screens so you can write, tag and search on your phone.',
  },
];

export function LandingFaq() {
  const [openEntryId, setOpenEntryId] = useState<string | null>(FAQ_ENTRIES[0].id);
  const baseId = useId();

  return (
    <div className="landing-faq__list">
      {FAQ_ENTRIES.map((entry) => {
        const isOpen = openEntryId === entry.id;
        const questionId = `${baseId}-${entry.id}-question`;
        const answerId = `${baseId}-${entry.id}-answer`;

        return (
          <div key={entry.id} className="landing-faq__item">
            <h3 className="landing-faq__heading">
              <button
                id={questionId}
                type="button"
                aria-controls={answerId}
                aria-expanded={isOpen}
                onClick={() => {
                  setOpenEntryId((current) => (current === entry.id ? null : entry.id));
                }}
                className="landing-faq__trigger"
              >
                <span>{entry.question}</span>
                <span className="landing-faq__chevron" aria-hidden="true">
                  {isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
                </span>
              </button>
            </h3>
            {isOpen && (
              <div
                id={answerId}
                role="region"
                aria-labelledby={questionId}
                className="landing-faq__answer"
              >
                {entry.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
