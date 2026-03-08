
const container = document.getElementById("container");
const CreateAccount = document.getElementById("register");
const LoginSlider = document.getElementById("login");

CreateAccount.addEventListener("click", () => {
    container.classList.add("active");
});

LoginSlider.addEventListener("click", () => {
    container.classList.remove("active");
});

const Register = document.getElementById("Register_Button");

// Add password viewer Here /////////////////

const passwordInput = document.getElementById("Password");
const passwordInputLogin = document.getElementById("Login_Password");
const togglePassword = document.getElementById("TogglePassword");
const togglePasswordLogin = document.getElementById("TogglePassword_Login");

togglePasswordLogin.addEventListener("click", () => {
    if (passwordInputLogin.type === "password") {
        passwordInputLogin.type = "text";
        togglePasswordLogin.classList.remove("fa-eye");
        togglePasswordLogin.classList.add("fa-eye-slash");
    } else {
        passwordInputLogin.type = "password";
        togglePasswordLogin.classList.remove("fa-eye-slash");
        togglePasswordLogin.classList.add("fa-eye");
    }
});

togglePassword.addEventListener("click", () => {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.classList.remove("fa-eye");
        togglePassword.classList.add("fa-eye-slash");   
    } else {
        passwordInput.type = "password";
        togglePassword.classList.remove("fa-eye-slash");
        togglePassword.classList.add("fa-eye");
    }
});
/////////////////////////////////////////////

const RequirementList = document.querySelectorAll(".Requirement-List li");

const Password_Requirement = [
    { regex: /.{8,}/, index: 0 }, // Minimum 8 Characters
    { regex: /[0-9]/, index: 1 }, // At least 1 number
    { regex: /[a-z]/, index: 2 }, // At least 1 lowercase letter 
    { regex: /[A-Z]/, index: 3 }, // At least 1 uppercase letter 
    { regex: /[^A-Za-z0-9]/, index: 4 }, // At least 1 special character  
];

// Password checker for sign up ////////////////////////////////////////////
passwordInput.addEventListener("keyup", (e) => {
    Password_Requirement.forEach(item => {
        const is_Valid = item.regex.test(e.target.value);
        const RequirementItem = RequirementList[item.index];

        // Update UI
        if (is_Valid) {
            RequirementItem.firstElementChild.className = "fa-solid fa-check";
            RequirementItem.classList.add("Valid");
        } else {
            RequirementItem.firstElementChild.className = "fa-solid fa-circle";
            RequirementItem.classList.remove("Valid");
        }
    });
});


//// REGISTER ME UP BABY ////////////////////////////////////////////////////////////////////////////////////////
Register.addEventListener("click", async (event) => {
    event.preventDefault();

    document.getElementById("Register_Button").style.display = "none";
    document.getElementById("Spinner").style.display = "block";


    const name = document.getElementById("Name").value.trim();
    const email = document.getElementById("Email").value.trim();
    const password = document.getElementById("Password").value.trim();

    // Field check
    if (!name || !email || !password) {
        document.getElementById("Error_Text").innerText = "Brother please fill in all fields"
        //alert("Brother please fill in all fields");
        document.getElementById("Register_Button").style.display = "block";
        document.getElementById("Spinner").style.display = "none";
        return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#\-_=+])[A-Za-z\d@$!%*?&^#\-_=+]{8,}$/;
    if (!passwordRegex.test(password)) {
        document.getElementById("Error_Text").innerText = "Please fufill Password criteria above"
        document.getElementById("Register_Button").style.display = "block";
        document.getElementById("Spinner").style.display = "none";
        return;
    }


    try {
        const response = await fetch("https://cognito-idp.us-east-1.amazonaws.com/", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-amz-json-1.1",
                "X-Amz-Target": "AWSCognitoIdentityProviderService.SignUp"
            },
            body: JSON.stringify({
                ClientId: "2ffol5eauhrrucl0bkga4f4dat",
                Username: email,
                Password: password,
                UserAttributes: [
                    {
                        Name: "email",
                        Value: email
                    },
                    {
                        Name: "name",
                        Value: name
                    }
                ]
            })
        });

        const data = await response.json();

        if (response.ok) {
            document.getElementById("Register_Button").style.display = "block";
            document.getElementById("Spinner").style.display = "none";
            alert("Sign Up Successful brother! Check your email to confirm "); // Maybe add back email veri? //
            console.log("SignUp response:", data);
            container.classList.remove("active");
        } else {
            document.getElementById("Register_Button").style.display = "block";
            document.getElementById("Spinner").style.display = "none";
            document.getElementById("Error_Text").innerText = "Error: " + (data.message || JSON.stringify(data))
            console.error("Cognito error:", data);
        }
    } catch (error) {
        document.getElementById("Register_Button").style.display = "block";
        document.getElementById("Spinner").style.display = "none";
        console.error("Network Error:", error);
        document.getElementById("Error_Text").innerText = "Network error during sign up, boss!"
    }
});

////////////////////////// LOG ME IN BABY ////////////////////////////////////////

const Login_Button = document.getElementById("Login_Button");

