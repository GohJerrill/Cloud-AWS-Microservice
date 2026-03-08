let isAdmin = false
var UserAccessToken = sessionStorage.getItem("accessToken");


function ToggleMenu() {
    let submenu = document.getElementById("SubMenu");
    submenu.classList.toggle("open-menu");
}

async function LogOut() {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("refreshToken");
    sessionStorage.removeItem("idToken")
    alert("Sucessfully logged out")
    window.location.href = "Login-Cognito.html";
}

function TogglePopUp() {
    document.getElementById("Popup1").classList.toggle("active")
}



async function DeleteUser() {
    var APIURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/DeleteUser";
    var UserAccessToken = sessionStorage.getItem("accessToken");

    if (!UserAccessToken) {
        alert("No Access token found, please try again boy");
        return
    }

    try {
        const DeleteResponse = await fetch(APIURL, {
            method: "DELETE",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        var data = await DeleteResponse.json() // Await the JSON parsing

        if (DeleteResponse.ok) {
            alert("Account Deleted Sucessully. Redirecting you back");
            sessionStorage.removeItem("accessToken");
            sessionStorage.removeItem("refreshToken");
            sessionStorage.removeItem("idToken");
            window.location.href = "Login-Cognito.html";
        } else {
            console.error("Delete Failed: ", data);
            alert("Failed to delete user");
        }
    } catch (error) {
        console.error("Network Error", error);
        alert("Network Error while deleting: " + error.message); // Use + for string concatenation with error objects
    }
}

function RenderProfile(data) {
    DynamicProfile = document.getElementById("User_Information")
    var Output = ""


    if (isAdmin) {

        Output = `
    
            <div class="User_Photo">
                <img class="UserProfile" src=${data.profile_image} alt="">
            </div>
    
            <div class="User_MetaData">
                <div id="Username">
                    <h1>${data.username}</h1>
                </div>
                <p class = "Email">${data.Email}</p>
                <div class="Button">
                    <button onclick="LogOut()">Logout</button>
                </div>
            </div>
        `


    } else {

        Output = `

            <div class="User_Photo">
                <img class="UserProfile" src=${data.profile_image} alt="">
                <p onclick = "TogglePopUp()" class = "Edit_Profile">Edit?</p>
            </div>
    
            <div class="User_MetaData">
                <div id="Username">
                    <h1>${data.username}</h1>
                    <img onclick = "Edit_Name_Get()" id="editUsername" src="Images/Edit.png" alt="">
                </div>
                <p class = "Email">${data.Email}</p>
                <div class="Button">
                    <button onclick="LogOut()">Logout</button>
                </div>
            </div>

        `
    }

    DynamicProfile.innerHTML = Output;

}

async function Edit_Name_Get() {

    var APIURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/getProfileImage";


    try {
        const GetNameEmailResponse = await fetch(APIURL, {
            method: "GET",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        GetNameEmailData = await GetNameEmailResponse.json();

        if (GetNameEmailResponse.ok) {

            var EditNameGet = document.getElementById("Username");
            var output = ""

            output = `

            <div class="Edit_Baby">
                <input type="text" id="EditUsername" class="EditComment" value="${GetNameEmailData.username}">
                    <div class="ButtonCancel">
                        <button onclick="CancelUsernameEdit('${GetNameEmailData.username}', '${GetNameEmailData.Email}')">Cancel</button>
                    </div>
                    <div class="Button">
                        <button onclick="SaveUsernameEdit()">Save</button>
                    </div>
                </div>

        `
            EditNameGet.innerHTML = output;
        } else {
            console.log("User is not logged in")

        }
    } catch (error) {
        console.error("Network Error: ", error);

    }
}

function CancelUsernameEdit(originalUsername, email) {
    const usernameContainer = document.getElementById("Username");

    usernameContainer.innerHTML = `
            <h1> ${originalUsername}</h1>
                <img onclick="Edit_Name_Get()" id="editUsername" src="Images/Edit.png" alt="">
    `;


    document.querySelector(".Email").innerText = email;
}


async function SaveUsernameEdit() {

    const newname = document.getElementById("EditUsername").value;

    if (!newname.trim()) {
        alert("Username cannot be empty.");
        return;
    }

    try {
        var APIURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/UpdateUser"

        const UsernameChangeResponse = await fetch(APIURL, {
            method: "PUT",
            headers: {
                "Authorization": UserAccessToken,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name: newname })
        });

        const UsernameChangedata = await UsernameChangeResponse.json();

        if (UsernameChangeResponse.ok) {
            const usernameContainer = document.getElementById("Username");
            usernameContainer.innerHTML = `
                    <h1>${newname}</h1>
                    <img onclick="Edit_Name_Get()" id="editUsername" src="Images/Edit.png" alt="">
                        `;
        } else {
            console.error("Update failed:", UsernameChangedata);
            alert("Failed to update username. Please try again.");
        }
    } catch (error) {
        console.error("Network error:", error);
        alert("Network error occurred while updating username.");
    }
}

async function handleImageUpload(event) {
    const file = event.target.files[0];

    if (!file) {
        alert("No File Selected");
        return
    }

    const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];

    if (!allowedTypes.includes(file.type)) {
        alert("Only PNG, JPEG, and JPG images are allowed.");
        return;
    }

    const reader = new FileReader();

    reader.onloadend = async () => {
        const base64String = reader.result.split(',')[1];

        try {

            var APIURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/PostProfilePictures"

            const PostImageResponse = await fetch(APIURL, {
                method: "POST",
                headers: {
                    "Authorization": UserAccessToken,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    file_name: file.name,
                    image_base64: base64String
                })
            });

            const PostImageData = await PostImageResponse.json();

            if (PostImageResponse.ok) {
                alert("Profile picture uploaded successfully!");
                location.reload();
            } else {
                var Error_Text = document.getElementById("Error_Text");
                Error_Text.style.display = "block"
                Error_Text.innerText = PostImageData.message
            }


        } catch (error) {
            console.error("Upload error:", error);
            alert("Error uploading image.");
        }
    };

    reader.readAsDataURL(file);
}


async function DeleteProfileImage() {
    var APIURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/ProfileImageDelete";

    if (!UserAccessToken) {
        alert("No access token found. Please login again.");
        return;
    }

    try {
        const DeleteProfileImageResponse = await fetch(APIURL, {
            method: "DELETE",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        const DeleteProfileImageResult = await DeleteProfileImageResponse.json()

        if (DeleteProfileImageResponse.ok) {
            alert("Sucessfully changed profile picture");
            location.reload()
        } else {
            var Error_Text = document.getElementById("Error_Text");
            Error_Text.style.display = "block"
            Error_Text.innerText = DeleteProfileImageResult.message
        }
    } catch (error) {
        console.error("Error deleting profile picture:", error);
        alert("Network error while deleting profile picture.");

    }


}


function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload);
    } catch (e) {
        console.error("Invalid token", e);
        return null;
    }
}


