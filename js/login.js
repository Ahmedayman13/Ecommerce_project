const loginForm = document.querySelector("#login-form")
const errorBody = document.querySelector("#error")

loginForm.addEventListener("submit",async function(event){
    event.preventDefault()
    errorBody.textContent=""
    const email = document.querySelector("#email").value.trim()
    const password = document.querySelector("#password").value
    if(password==="") {
        errorBody.textContent="Please enter your password"
        return
    }
    if(email===""){
        errorBody.textContent="Please enter your email"
        return
    }
    try {
       const credentials =  await post("/login",{email,password})
        const {accessToken,user}=credentials
        if (!user.isActive){
            errorBody.textContent= "Your account has been banned"
            return
        } 
        saveSession(accessToken,user)
        if(user.role==="admin"){
            window.location.href="/pages/admin.html"
        }else {
            window.location.href="/index.html"
        }
    } catch (error) {
        errorBody.textContent=error.message
    }
})