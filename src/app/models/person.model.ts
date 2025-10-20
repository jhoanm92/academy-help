export interface Person {
  person_type: 'NATURAL' | 'JURIDICA';
  document_type: string;
  document_number: string;
  user?: string; // opcional, si es tipo NATURAL
}