window.onload = async () => {



    if (!UserAccessToken) {
        alert("Access denied. Please log in first.");
        window.location.href = "Login-Cognito.html";
        return;
    }


    const decoded = parseJwt(UserAccessToken);

    if (decoded && decoded["cognito:groups"] && decoded["cognito:groups"].includes("Admin")) {
        isAdmin = true;


    }

    async function ValidateToken() {
        try {
            var SecurityAPI = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/getProfileImage"
            var response = await fetch(SecurityAPI, {
                method: "GET",
                headers: {
                    "Authorization": UserAccessToken
                }
            });

            if (response.status === 401) {
                alert("Session expired or invalid token. Please login again.");
                sessionStorage.clear();
                window.location.href = "Login-Cognito.html";
                return;
            } else {
                document.body.style.display = "block";
                GetUserInfo();
            }
        } catch (error) {
            console.error("Network error", error);
            alert("Unable to verify session. Please login again.");
            sessionStorage.clear();
            window.location.href = "Login-Cognito.html";
        }
    }

    if (isAdmin) {
        const favSection = document.querySelector(".Favourites");
        if (favSection) {
            favSection.style.display = "none";
        }
    }


    async function GetUserInfo() {
        var APIURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/getProfileImage";
        var UserAccessToken = sessionStorage.getItem("accessToken");

        try {
            const UserResponse = await fetch(APIURL, {
                method: "GET",
                headers: {
                    "Authorization": UserAccessToken
                }
            });

            var data = await UserResponse.json();

            if (UserResponse.ok) {
                var ProfileFunction = document.getElementById("UserProfile");
                var OutputUser = ""
                LoggedInUser = data.User_ID;

                OutputUser = `
                        <img src=${data.profile_image} class="UserPicture" onclick="ToggleMenu()">

                            <div class="Sub-Menu-Wrap" id="SubMenu">

                                <div class="Sub-Menu">

                                    <div class="user-info">
                                        <!--Make it dynamic Here -->
                                        <img src= ${data.profile_image} alt="">
                                            <h3>${data.username}</h3>
                                    </div>

                                    <hr>
                                        <a href="Profile.html" class="sub-menu-link">
                                            <img src="Images/user (1).png" alt="">
                                                <p>Edit Profile</p>
                                                <span>></span>
                                        </a>
                                        <a href="#" class="sub-menu-link">
                                            <img src="Images/Help.png" alt="">
                                                <p>Help and Support</p>
                                                <span>></span>
                                        </a>
                                        <a href="#" class="sub-menu-link">
                                            <img src="Images/logout (1).png" alt="">
                                                <p onclick="LogOut()">Log Out</p>
                                                <span>></span>
                                        </a>
                                        <a href="#" class="sub-menu-link">
                                            <img src="Images/Delete.png" alt="">
                                                <p onclick="DeleteUser()">Delete Account</p>
                                                <span>></span>
                                        </a>
                                </div>
                            </div>
                            `
                ProfileFunction.innerHTML = OutputUser;
                RenderProfile(data)
            } else {
                console.log("User is not logged in")
            }
        } catch (error) {
            console.error("Network Error: ", error);
        }
    }

    async function Favourites() {
        var APIURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/favourites";
        var UserAccessToken = sessionStorage.getItem("accessToken");

        try {
            const FavouritesResponse = await fetch(APIURL, {
                method: "GET",
                headers: {
                    "Authorization": UserAccessToken
                }
            });

            const FavouritesData = await FavouritesResponse.json();

            if (FavouritesResponse.ok) {
                var Dynamic = document.getElementById("DynamicFavourites");
                var Output = ""

                if (!FavouritesData || FavouritesData.length === 0) {
                    return;
                } else {

                    for (var i = 0; i < FavouritesData.length; i++) {

                        Output += `
                        
                        <a href = "Favourite.html">
                            <div class="Favourite_Team">
                                <img class="Team_Logo" src= ${FavouritesData[i].TP_Logo} alt="">
                                <h2>${FavouritesData[i].TP_CCA_Name}</h2>
                            </div>
                        </a>
                        
                        `
                    }
                }


                Dynamic.innerHTML = Output;
            } else {
                console.error("Failed to fetch data: ", FavouritesData)
            }
        } catch (error) {
            console.error("Network error Ai: ", error);
            alert("There is a error while fetching favourites")
        }

    }


    async function RenderPopupInfo() {
        var APIURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/getProfileImage";
        var UserAccessToken = sessionStorage.getItem("accessToken");

        try {
            const PopupResponse = await fetch(APIURL, {
                method: "GET",
                headers: {
                    "Authorization": UserAccessToken
                }
            });

            var PopupData = await PopupResponse.json();

            if (PopupResponse.ok) {
                var ProfilePopup = document.getElementById("Content");
                var Ouput = ""

                Ouput = `
                            <h1>Edit Profile</h1>
                            <div class="Image">
                                <img class="Profile_Image" src="${PopupData.profile_image}" alt="">
                            </div>
                            <input type="file" id="file" onchange="handleImageUpload(event)">
                                <label class="ChoosePicture" for="file">Choose Picture</label>

                                <p id="Error_Text">This is a error Text</p>

                                <div class="Button_Delete">
                                    <button onclick="DeleteProfileImage()">Delete Image</button>
                                </div>

                                <div class="Button_Cancel">
                                    <button onclick="TogglePopUp()">Cancel</button>
                                </div>
                                `
                ProfilePopup.innerHTML = Ouput;
            } else {
                console.log("User is not logged in")
            }
        } catch (error) {
            console.error("Network Error: ", error);
        }
    }

































































    await ValidateToken()
    if (!isAdmin) {
        Favourites()
    }
    RenderPopupInfo()
}