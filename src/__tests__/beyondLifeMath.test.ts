import { describe, it, expect } from 'vitest';
import {
  SUPERMARKET_BUDGET,
  EXPECTED_TOTAL,
  EXPECTED_CHANGE,
  SUPERMARKET_PRODUCTS,
} from '../beyond-life/supermarketData';
import { DEFAULT_PEER_POSTS } from '../utils/adminStore';

describe('Beyond Life Supermarket Math Invariants', () => {
  it('required groceries sum to ₹165 with ₹35 change from ₹200 budget', () => {
    const requiredItems = SUPERMARKET_PRODUCTS.filter((p) => p.required);
    const total = requiredItems.reduce((sum, item) => sum + item.price, 0);

    expect(requiredItems.length).toBe(4);
    expect(total).toBe(EXPECTED_TOTAL);
    expect(total).toBe(165);
    expect(SUPERMARKET_BUDGET - total).toBe(EXPECTED_CHANGE);
    expect(SUPERMARKET_BUDGET - total).toBe(35);
    expect(total <= SUPERMARKET_BUDGET).toBe(true);
  });

  it('identifies when adding optional extras exceeds the ₹200 budget', () => {
    const allItemsTotal = SUPERMARKET_PRODUCTS.reduce((sum, item) => sum + item.price, 0);
    expect(allItemsTotal).toBeGreaterThan(SUPERMARKET_BUDGET);
  });
});

describe('Kindred Circle Seed Data Integrity', () => {
  it('provides warm default peer posts with non-negative reaction counts', () => {
    expect(DEFAULT_PEER_POSTS.length).toBeGreaterThanOrEqual(3);
    for (const post of DEFAULT_PEER_POSTS) {
      expect(post.id).toBeTruthy();
      expect(post.text.length).toBeGreaterThan(10);
      expect(post.reactions.hug).toBeGreaterThanOrEqual(0);
      expect(post.reactions.cheer).toBeGreaterThanOrEqual(0);
    }
  });
});
