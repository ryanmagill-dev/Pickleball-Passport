import type { FAQCategory } from '@/lib/data/faqs';

/**
 * FAQPage JSON-LD built from the same data the /faq page renders (lib/data/faqs.ts).
 * Answer text is the page's paragraphs joined with a space. Link buttons are not part of the answer.
 */
export function buildFaqPageJsonLd(categories: readonly FAQCategory[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: categories.flatMap((category) =>
      category.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer.join(' '),
        },
      })),
    ),
  };
}
