const baseUrl = 'http://localhost:3000';
const buildUrl = function (endpoint) {
  return baseUrl + endpoint;
};
const getToken = function () {
  return localStorage.getItem('token');
};

const isLoggedIn = function () {
  if (getToken()) return true;
  else return false;
};
const getHeaders = function () {
  const headers = {};
  if (isLoggedIn()) {
    headers.Authorization = `Bearer ${getToken()}`;
    return headers;
  } else return headers;
};
const request = async function (method, endpoint, data = null) {
  const headers = getHeaders();
  let body = data;

  if (data) {
    body = JSON.stringify(data);
    headers['Content-Type'] = 'application/json';
  }
  const response = await fetch(buildUrl(endpoint), {
    method,
    headers,
    body,
  });
  const result = await response.json();
  if (!response.ok) {
    if (typeof result === 'string') {
      throw new Error(result);
    } else throw new Error(`Request failed with status ${response.status}`);
  }
  return result;
};

async function get(endpoint) {
   return request('GET', endpoint);
}
async function post(endpoint, data) {
  return request('POST', endpoint, data);
}
async function patch(endpoint, data) {
  return request('PATCH', endpoint, data);
}

async function del(endpoint) {
  return request('DELETE', endpoint);
}
