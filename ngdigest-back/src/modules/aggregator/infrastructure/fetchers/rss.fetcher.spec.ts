import { RSS_FEEDS } from './rss.fetcher';

describe('RSS_FEEDS', () => {
  it('uses the feed angulardev.fr declares, not the guessed WordPress /feed/ (404)', () => {
    // Arrange
    const feed = RSS_FEEDS.find((entry) => entry.source === 'angulardev.fr');

    // Assert
    expect(feed?.url).toBe('https://angulardev.fr/rss.xml');
    expect(feed?.language).toBe('fr');
  });

  it('declares every source once, over https', () => {
    // Arrange
    const sources = RSS_FEEDS.map((entry) => entry.source);

    // Assert
    expect(new Set(sources).size).toBe(sources.length);
    expect(RSS_FEEDS.every((entry) => entry.url.startsWith('https://'))).toBe(
      true,
    );
  });
});
