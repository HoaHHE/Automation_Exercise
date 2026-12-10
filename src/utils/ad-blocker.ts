import type { Page } from '@playwright/test';

/**
 * automationexercise.com embeds advertisements (Google AdSense/vignette) that can overlay
 * the page and block clicks, leading to flaky tests. Two layers of defense:
 *  1. Block requests to advertising/tracking domains.
 *  2. Hide any remaining ad elements using CSS.
 */
const AD_REQUEST_PATTERN =
  /(googlesyndication|doubleclick|googleadservices|adservice\.google|pagead2|googletagmanager|google-analytics)/i;

const AD_HIDE_CSS = `
  ins.adsbygoogle,
  iframe[id^="aswift"],
  iframe[src*="googlesyndication"],
  #google_vignette,
  .adsbygoogle { display: none !important; visibility: hidden !important; }
`;

export async function blockAds(page: Page): Promise<void> {
  await page.route(AD_REQUEST_PATTERN, (route) => route.abort());

  await page.addInitScript((css: string) => {
    const inject = () => {
      const style = document.createElement('style');
      style.textContent = css;
      (document.head ?? document.documentElement).appendChild(style);
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', inject);
    } else {
      inject();
    }
  }, AD_HIDE_CSS);
}
