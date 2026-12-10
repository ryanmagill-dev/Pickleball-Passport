import type { Metadata } from 'next'
import { JsonLd } from '@/components/seo/json-ld'
import { faqCategories } from '@/lib/data/faqs'
import { buildFaqPageJsonLd } from '@/lib/seo/faq-json-ld'
import { metadataFor } from '@/lib/seo/indexable-pages'

export const metadata: Metadata = metadataFor('/faq')

const faqJsonLd = buildFaqPageJsonLd(faqCategories)

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={faqJsonLd} />
      {children}
    </>
  )
}
