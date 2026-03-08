let submenu = document.getElementById("SubMenu");

function ToggleMenu() {
    let submenu = document.getElementById("SubMenu");
    submenu.classList.toggle("open-menu");
}

function getSelectedWeek() {
    const selected = document.querySelector('input[name="slider"]:checked');
    const weekNumber = selected.getAttribute('data-week');
    console.log("Selected Week Number:", weekNumber);
    document.getElementById("AddName").innerText = `Add for Week ${weekNumber}`;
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
        return null;
    }
}

function ToggleEditPopUp() {
    document.getElementById("Popup1").classList.toggle("active");
}

async function DeleteMatch(event, Match_Id) {

    event.stopPropagation();

    const confirmed = confirm("Are you sure you want to delete this match?");
    if (!confirmed) return;

    var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/Matches/${Match_Id}`

    try {
        const DeleteResponse = await fetch(APIURL, {
            method: "DELETE",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        const DeleteData = await DeleteResponse.json();

        if (DeleteResponse.ok) {
            FetchMatches()
        } else {
            console.error("Delete failed:", data);
            alert("Failed to delete match.");
        }
    } catch (error) {
        console.error("Network error:", error);
        alert("Network error occurred while deleting match.");
    }

}

let currentWeek = getSelectedWeek();
let currentFilter = document.querySelector('.Button_Group .button.active').getAttribute('data-filters');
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

window.FetchMatches = async function () {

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
                                <div class = "Admin_Stuff">
                                    <img onclick="DeleteMatch(event, ${data[i].Match_Id})" class = "Admin_Function" src = "Images/bin.png" alt = "">
                                    <img data-id="${data[i].Match_Id}" class = "Admin_Function EditBtn" src = "Images/Edit.png" alt = "">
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
                                <div class = "Admin_Stuff">
                                    <img onclick="DeleteMatch(event, ${data[i].Match_Id})" class = "Admin_Function" src = "Images/bin.png" alt = "">
                                    <img data-id="${data[i].Match_Id}" class = "Admin_Function EditBtn" src = "Images/Edit.png" alt = "">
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
                                <div class = "Admin_Stuff">
                                    <img onclick="DeleteMatch(event, ${data[i].Match_Id})" class = "Admin_Function" src = "Images/bin.png" alt = "">
                                    <img data-id="${data[i].Match_Id}" class = "Admin_Function EditBtn" src = "Images/Edit.png" alt = "">
                                </div>
                            </div>
                            </div>
                        `
                }

            }


            DynamicMatches.innerHTML = Output;
            document.querySelectorAll(".EditBtn").forEach(button => {
                button.addEventListener("click", function (e) {
                    e.stopPropagation(); // Prevent the prediction page from opening
                    const matchId = this.getAttribute("data-id");

                    // Call the new function to populate and show the popup
                    populateEditPopup(matchId);
                });
            });

        } else {
            console.error("Server Error: ", data);
        }

    } catch (error) {
        console.error("Network Error: ", error);
    }
}

