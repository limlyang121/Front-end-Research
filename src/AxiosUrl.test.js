import { getAxiosLink } from './AxiosUrl';

const ORIGINAL = process.env.REACT_APP_API_URL;

afterEach(() => {
  if (ORIGINAL === undefined) delete process.env.REACT_APP_API_URL;
  else process.env.REACT_APP_API_URL = ORIGINAL;
  jest.restoreAllMocks();
});

test('reads the backend address from REACT_APP_API_URL', () => {
  process.env.REACT_APP_API_URL = 'https://api.example.com/api';
  expect(getAxiosLink()).toBe('https://api.example.com/api');
});

test('drops a trailing slash so paths like "/auth" join cleanly', () => {
  process.env.REACT_APP_API_URL = 'https://api.example.com/api/';
  expect(getAxiosLink()).toBe('https://api.example.com/api');
});

test('explains what to do when the address is missing', () => {
  delete process.env.REACT_APP_API_URL;
  const error = jest.spyOn(console, 'error').mockImplementation(() => {});
  expect(getAxiosLink()).toBe('');
  expect(error).toHaveBeenCalledWith(expect.stringContaining('REACT_APP_API_URL'));
});
