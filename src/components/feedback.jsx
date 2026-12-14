import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';

const FALLBACK = 'Something went wrong. Please try again.';

// The most useful message from an axios error (the API's `message`, then plain-text bodies).
export function getErrorMessage(error, fallback = FALLBACK) {
  const data = error?.response?.data;
  if (data?.message) return data.message;
  if (typeof data === 'string' && data) return data;
  return error?.message || fallback;
}

export function notifySuccess(message, title = 'Success') {
  notifications.show({ color: 'green', title, message: String(message ?? 'Done') });
}

export function notifyError(message, title = 'Something went wrong') {
  notifications.show({ color: 'red', title, message: String(message ?? FALLBACK) });
}

// Confirm dialog; while onConfirm runs, the confirm button spins and the dialog can't be dismissed.
// Errors thrown by onConfirm are shown as an error notification.
export function confirmAction({ title, message, confirmLabel = 'Confirm', color = 'brand', onConfirm }) {
  const modalId = modals.openConfirmModal({
    title,
    centered: true,
    children: <Text size="sm">{message}</Text>,
    labels: { confirm: confirmLabel, cancel: 'Cancel' },
    confirmProps: { color },
    closeOnConfirm: false,
    onConfirm: async () => {
      modals.updateModal({
        modalId,
        confirmProps: { color, loading: true },
        cancelProps: { disabled: true },
        closeOnClickOutside: false,
        closeOnEscape: false,
        withCloseButton: false,
      });
      try {
        await onConfirm();
      } catch (error) {
        notifyError(getErrorMessage(error));
      } finally {
        modals.close(modalId);
      }
    },
  });
  return modalId;
}