async function populateEditPopup(matchId) {
    const APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/MatchesDefault/${matchId}`;

    try {
        const response = await fetch(APIURL, {
            method: "GET",
            headers: {
                "Authorization": UserAccessToken // Assuming this API also requires authorization
            }
        });
        const data = await response.json();

        if (response.ok && data && data.length > 0) {
            const match = data[0]; // Assuming the API returns an array with one match object

            // Populate number inputs
            document.getElementById("tp-id-edit").value = match.TP_Id || '';
            document.getElementById("opposition-id-edit").value = match.Opposition_CCA_Id || '';
            document.getElementById("sport-type-id-edit").value = match.Sport_Type_Id || '';
            document.getElementById("tp-score-edit").value = match.TP_Score || 0;
            document.getElementById("opposition-score-edit").value = match.Opposition_Score || 0;
            document.getElementById("Match-Week-edit").value = match.Match_Week || ''; // Corrected ID from HTML

            // Populate text input
            document.getElementById("Match-Venue-edit").value = match.Match_Venue || ''; // Corrected ID from HTML

            // Handle datetime-local input
            // The API returns "2025-07-03T09:00:00.000Z" (UTC)
            // datetime-local input expects "YYYY-MM-DDTHH:MM" (local time)
            if (match.Match_Date) {
                const utcDate = new Date(match.Match_Date); // Interprets as UTC

                // Convert UTC date to local date string format for datetime-local input
                // This is tricky: we want the *visual* representation in local time,
                // but the internal value of datetime-local is without timezone.
                // The best way is to manually format the local components.
                const year = utcDate.getFullYear();
                const month = String(utcDate.getMonth() + 1).padStart(2, '0');
                const day = String(utcDate.getDate()).padStart(2, '0');
                const hours = String(utcDate.getHours()).padStart(2, '0');
                const minutes = String(utcDate.getMinutes()).padStart(2, '0');

                const localFormattedDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
                document.getElementById("match-date-edit").value = localFormattedDateTime;
            } else {
                document.getElementById("match-date-edit").value = '';
            }

            // Handle radio buttons for Match_Status
            const statusRadios = document.querySelectorAll('input[name="StatusValue"]');
            statusRadios.forEach(radio => {
                if (radio.value === match.Match_Status) {
                    radio.checked = true;
                } else {
                    radio.checked = false; // Ensure others are unchecked
                }
            });

            // Store the Match_Id in a hidden input or data attribute if needed for the PUT request
            // For now, we'll store it on the form itself.
            const editForm = document.querySelector("#Popup1 form");
            editForm.setAttribute('data-match-id', matchId);

            ToggleEditPopUp(); // Show the popup after populating
        } else {
            console.error("Failed to fetch match data for editing:", data);
            alert("Failed to load match data for editing.");
        }
    } catch (error) {
        console.error("Network error fetching match data:", error);
        alert("Network error occurred while fetching match data.");
    }
}

// This function is called when the "Save" button in the edit popup is clicked.
// It handles collecting the updated data from the form and sending a PUT request to the backend.
window.saveEditedMatch = async function (event) {
    // Prevent the default form submission behavior, which would cause a page reload.
    event.preventDefault();

    // Get the form element that contains the clicked button.
    // event.target refers to the clicked button itself.
    // .closest('form') finds the nearest ancestor that is a <form> element.
    const editForm = event.target.closest('form');
    if (!editForm) {
        console.error("Error: Could not find the form element for editing.");
        alert("An internal error occurred. Please try again.");
        return;
    }

    // Retrieve the Match_Id from the 'data-match-id' attribute stored on the form.
    // This attribute was set when the popup was populated by the populateEditPopup function.
    const matchId = editForm.getAttribute('data-match-id');
    if (!matchId) {
        alert("Error: Match ID not found for editing. Please ensure the popup was correctly populated.");
        return;
    }

    // Gather updated data from all input fields in the edit form.
    const MatchVenue = document.getElementById("Match-Venue-edit").value;
    const TP_Id = parseInt(document.getElementById("tp-id-edit").value);
    const Opposition_CCA_Id = parseInt(document.getElementById("opposition-id-edit").value);
    const Sport_Type_Id = parseInt(document.getElementById("sport-type-id-edit").value);
    const TP_Score = parseInt(document.getElementById("tp-score-edit").value);
    const Opposition_Score = parseInt(document.getElementById("opposition-score-edit").value);
    const Match_Week = parseInt(document.getElementById("Match-Week-edit").value);

    // Get the selected match status from the radio buttons within the edit form.
    const selectedStatus = editForm.querySelector("input[name='StatusValue']:checked");
    const Match_Status = selectedStatus ? selectedStatus.value : null;

    if (!Match_Status) {
        alert("Please select a match status for editing.");
        return;
    }

    // Get the date/time value from the datetime-local input.
    const dateInput = document.getElementById("match-date-edit").value;

    // Convert the local datetime-local value to a UTC string for consistent backend storage.
    // This handles potential timezone differences between the user's browser and the server.
    const localDate = new Date(dateInput);
    const yearUTC = localDate.getUTCFullYear();
    const monthUTC = String(localDate.getUTCMonth() + 1).padStart(2, '0');
    const dayUTC = String(localDate.getUTCDate()).padStart(2, '0');
    const hoursUTC = String(localDate.getUTCHours()).padStart(2, '0');
    const minutesUTC = String(localDate.getUTCMinutes()).padStart(2, '0');
    const formattedDate = `${yearUTC}-${monthUTC}-${dayUTC} ${hoursUTC}:${minutesUTC}:00`;

    // Construct the payload for the PUT request.
    const PutMatchPayload = {
        Match_Venue: MatchVenue || "TP Field",
        TP_Id: TP_Id ?? null,
        Opposition_CCA_Id: Opposition_CCA_Id ?? null,
        Sport_Type_Id: Sport_Type_Id ?? null,
        Match_Week: Match_Week ?? null,
        Match_Date: formattedDate, // Send the UTC formatted date
        TP_Score: TP_Score ?? 0,
        Opposition_Score: Opposition_Score ?? 0,
        Match_Status: Match_Status || "Upcoming"
    };

    console.log("Payload for PUT:", PutMatchPayload);

    try {
        // Send the PUT request to your API Gateway endpoint, including the Match_Id in the URL path.
        const response = await fetch(`https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/Matches/${matchId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": UserAccessToken // Assuming UserAccessToken is globally available
            },
            body: JSON.stringify(PutMatchPayload)
        });

        const result = await response.json();

        if (response.ok) {
            ToggleEditPopUp(); // Hide the popup after successful update
            FetchMatches(); // Refresh the list of matches to show updated data
        } else {
            console.error("Update failed:", result);
            alert("Failed to update match: " + (result.message || "Unknown error"));
        }
    } catch (error) {
        console.error("Network error during update:", error);
        alert("Network error occurred while updating.");
    }
};



