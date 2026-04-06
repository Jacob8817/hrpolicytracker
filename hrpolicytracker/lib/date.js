import {
  format,
  formatDistanceToNowStrict,
  isBefore,
  startOfDay,
} from "date-fns";

export function formatDate(value) {
  if (!value) {
    return "Not set";
  }

  return format(new Date(value), "dd MMM yyyy");
}

export function formatDateTime(value) {
  if (!value) {
    return "Not set";
  }

  return format(new Date(value), "dd MMM yyyy, HH:mm");
}

export function toDateInputValue(value) {
  if (!value) {
    return "";
  }

  return format(new Date(value), "yyyy-MM-dd");
}

export function getRelativeDueText(value) {
  if (!value) {
    return "No date";
  }

  return formatDistanceToNowStrict(new Date(value), { addSuffix: true });
}

export function isOverdue(value) {
  if (!value) {
    return false;
  }

  return isBefore(new Date(value), startOfDay(new Date()));
}

export function formatBytes(value) {
  if (typeof value !== "number") {
    return "Unknown";
  }

  if (value < 1024) {
    return `${value} B`;
  }

  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`;
  }

  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatPercent(value) {
  return `${Math.round(value)}%`;
}
