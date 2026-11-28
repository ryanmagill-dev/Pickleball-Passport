import { fireEvent, render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TripCostHelper } from '@/components/marketing/trip-cost-helper';
import { TRIP_HELPER_PAUSED_ANSWER } from '@/lib/trip-helper/public-copy';

describe('TripCostHelper', () => {
  it('shows the published fallback and the reserve link when the helper cannot answer', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 402,
      json: async () => ({
        answer: TRIP_HELPER_PAUSED_ANSWER,
        source: 'fallback',
        cta: { href: '/reserve', label: 'Talk to our team' },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const view = render(<TripCostHelper pagePath="/thailand-pickleball-calculator" />);
    expect(view.getByText(/calculator on this page stays available/i)).toBeTruthy();

    fireEvent.change(view.getByLabelText('Ask what a trip costs'), {
      target: { value: 'What does the January trip actually cost?' },
    });
    fireEvent.click(view.getByRole('button', { name: 'Ask' }));

    await waitFor(() => {
      expect(view.getByText(/\$5,500/)).toBeTruthy();
    });
    expect(view.getByText(/free monthly allowance resets/)).toBeTruthy();
    expect(view.getByRole('link', { name: 'Talk to our team' }).getAttribute('href')).toBe('/reserve');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/trip-helper',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('ignores a cta that leaves the site', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          answer: 'January 14 to 22, 2027 is $5,500 per person, paid in full.',
          source: 'ai',
          cta: { href: 'https://example.com/phish', label: 'Pay here' },
        }),
      })
    );

    const view = render(
      <TripCostHelper variant="compact" pagePath="/trips/bangkok-chiang-mai/january-14-2027" />
    );
    fireEvent.change(view.getByLabelText('Ask what this trip costs'), {
      target: { value: 'Cost?' },
    });
    fireEvent.click(view.getByRole('button', { name: 'Ask' }));

    await waitFor(() => {
      expect(view.getByRole('link', { name: 'Talk to our team' })).toBeTruthy();
    });
    expect(view.getByRole('link', { name: 'Talk to our team' }).getAttribute('href')).toBe('/reserve');
    expect(view.queryByText('Pay here')).toBeNull();
  });
});
