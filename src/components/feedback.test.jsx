import { act } from 'react';
import { fireEvent, renderWithProviders, screen, waitFor } from '../test-utils';
import { confirmAction, getErrorMessage } from './feedback';

test('onConfirm runs only after the user confirms', async () => {
  const onConfirm = jest.fn().mockResolvedValue(undefined);
  renderWithProviders(<div />);
  act(() => {
    confirmAction({ title: 'Delete paper?', message: 'This cannot be undone.', confirmLabel: 'Delete', onConfirm });
  });
  expect(await screen.findByText('This cannot be undone.')).toBeInTheDocument();
  expect(onConfirm).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
});

test('onConfirm never runs when the user cancels', async () => {
  const onConfirm = jest.fn();
  renderWithProviders(<div />);
  act(() => {
    confirmAction({ title: 'Delete paper?', message: 'Sure?', confirmLabel: 'Delete', onConfirm });
  });
  fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
  await waitFor(() => expect(screen.queryByText('Sure?')).not.toBeInTheDocument());
  expect(onConfirm).not.toHaveBeenCalled();
});

test('getErrorMessage prefers the API message', () => {
  expect(getErrorMessage({ response: { data: { message: 'Title taken' } } })).toBe('Title taken');
  expect(getErrorMessage({ response: { data: 'Plain text' } })).toBe('Plain text');
  expect(getErrorMessage(new Error('Network Error'))).toBe('Network Error');
  expect(getErrorMessage(undefined)).toBe('Something went wrong. Please try again.');
});
