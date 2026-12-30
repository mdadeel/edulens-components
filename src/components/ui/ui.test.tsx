import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { Skeleton } from './Skeleton';

describe('Button', () => {
  test('is type="button" by default, so it never submits a form by accident', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('type')).toBe('button');
  });

  test('passes props through and keeps extra classes', async () => {
    const onClick = vi.fn();
    render(
      <Button variant="secondary" className="w-full" aria-label="Save the draft" onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save the draft' });
    expect(button.className).toContain('w-full');
    expect(button.className).toContain('border');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('a disabled button does not react', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('EmptyState', () => {
  test('shows the title, the reason and the next step', async () => {
    const onAction = vi.fn();
    render(<EmptyState title="Nothing yet" description="Join a course." actionLabel="Browse" onAction={onAction} />);
    expect(screen.getByRole('heading', { name: 'Nothing yet' })).toBeTruthy();
    expect(screen.getByText('Join a course.')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Browse' }));
    expect(onAction).toHaveBeenCalledOnce();
  });

  test('has no button without both a label and a handler', () => {
    const { rerender } = render(<EmptyState title="Nothing yet" description="Join a course." actionLabel="Browse" />);
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<EmptyState title="Nothing yet" description="Join a course." onAction={vi.fn()} />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('ErrorState', () => {
  test('is announced as an alert and offers a retry', async () => {
    const onRetry = vi.fn();
    render(<ErrorState title="Did not load" message="Your progress is safe." onRetry={onRetry} />);
    expect(screen.getByRole('alert').textContent).toContain('Your progress is safe.');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  test('has no retry button without a handler', () => {
    render(<ErrorState title="Did not load" message="Your progress is safe." />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('Skeleton', () => {
  test.each(['courses', 'progress', 'quiz', 'tutor'] as const)('the %s shape tells screen readers it is loading', (variant) => {
    render(<Skeleton variant={variant} />);
    expect(screen.getByRole('status').textContent).toBe('Loading');
  });
});
