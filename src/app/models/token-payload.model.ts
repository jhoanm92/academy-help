export interface TokenPayload {
  person_type: string;
  document_type: string;
  document_number: string;
  user?: string;
  helpId: string;
  iss: string;
  aud: string;
  iat: number;
  exp: number;
  nonce: string;
}