window.onload = () => {

    if (!UserAccessToken) {
        window.location.href = "Homepage.html"

    }

    const decoded = parseJwt(UserAccessToken);

    const isAdmin = decoded && decoded["cognito:groups"] && decoded["cognito:groups"].includes("Admin");

    if (!isAdmin) {
        alert("Access denied. Only Admins can view this page.");
        window.location.href = "Homepage.html";
        return;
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

    const form = document.querySelector("form");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const inputs = form.querySelectorAll("input[type='number']");
        const MatchVenue = document.getElementById("Match_Venue").value
        const TP_Id = parseInt(document.getElementById("tp-id").value);
        const Opposition_CCA_Id = parseInt(document.getElementById("opposition-id").value);
        const Sport_Type_Id = parseInt(document.getElementById("sport-type-id").value);
        const TP_Score = parseInt(document.getElementById("tp-score").value);
        const Opposition_Score = parseInt(document.getElementById("opposition-score").value);

        const selectedStatus = document.querySelector("input[name='StatusValue']:checked");
        const Match_Status = selectedStatus ? selectedStatus.value : null;


        const dateInput = document.getElementById("match-date").value;


        const localDate = new Date(dateInput);

        const yearUTC = localDate.getUTCFullYear();
        const monthUTC = String(localDate.getUTCMonth() + 1).padStart(2, '0');
        const dayUTC = String(localDate.getUTCDate()).padStart(2, '0');
        const hoursUTC = String(localDate.getUTCHours()).padStart(2, '0');
        const minutesUTC = String(localDate.getUTCMinutes()).padStart(2, '0');

        const formattedDate = `${yearUTC}-${monthUTC}-${dayUTC} ${hoursUTC}:${minutesUTC}:00`;


        if (!Match_Status) {
            alert("Please select a match status.");
            return;
        }

        const Match_Week = getSelectedWeek();


        const PostMatchpayload = {
            Match_Venue: MatchVenue || "TP Field",
            TP_Id: TP_Id ?? null,
            Opposition_CCA_Id: Opposition_CCA_Id ?? null,
            Sport_Type_Id: Sport_Type_Id ?? null,
            Match_Week: Match_Week ?? null,
            Match_Date: formattedDate,
            TP_Score: TP_Score ?? 0,
            Opposition_Score: Opposition_Score ?? 0,
            Match_Status: Match_Status || "Upcoming"
        };

        console.log(PostMatchpayload)




        try {
            const response = await fetch("https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/Matches", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": UserAccessToken
                },
                body: JSON.stringify(PostMatchpayload)
            });

            const result = await response.json();

            if (response.ok) {
                FetchMatches()
                form.reset();
            } else {
                console.error("Post failed:", result);
                alert("Failed to post match.");
            }
        } catch (error) {
            console.error("Network error:", error);
            alert("Network error occurred while posting.");
        }
    });


    FetchMatches();
    GetUserInfo()
}





