const form = document.querySelector("#register-form")
const errorBox = document.querySelector('#error')
form.addEventListener("submit",async (event)=>{
    event.preventDefault()
    errorBox.textContent = ""
    const name = document.querySelector("#name").value.trim()
    const email = document.querySelector("#email").value.trim()
    const password = document.querySelector("#password").value
    const confirmPassword = document.querySelector('#confirm').value

    if (!name) {
        errorBox.textContent = "Name is required"
        return
    } if (!email){
        errorBox.textContent= "Email is required"
        return
    } if (!password){
        errorBox.textContent="Password is required"
        return
    }if (password.length<6) {
        errorBox.textContent = "Password must be at least 6 characters"
        return
    }
    if (password!== confirmPassword){
        errorBox.textContent = "Passwords do not match"
        return
    } 
    try {
        await post("/register",{name,email,password,role:"user",isActive: true})
        window.location.href= "/pages/login.html"
        
    } catch (error) {
        errorBox.textContent=error.message
    }
})