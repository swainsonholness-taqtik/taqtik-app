import { publicApiInstance } from '../utils/api';

type ContactUsDetails = {
  email: string;
  message: string;
};

type ContactUsResponse = {
  message: string;
  success: boolean;
  content: {
    id: number;
    email: string;
    message: string;
    status: string;
    submitted_at: Date;
  };
};

export const contactUs = async (data: ContactUsDetails) => {
  const response = await publicApiInstance.post<ContactUsResponse>('/contact-us/', data);
  return response.data;
};
