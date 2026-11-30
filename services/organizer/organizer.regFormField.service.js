import api from "@/lib/api";

export const getOrganizerRegistrationFormFields = async (eventId) => {
  const { data } = await api.get(`/organizer/registration-form-field/${eventId}`);
  return data;
};

export const createOrganizerRegistrationFields = async (fields) => {
  const { data } = await api.post(`/organizer/registration-form-field`, fields);
  return data;
};

export const updateOrganizerRegistrationFields = async (eventId, fields) => {
  const { data } = await api.patch(`/organizer/registration-form-field/${eventId}`, fields);
  return data;
};

export const deleteOrganizerRegistrationField = async (registrationFormFieldId) => {
  return await api.delete(`/organizer/registration-form-field/${registrationFormFieldId}`);
};
