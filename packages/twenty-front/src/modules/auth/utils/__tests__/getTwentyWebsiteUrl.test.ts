import { getTwentyWebsiteUrl } from '@/auth/utils/getTwentyWebsiteUrl';

describe('getTwentyWebsiteUrl', () => {
  it('returns the AimyTech legal URLs for terms and privacy policy', () => {
    expect(getTwentyWebsiteUrl('en', 'terms')).toBe(
      'https://www.aimytech.co.jp/aimy/termsofservice',
    );
    expect(getTwentyWebsiteUrl('ja-JP', 'privacy-policy')).toBe(
      'https://www.aimytech.co.jp/aimy/privacypolicy',
    );
  });
});