Login_Button.addEventListener("click", async (event) => {
    event.preventDefault();

    const Login_Email = document.getElementById("Login_Email").value.trim();
    const Login_Password = document.getElementById("Login_Password").value.trim();

    if (!Login_Email || !Login_Password) {
        document.getElementById("Error_Login").innerText = "Brother please fill all fields up!";
        return;
    }


    document.getElementById("Login_Button").style.display = "none";
    document.getElementById("Spinner_Login").style.display = "block";


    try {
        const Login_Response = await fetch("https://cognito-idp.us-east-1.amazonaws.com/", {
            method: "POST",
            headers: {
                "X-Amz-Target": "AWSCognitoIdentityProviderService.InitiateAuth",
                "Content-Type": "application/x-amz-json-1.1"
            },
            body: JSON.stringify({
                AuthFlow: "USER_PASSWORD_AUTH",
                ClientId: "2ffol5eauhrrucl0bkga4f4dat",
                AuthParameters: {
                    USERNAME: Login_Email,
                    PASSWORD: Login_Password
                }
            })
        })

        const data = await Login_Response.json();

        if (Login_Response.ok) {
            sessionStorage.setItem("idToken", data.AuthenticationResult.IdToken);
            sessionStorage.setItem("accessToken", data.AuthenticationResult.AccessToken);
            sessionStorage.setItem("refreshToken", data.AuthenticationResult.RefreshToken);
            document.getElementById("Login_Button").style.display = "block";
            document.getElementById("Spinner_Login").style.display = "none";
            alert("Logged in brother for now check your session storage to see if token is there!");
            window.location.href = "Homepage.html";
        } else {
            document.getElementById("Login_Button").style.display = "block";
            document.getElementById("Spinner_Login").style.display = "none";
            document.getElementById("Error_Login").innerText = "Error brother: " + (data.message || "Login failed, brother!");
            console.error("Login error:", data);
        }

    } catch (error) {
        document.getElementById("Login_Button").style.display = "block";
        document.getElementById("Spinner_Login").style.display = "none";
        console.error("Network Error:", error);
        document.getElementById("Error_Login").innerText = "Network Error brother try again later";
    }


});

// //////////////////////////////// Email Forget Password ///////////////////////////////////////

// async function ForgotPassword(event) {
//     event.preventDefault();

//     const EmailForgetPassword = document.getElementById("Email_ForgetPassword").value.trim();

//     if (!EmailForgetPassword) {
//         document.getElementById("Error_ForgetPassword").innerText = "Brother please provide your email";
//         return;

//     };

//     document.getElementById("ForgetEmail_Button").style.display = "none";
//     document.getElementById("Spinner_ForgetPassword").style.display = "block";


//     try {
//         const ForgetPasswordEmailResponse = await fetch("https://cognito-idp.us-east-1.amazonaws.com/", {
//             method: "POST",
//             headers: {
//                 "Content-Type": "application/x-amz-json-1.1",
//                 "X-Amz-Target": "AWSCognitoIdentityProviderService.ForgotPassword"
//             },
//             body: JSON.stringify({
//                 ClientId: "2ffol5eauhrrucl0bkga4f4dat",
//                 Username: EmailForgetPassword
//             })
//         });

//         const data = await ForgetPasswordEmailResponse.json();

//         document.getElementById("ForgetEmail_Button").style.display = "block";
//         document.getElementById("Spinner_ForgetPassword").style.display = "none";

//         if (ForgetPasswordEmailResponse.ok) {
//             //alert("If the email exists, a reset code has been sent. Check your inbox brother!");
//             document.getElementById("OldEmail").style.display = "none"
//             var SPAChangePassword = document.getElementById("form-containerSPA")

//             SPAForm = `

//             <form>
//                 <h1 class="title2">Verification</h1>
//                 <p>Enter your OTP code and change to your new password today!</p>
//                 <input type="number" id="OTP_CODE" name="OTP_CODE" placeholder="OTP" required />
//                 <div class="password_Wrapper">
//                     <input type="password" id="Password" class="PasswordField" name="Password" placeholder="New Password" required />
//                     <i id="TogglePassword" class="fa-solid fa-eye"></i>
//                 </div>

//                 <!-- ADD PASSWORD STRENGTH CHECKER HERE -->
//                 <div class="Content">
//                     <p>Password must contain</p>
//                     <ul class="Requirement-List">
//                         <li>
//                             <i class="fa-solid fa-circle"></i>
//                             <span>At least 8 characters long</span>
//                         </li>

//                         <li>
//                             <i class="fa-solid fa-circle"></i>
//                             <span>At least 1 number (0...9)</span>
//                         </li>

//                         <li>
//                             <i class="fa-solid fa-circle"></i>
//                             <span>At least 1 lowercase letter (a...z)</span>
//                         </li>

//                         <li>
//                             <i class="fa-solid fa-circle"></i>
//                             <span>At least 1 Uppercase Letter (A...Z)</span>
//                         </li>

//                         <li>
//                             <i class="fa-solid fa-circle"></i>
//                             <span>At least 1 special symbol (!...$)</span>
//                         </li>
//                     </ul>
//                 </div>

//                 <p id = "Reset_Error"></p>
//                 <button type = "submit">Reset Password</button> 

//             </form>
//             `
//             SPAChangePassword.innerHTML = SPAForm;


//         } else {
//             document.getElementById("Error_ForgetPassword").innerText = "Error: " + (data.message || JSON.stringify(data));
//         }

//     } catch (error) {
//         document.getElementById("ForgetEmail_Button").style.display = "block";
//         document.getElementById("Spinner_ForgetPassword").style.display = "none";
//         document.getElementById("Error_ForgetPassword").innerText = "Network error during forgot password!";
//         console.error("Error:", error);
//     }
// }


/* ================================= HOMEPAGE STUFF BABY =============================================== */

// let submenu = document.getElementById("SubMenu");

// function ToggleMenu(){
//     submenu.classList.toggle("open-menu");
// }

