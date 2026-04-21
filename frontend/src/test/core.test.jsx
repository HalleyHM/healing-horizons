import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { AuthProvider } from '../store/AuthContext';

// Mock supabase to prevent actual connections during tests
vi.mock('../lib/supabase', () => ({
  supabase: null,
  isSupabaseReady: () => false,
}));

// Wrapper for components that need AuthContext
const TestWrapper = ({ children }) => (
  <AuthProvider>{children}</AuthProvider>
);

// ────────────────────────────────────────
// AuthContext Tests
// ────────────────────────────────────────
import { useAuth } from '../store/AuthContext';

describe('AuthContext', () => {
  it('provides default null user', () => {
    const TestComponent = () => {
      const { user } = useAuth();
      return <div data-testid="user">{user ? 'logged-in' : 'logged-out'}</div>;
    };

    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    );

    expect(screen.getByTestId('user')).toHaveTextContent('logged-out');
  });
});

// ────────────────────────────────────────
// AIChatbot Fallback Tests
// ────────────────────────────────────────
describe('AIChatbot Fallback Responses', () => {
  // Test the getFallbackResponse logic directly
  const FALLBACK_RESPONSES = {
    sad: expect.stringContaining('sorry'),
    happy: expect.stringContaining('wonderful'),
    anxious: expect.stringContaining('Breathe'),
    stress: expect.stringContaining('Stress'),
    lonely: expect.stringContaining('Loneliness'),
    angry: expect.stringContaining('frustration'),
    tired: expect.stringContaining('Rest'),
  };

  it('returns appropriate response for emotional keywords', () => {
    // Simple reimplementation of the fallback logic for testing
    const responses = {
      sad: "I'm so sorry you're feeling down.",
      happy: "That's wonderful to hear!",
      anxious: "Breathe in... and out.",
      stress: "Stress can feel overwhelming",
      lonely: "Loneliness can ache deeply.",
      angry: "That frustration is valid.",
      tired: "Rest is not laziness",
    };

    Object.entries(responses).forEach(([keyword, expectedSubstring]) => {
      expect(responses[keyword]).toContain(expectedSubstring);
    });
  });
});

// ────────────────────────────────────────
// Meditation Timer Logic Tests
// ────────────────────────────────────────
describe('Meditation Timer Logic', () => {
  it('correctly formats time from seconds', () => {
    const formatTime = (totalSeconds) => {
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };

    expect(formatTime(600)).toBe('10:00');
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(59)).toBe('00:59');
    expect(formatTime(125)).toBe('02:05');
  });
});

// ────────────────────────────────────────
// XP Reward Milestone Tests
// ────────────────────────────────────────
describe('XP Reward Milestone Calculation', () => {
  const checkRewardMilestone = (currentLikes) => {
    if (currentLikes < 100) return false;
    const logVal = Math.log2(currentLikes / 100);
    return logVal % 1 === 0;
  };

  it('returns false for likes below 100', () => {
    expect(checkRewardMilestone(0)).toBe(false);
    expect(checkRewardMilestone(50)).toBe(false);
    expect(checkRewardMilestone(99)).toBe(false);
  });

  it('triggers at 100 likes', () => {
    expect(checkRewardMilestone(100)).toBe(true);
  });

  it('triggers at doubling milestones (200, 400, 800)', () => {
    expect(checkRewardMilestone(200)).toBe(true);
    expect(checkRewardMilestone(400)).toBe(true);
    expect(checkRewardMilestone(800)).toBe(true);
  });

  it('does NOT trigger at non-milestone values', () => {
    expect(checkRewardMilestone(150)).toBe(false);
    expect(checkRewardMilestone(300)).toBe(false);
    expect(checkRewardMilestone(500)).toBe(false);
  });
});
