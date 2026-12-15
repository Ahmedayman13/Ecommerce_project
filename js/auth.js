const saveSession = function (token,user){
    localStorage.setItem("token",token)
    localStorage.setItem("user",JSON.stringify(user))
}
const getUser = function(){
    const user = localStorage.getItem("user")
    return user?JSON.parse(user): null
}

const isAdmin = function(){
    const user = getUser()
    if(!user)return false;
    return user.role === "admin"
}
const logout = function(){
    // localStorage.clear() this removes every thing not ok for cart and filter
    localStorage.removeItem("user")
    localStorage.removeItem("token")
    window.location.href= "/index.html"
}
