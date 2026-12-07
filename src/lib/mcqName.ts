// Subject/category names that already end in "MCQs" (e.g. "Medical Sciences MCQs") would read
// "Medical Sciences MCQs MCQs" once a template appends the word. Strip it before appending.
export const mcqName = (name: string | null | undefined): string => (name || '').replace(/\s*MCQs?\s*$/i, '').trim() || (name || '');
