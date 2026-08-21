/**
 * Helper to get the Given Name (Tên chính) in Vietnamese
 * E.g., "Nguyễn Văn An" -> "An"
 * "Trần Thị Bích Ngọc" -> "Ngọc"
 * "Lê Hoàng Minh Khôi" -> "Khôi"
 */
export function getVietnameseFirstName(fullName: string): string {
  if (!fullName) return '';
  const parts = fullName.trim().split(/\s+/);
  return parts[parts.length - 1] || fullName;
}

/**
 * Sort names by Vietnamese Alphabetical order of Given Name (Tên chính), then Middle/Last name
 */
export function sortNamesByVietnameseAlphabet(names: string[]): string[] {
  return [...names].sort((a, b) => {
    const firstNameA = getVietnameseFirstName(a);
    const firstNameB = getVietnameseFirstName(b);

    // Primary sort by First Name (Tên)
    const compareFirstName = firstNameA.localeCompare(firstNameB, 'vi', { sensitivity: 'base' });
    if (compareFirstName !== 0) {
      return compareFirstName;
    }

    // Secondary sort by full string
    return a.localeCompare(b, 'vi', { sensitivity: 'base' });
  });
}

/**
 * Sort student objects by Vietnamese Alphabetical order of Given Name (Tên chính)
 */
export function sortStudentsByVietnameseAlphabet<T extends { name: string }>(students: T[]): T[] {
  return [...students].sort((a, b) => {
    const firstNameA = getVietnameseFirstName(a.name);
    const firstNameB = getVietnameseFirstName(b.name);

    const compareFirstName = firstNameA.localeCompare(firstNameB, 'vi', { sensitivity: 'base' });
    if (compareFirstName !== 0) {
      return compareFirstName;
    }

    return a.name.localeCompare(b.name, 'vi', { sensitivity: 'base' });
  });
}
