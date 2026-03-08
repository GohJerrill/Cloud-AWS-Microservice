let submenu = document.getElementById("SubMenu");

function ToggleMenu() {
    let submenu = document.getElementById("SubMenu");
    submenu.classList.toggle("open-menu");
}

function getSelectedWeek() {
    const selected = document.querySelector('input[name="slider"]:checked');
    const weekNumber = selected.getAttribute('data-week');
    console.log("Selected Week Number:", weekNumber);
    return weekNumber;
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

function NavigatePrediction(Match_Id) {
    window.location.href = `Prediction.html?ID=${Match_Id}`

};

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
        window.location.href = "AdminHomepage.html";
        return;
    } 


    let currentWeek = getSelectedWeek();
    let currentFilter = document.querySelector('.Button_Group .button.active').getAttribute('data-filters');

    FetchMatches();

    const weekRadios = document.querySelectorAll('input[name="slider"]');

    weekRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            currentWeek = getSelectedWeek();
            FetchMatches();
        });
    });

    const buttons = document.querySelectorAll('.Button_Group .button');

    buttons.forEach(button => {
        button.addEventListener('click', function () {
            buttons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.getAttribute('data-filters');
            FetchMatches();
        });
    });


    async function FetchMatches() {

        var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/MatchesWeeksStatus/${currentWeek}/${currentFilter}`;

        console.log(APIURL)

        try {
            const response = await fetch(APIURL, {
                method: "GET",
            });

            var data = await response.json();


            if (response.ok) {

                if (data.length === 0) {
                    document.getElementById("NoMatches").style.display = "block";
                } else {
                    document.getElementById("NoMatches").style.display = "none";
                }


                console.log("API Response: ", data);


                var DynamicMatches = document.getElementById("Dynamic_Matches")
                var Output = "";

                if (currentFilter == "Upcoming") {

                    for (var i = 0; i < data.length; i++) {

                        new Date(data[i].Match_Date).toLocaleDateString('en-SG', {
                            day: 'numeric',
                            month: 'long'
                        })

                        Output += `
                            <div class="Match_Container" onclick = "NavigatePrediction(${data[i].Match_Id})">
                                <div class="Match_Details">
                                    <div class="Team_Fights">
                                        <div class="Team1">
                                            <p class="Team1_Name">${data[i].TP_CCA_Name}</p>
                                        </div>
                                        <img src=${data[i].TP_Logo} alt="" class="Team1_Icon">
                                        <p class="Middle">VS</p>
                                        <img src= ${data[i].Opposition_Logo} alt="" class="Team2_Icon">
                                        <div class="Team2">
                                            <p class="Team2_Name">${data[i].Opposition_CCA_Name}</p>
                                        </div>
                                    </div>
                                    <div class="Flex">
                                        <p class="Date">${new Date(data[i].Match_Date).toLocaleDateString('en-SG', { day: 'numeric', month: 'long' })}</p>
                                        <p class="Venue">${data[i].Match_Venue}</p>
                                        <p class="Status">${data[i].Match_Status}</p>
                                    </div>
                                </div>
                            </div>
                        `
                    }

                } else if (currentFilter == "Live") {

                    for (var i = 0; i < data.length; i++) {

                        new Date(data[i].Match_Date).toLocaleDateString('en-SG', {
                            day: 'numeric',
                            month: 'long'
                        })

                        Output += `
                            <div class="Match_Container" onclick = "NavigatePrediction(${data[i].Match_Id})">
                                <div class="Match_Details">
                                    <div class="Team_Fights">
                                        <div class="Team1">
                                            <p class="Team1_Name">${data[i].TP_CCA_Name}</p>
                                        </div>
                                        <img src= ${data[i].TP_Logo} alt="" class="Team1_Icon">
                                        <p class="Middle">Live</p>
                                        <img src= ${data[i].Opposition_Logo}  alt="" class="Team2_Icon">
                                        <div class="Team2">
                                            <p class="Team2_Name">${data[i].Opposition_CCA_Name}</p>
                                        </div>
                                    </div>
                                    <div class="Flex">
                                        <p class="Date">${new Date(data[i].Match_Date).toLocaleDateString('en-SG', { day: 'numeric', month: 'long' })}</p>
                                        <p class="Venue">${data[i].Match_Venue}</p>
                                        <p class="Status">${data[i].Match_Status}</p>
                                    </div>
                                </div>
                            </div>
                        `
                    }



                } else {

                    for (var i = 0; i < data.length; i++) {

                        new Date(data[i].Match_Date).toLocaleDateString('en-SG', {
                            day: 'numeric',
                            month: 'long'
                        })

                        Output += `
                            <div class="Match_Container" onclick = "NavigatePrediction(${data[i].Match_Id})">
                                <div class="Match_Details">
                                    <div class="Team_Fights">
                                        <div class="Team1">
                                            <p class="Team1_Name">${data[i].TP_CCA_Name}</p>
                                        </div>
                                        <img src= ${data[i].TP_Logo} alt="" class="Team1_Icon">
                                        <p class="Middle">${data[i].TP_Score} - ${data[i].Opposition_Score}</p>
                                        <img src= ${data[i].Opposition_Logo}  alt="" class="Team2_Icon">
                                        <div class="Team2">
                                            <p class="Team2_Name">${data[i].Opposition_CCA_Name}</p>
                                        </div>
                                    </div>
                                    <div class="Flex">
                                        <p class="Date">${new Date(data[i].Match_Date).toLocaleDateString('en-SG', { day: 'numeric', month: 'long' })}</p>
                                        <p class="Venue">${data[i].Match_Venue}</p>
                                        <p class="Status">${data[i].Match_Status}</p>
                                    </div>
                                </div>
                            </div>
                        `
                    }

                }


                DynamicMatches.innerHTML = Output;
            } else {
                console.error("Server Error: ", data);
            }

        } catch (error) {
            console.error("Network Error: ", error);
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

                    Output = `
                        <div class = "Default_Box">
                            <img class = "Login_Illustration" src = "Images/Fans-amico.png" alt = "">
                            <h3 class = "Default_Text">Support your favourite TP Team today!</h3>
                            <a href = "Favourite.html">
                                <button class = "Default_Button">SIUUU</button>
                            </a>
                        </div>
                    `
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
    Favourites()
    GetUserInfo()
}





