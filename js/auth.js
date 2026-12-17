const saveSession = function (token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};
const getUser = function () {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

const isAdmin = function () {
  const user = getUser();
  if (!user) return false;
  return user.role === 'admin';
};
const logout = function () {
  // localStorage.clear() this removes every thing not ok for cart and filter
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  window.location.href = '/index.html';
};

const requireLogin = async function () {
  const tokenCheck = localStorage.getItem('token');
  const userCheck = localStorage.getItem('user');
  if (tokenCheck === null || userCheck === null) {
    window.location.replace('/pages/login.html');
    return null ;
  }
  const id = JSON.parse(userCheck).id;
  let freshUser 
  try {
    freshUser = await get(`/users/${id}`);
  } catch (error) {
    freshUser = null; // request failed: same as not logged in
  }
  if (!freshUser || freshUser.isActive === false) {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    window.location.replace('/pages/login.html');
    return null;
  } else return freshUser;
};
const requireAdmin = async function () {
  const freshUser = await requireLogin();
  if (!freshUser) return null;
  if (freshUser.role !== 'admin') {
    window.location.replace('/index.html');
    return null;
  } else return freshUser;
};
