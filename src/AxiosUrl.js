// The backend address comes from REACT_APP_API_URL in the .env file.
// Create React App reads it when the dev server or build starts, so restart after changing it.
export const getAxiosLink = () => {
  const apiUrl = process.env.REACT_APP_API_URL;
  if (!apiUrl) {
    console.error(
      'REACT_APP_API_URL is not set. Add it to the .env file, e.g. REACT_APP_API_URL=http://localhost:8080/api'
    );
    return '';
  }
  // No trailing slash, so `getAxiosLink() + "/auth"` stays a clean path.
  return apiUrl.replace(/\/+$/, '');
};
