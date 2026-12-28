type TwentyWebsitePage = 'terms' | 'privacy-policy';

const GRIX_LEGAL_URLS: Record<TwentyWebsitePage, string> = {
  terms: 'https://www.aimytech.co.jp/aimy/termsofservice',
  'privacy-policy': 'https://www.aimytech.co.jp/aimy/privacypolicy',
};

export const getTwentyWebsiteUrl = (
  _locale: string,
  page: TwentyWebsitePage,
): string => GRIX_LEGAL_URLS[page];
