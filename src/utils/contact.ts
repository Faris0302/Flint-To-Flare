export type ContactTopic =
  | 'Order & Sizing Help'
  | 'Jewellery & Home Commissions'
  | 'Pickleball Club & Wholesale'
  | 'General Studio Inquiry';

export const CONTACT_TOPICS: ContactTopic[] = [
  'Order & Sizing Help',
  'Jewellery & Home Commissions',
  'Pickleball Club & Wholesale',
  'General Studio Inquiry',
];

export interface ContactFormState {
  fullName: string;
  email: string;
  topic: ContactTopic;
  orderReference: string;
  message: string;
}

export type ContactFieldErrors = Partial<Record<keyof ContactFormState, string>>;

export function validateContactForm(form: ContactFormState): {
  valid: boolean;
  errors: ContactFieldErrors;
} {
  const errors: ContactFieldErrors = {};

  if (form.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(form.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!CONTACT_TOPICS.includes(form.topic)) {
    errors.topic = 'Please choose an inquiry topic.';
  }

  if (form.message.trim().length < 10) {
    errors.message = 'Please share a bit more detail (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
