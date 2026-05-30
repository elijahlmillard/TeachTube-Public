// Tells TypeScript how to handle PDF and DOCX imports
// Without this, require('../assets/pdfs/file.pdf') throws a type error
// TypeScript sees this file automatically — no import needed anywhere
declare module '*.pdf' {
  const content: string;
  export default content;
}

declare module '*.docx' {
  const content: string;
  export default content;
}