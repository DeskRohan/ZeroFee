import ReactMarkdown from 'react-markdown';
import { Check } from 'lucide-react';

const ALLOWED_ELEMENTS = ['h2', 'h3', 'p', 'strong', 'em', 'ul', 'li', 'blockquote', 'a', 'code'];

export function CourseDescriptionMarkdown({ content }) {
  if (!content) return null;

  return (
    <div className="max-w-3xl">
      <ReactMarkdown
        skipHtml
        allowedElements={ALLOWED_ELEMENTS}
        components={{
          h2: ({ children }) => (
            <h2 className="mt-0 mb-4 text-[24px] font-bold leading-snug text-[#14142B]">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-7 mb-2.5 font-[var(--font-body)] text-[17px] font-semibold text-[#14142B]">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="mb-4 text-[16px] font-normal leading-[1.7] text-[#374151] last:mb-0">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#14142B]">{children}</strong>
          ),
          em: ({ children }) => <em className="italic text-[#4B5563]">{children}</em>,
          ul: ({ children }) => (
            <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">{children}</ul>
          ),
          li: ({ children }) => (
            <li className="flex items-start gap-2 text-[15px] font-medium text-[#14142B]">
              <Check className="mt-1 h-4 w-4 shrink-0 text-[#2F6BFF]" aria-hidden="true" />
              <span>{children}</span>
            </li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="mt-6 squircle-sm border-l-[3px] border-[#2F6BFF] bg-[#F3F6FB] px-5 py-4 text-[14px] font-normal text-[#4B5563]">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2F6BFF] hover:underline"
            >
              {children}
            </a>
          ),
          code: ({ children }) => (
            <code className="rounded-[6px] bg-[#EEF2F7] px-1.5 py-0.5 font-[var(--font-mono)] text-[14px] text-[#14142B]">
              {children}
            </code>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
