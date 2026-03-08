function ToggleMenu() {
    let submenu = document.getElementById("SubMenu");
    submenu.classList.toggle("open-menu");
}

var UserAccessToken = sessionStorage.getItem("accessToken");


async function LogOut() {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("refreshToken");
    sessionStorage.removeItem("idToken")
    alert("Sucessfully logged out")
    window.location.href = "Login-Cognito.html";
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

        var data = DeleteResponse.json()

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
        alert("Network Error while deleting: ", error)
    }

}


function EnableEdit() {
    document.getElementById("Edit_Button").style.display = "none";
    document.getElementById("Cancel_Button").style.display = "block";

    var deleteButtons = document.getElementsByClassName("Delete");
    for (var i = 0; i < deleteButtons.length; i++) {
        deleteButtons[i].style.display = "block";
    }
}

function CancelEdit() {
    document.getElementById("Cancel_Button").style.display = "none";
    document.getElementById("Edit_Button").style.display = "block";

    var deleteButtons = document.getElementsByClassName("Delete");
    for (var i = 0; i < deleteButtons.length; i++) {
        deleteButtons[i].style.display = "none";
    }
}

async function DeleteFavourite(CCA_Name) {
    console.log(CCA_Name)
    var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/AdvancefavouritesDELETE/${CCA_Name}`;

    try {
        const DeleteFavouriteResponse = await fetch(APIURL, {
            method: "DELETE",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        const DeleteData = await DeleteFavouriteResponse.json();

        if (DeleteFavouriteResponse.ok) {
            alert(`${CCA_Name} deleted`)
            window.location.href = "Favourite.html"
        } else {
            console.error("Delete failed: ", DeleteData);
        }
    } catch (error) {
        console.error("Network Error: ", error);
        alert("Errro deleting CCA!")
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

window.onload = () => {

    const decoded = parseJwt(UserAccessToken);
    
    if (decoded && decoded["cognito:groups"] && decoded["cognito:groups"].includes("Admin")) {
        alert("Admins cannot access the favourites page.");
        window.location.href = "AdminHomepage.html"; 
        return;
    }

    var TP_CCA_List = [];
    var Favourites_List = [];

    if (!UserAccessToken) {
        alert("Access denied. Please log in first.");
        window.location.href = "Login-Cognito.html";
        return;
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
                                <p onclick = "DeleteUser()">Delete Account</p>
                                <span>></span>
                            </a>
                        </div>
                    </div>
                    `
                ProfileFunction.innerHTML = OutputUser;
            } else {

                console.log("User is not logged in")


            }
        } catch (error) {
            console.error("Network Error: ", error);
        }
    }



    async function GetAllData() {
        try {
            // Fetch Favourites
            var FavURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/favourites";
            const FavResponse = await fetch(FavURL, {
                method: "GET",
                headers: {
                    "Authorization": UserAccessToken
                }
            });

            if (FavResponse.ok){
                Favourites_List = await FavResponse.json();
            }else {
                console.error("Unable to get user Favourite")
                alert("Unable to get user favourite")
                return;
            }


            var CCAURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/TPCCA";
            const CCAResponse = await fetch(CCAURL, {
                method: "GET",
                headers: {
                    "Authorization": UserAccessToken
                }
            });

            if (CCAResponse.ok){
                TP_CCA_List = await CCAResponse.json();
            }else{
                console.error("Unable to get TP CCA List")
                alert("Unable to get CCA List")
                return;
            }

            RenderFavourites();
            RenderTPCCA();

        } catch (error) {
            console.error("Error fetching data Ai: ", error);
        }
    }

    function RenderFavourites() {
        var Dynamic = document.getElementById("FlexBox");
        var Output = "";

        if (!Favourites_List || Favourites_List.length === 0) {
            Output += `
                <div class="Default_Box">
                    <img src="Images/Team goals-pana.png" alt="">
                    <h2 class="Default_Text">Currently No Favourites!</h2>
                </div>
            `;
        } else {
            for (var i = 0; i < Favourites_List.length; i++) {


                const formattedDate = new Date(Favourites_List[i].Time_Stamp).toLocaleDateString();

                Output += `
                    <div id="Favourite_Box">
                        <img class="Delete" src="Images/bin.png" alt="" onclick="DeleteFavourite('${Favourites_List[i].TP_CCA_Name}')">
                        <div class="Team_Info">
                            <img src= ${Favourites_List[i].TP_Logo}  alt="">
                            <h2>${Favourites_List[i].TP_CCA_Name}</h2>
                        </div>
                        <div class="Favourite_Info">
                            <div class="Added">
                                <h3>Added:</h3>
                                <p>${formattedDate}</p>
                            </div>
                            <button class="Followed">Followed</button>
                        </div>
                    </div>
                `;
            }
        }

        Dynamic.innerHTML = Output;
    }

    function RenderTPCCA() {
        var DynamicTPCCA = document.getElementById("FlexBox2");
        var Output = "";

        // Filter out favourites
        const favouriteNames = Favourites_List.map(fav => fav.TP_CCA_Name);
        const AvailableCCAs = TP_CCA_List.filter(cca => !favouriteNames.includes(cca.TP_CCA_Name));

        if (AvailableCCAs.length === 0) {
            Output += `
                <div class="Default_Box2">
                    <img src="Images/completed.png" alt="">
                    <h2 class="Default_Text2">We Appreciate your Support!!!</h2>
                </div>
            `;
        } else {
            for (var i = 0; i < AvailableCCAs.length; i++) {
                Output += `
                    <div class="card">
                        <img class="LogoBaby" src= ${AvailableCCAs[i].TP_Logo} alt="">
                        <div class="card_details">
                            <p class="Text_Title">${AvailableCCAs[i].TP_CCA_Name}</p>
                        </div>
                        <button class="card_button" onclick="AddFavourites('${AvailableCCAs[i].TP_CCA_Name}')">Follow</button>
                    </div>
                `;
            }
        }

        DynamicTPCCA.innerHTML = Output;
    }

    window.AddFavourites = async function (ccaName) {
        var APIURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/AdvancefavouritesPOST";

        var payload = { "TP_CCA_Name": ccaName };

        try {
            const AddFavouriteResponse = await fetch(APIURL, {
                method: "POST",
                headers: {
                    "Authorization": UserAccessToken,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const FavouriteData = await AddFavouriteResponse.json()

            if(AddFavouriteResponse.ok){
                GetAllData(); 
            }else {
                console.error("Failed to add brother", FavouriteData)
            }

        } catch (error) {
            console.error("Network Error: ", error);
            alert("Error while adding favourite");
        }
    }

    GetAllData();
    ValidateToken();
}

