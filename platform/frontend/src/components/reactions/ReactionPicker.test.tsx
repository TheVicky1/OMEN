import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ReactionPicker } from './ReactionPicker';
import { ALLOWED_EMOJIS, HORROR_REACTION_META } from '../../services/collaborationProtocol';

describe('ReactionPicker', () => {
  it('renders all 6 horror emojis with descriptive accessible labels', () => {
    render(
      <ReactionPicker
        isOpen={true}
        onClose={vi.fn()}
        onSelectEmoji={vi.fn()}
        canSend={true}
      />
    );

    const buttons = screen.getAllByRole('menuitem');
    expect(buttons.length).toBe(6);

    for (const emoji of ALLOWED_EMOJIS) {
      const meta = HORROR_REACTION_META[emoji];
      const btn = screen.getByRole('menuitem', { name: `React with ${meta.label}` });
      expect(btn).toBeTruthy();
      expect(btn.textContent).toBe(emoji);
    }
  });

  it('triggers onSelectEmoji and closes when clicked outside cooldown', () => {
    const onSelectEmoji = vi.fn();
    const onClose = vi.fn();
    render(
      <ReactionPicker
        isOpen={true}
        onClose={onClose}
        onSelectEmoji={onSelectEmoji}
        canSend={true}
        isCooldownActive={false}
      />
    );

    fireEvent.click(screen.getByRole('menuitem', { name: 'React with Ghost' }));
    expect(onSelectEmoji).toHaveBeenCalledWith('👻');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows visual cooldown feedback and blocks clicks while isCooldownActive is true', () => {
    const onSelectEmoji = vi.fn();
    const onClose = vi.fn();
    render(
      <ReactionPicker
        isOpen={true}
        onClose={onClose}
        onSelectEmoji={onSelectEmoji}
        canSend={true}
        isCooldownActive={true}
      />
    );

    const ghostBtn = screen.getByRole('menuitem', { name: 'React with Ghost' });
    expect(ghostBtn.getAttribute('aria-disabled')).toBe('true');
    expect(ghostBtn.getAttribute('title')).toContain('Cooldown active');

    fireEvent.click(ghostBtn);
    expect(onSelectEmoji).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});

