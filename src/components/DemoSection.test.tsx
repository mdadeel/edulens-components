import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { DemoSection } from './DemoSection';

/** A child with its own state, like a half-finished quiz. */
function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      Clicked {count}
    </button>
  );
}

function renderSection() {
  return render(
    <DemoSection
      id="quiz"
      isActive
      title="Quiz"
      description="A short quiz."
      skeleton="quiz"
      empty={{ title: 'No quiz yet', description: 'Pick a chapter.', actionLabel: 'Browse chapters' }}
      error={{ title: 'The quiz did not load', message: 'Try again.' }}
    >
      <Counter />
    </DemoSection>,
  );
}

const pick = (name: string) => userEvent.click(screen.getByRole('button', { name }));

test('the state switch shows one state at a time and marks the pressed one', async () => {
  renderSection();
  expect(screen.getByRole('region', { name: 'Quiz' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Normal' }).getAttribute('aria-pressed')).toBe('true');

  await pick('Loading');
  expect(screen.getByRole('status')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /Clicked/ })).toBeNull(); // hidden, so not in the accessibility tree

  await pick('Empty');
  expect(screen.getByRole('heading', { name: 'No quiz yet' })).toBeTruthy();
  expect(screen.queryByRole('status')).toBeNull();

  await pick('Error');
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Error' }).getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByRole('button', { name: 'Normal' }).getAttribute('aria-pressed')).toBe('false');
});

test('switching to Error and back keeps the child state', async () => {
  renderSection();
  await pick('Clicked 0');
  await pick('Clicked 1');

  await pick('Error');
  await pick('Normal');
  expect(screen.getByRole('button', { name: 'Clicked 2' })).toBeTruthy();
});

describe('reload', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
  const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  test('Try again shows loading, then the content', () => {
    vi.useFakeTimers();
    renderSection();
    press('Error');
    press('Try again');
    expect(screen.getByRole('status')).toBeTruthy();
    wait(900);
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.getByRole('button', { name: 'Clicked 0' })).toBeTruthy();
  });

  test('a second reload restarts the wait instead of finishing early', () => {
    vi.useFakeTimers();
    renderSection();
    press('Empty');
    press('Browse chapters');
    wait(500);
    press('Empty');
    press('Browse chapters');
    expect(vi.getTimerCount()).toBe(1);

    wait(500); // 1000 ms after the first press, but only 500 ms after the second
    expect(screen.getByRole('status')).toBeTruthy();
    wait(400);
    expect(screen.queryByRole('status')).toBeNull();
  });

  test('no timer is left running after the section is removed', () => {
    vi.useFakeTimers();
    const { unmount } = renderSection();
    press('Error');
    press('Try again');
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
