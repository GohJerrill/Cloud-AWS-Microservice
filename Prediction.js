/* IMPORTANT: 
(1) For the image of GetPredictionStats function, make sure to pass the image via GetMatchID function
(2) To sucessfully do that, need change the backend SQL lambda to also return the image of the TP Team
*/


var Match_Id; 


function ToggleMenu() {
    let submenu = document.getElementById("SubMenu");
    submenu.classList.toggle("open-menu");
}

var UserAccessToken = sessionStorage.getItem("accessToken");

async function PostPrediction(Match_Id, Predicted_Team, TP_CCA_Name, Opposition_CCA_Name, TPImage, OppositionImage) {
    var APIURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/PredictionsAdvancePost";

    var payload = {
        Match_Id: Match_Id,
        Predicted_Team: Predicted_Team
    };

    try {
        const PostResponse = await fetch(APIURL, {
            method: "POST",
            headers: {
                "Authorization": UserAccessToken,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const PostData = await PostResponse.json();

        if (PostResponse.ok) {
            await CheckUserVote(Match_Id, TP_CCA_Name, Opposition_CCA_Name, TPImage, OppositionImage);
            // DisplayInteractiveStats(Match_Id, PostData.Prediction_ID, TP_CCA_Name, Opposition_CCA_Name, Predicted_Team, "FakeImage.png", "FakeOppositionImage.png");
            // DisplayInteractiveStats(Match_Id, TP_CCA_Name, Opposition_CCA_Name, Predicted_Team);
        } else {
            console.error("Vote failed: ", PostData)
        }
    } catch (error) {
        console.error("Network Error while posting: ", error);
        alert("Network error, could not submit your prediction.");
    }
}

async function DisplayInteractiveStats(Match_Id, Prediction_ID, TP_CCA_Name, Opposition_CCA_Name, UserVote, TP_Image, Opposition_Image) {
    
    var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/PredictionsStats/${Match_Id}`;

    try {
        const InteractiveResponse = await fetch(APIURL, {
            method: "GET",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        const InteractiveData = await InteractiveResponse.json();

        if (InteractiveResponse.ok) {

            var DynamicInteractive = document.getElementById("Prediction_Box");
            Output = ""
            var TeamBox1 = ""
            var TeamBox2 = ""


            let TP_Stats = InteractiveData.find(item => item.Predicted_Team === TP_CCA_Name);
            let OPP_Stats = InteractiveData.find(item => item.Predicted_Team === Opposition_CCA_Name);

            TeamBox1 = `

                <div class="Interactive_Box1">
                    <img class="TP_TEAM" src=${TP_Image} alt="">
                    <h2 id="TP_NAME">${TP_CCA_Name}</h2>
                    <p class = "Stats">${TP_Stats ? `${Math.round(TP_Stats.Percentage)}% - ${TP_Stats.Vote_Count} votes` : 'No Votes'}</p>
                    ${UserVote === TP_CCA_Name
                    ? `<button id = "Interactive_Button" onclick = "DeletePrediction(${Match_Id}, ${Prediction_ID}, '${TP_CCA_Name}', '${Opposition_CCA_Name}', '${TP_Image}', '${Opposition_Image}')">Unvote</button>`
                    : `<button id = "Interactive_Button" onclick="UpdatePrediction(${Match_Id}, ${Prediction_ID}, '${TP_CCA_Name}', '${TP_CCA_Name}', '${Opposition_CCA_Name}', '${TP_Image}', '${Opposition_Image}')">Vote</button>`
                }
                </div>
            `;

            TeamBox2 = `

                <div class="Interactive_Box2">
                    <img class="OPP_Team" src= ${Opposition_Image} alt="">
                    <h2 id = "OPP_NAME">${Opposition_CCA_Name}</h2>
                    <p class = "Stats">${OPP_Stats ? `${Math.round(OPP_Stats.Percentage)}% - ${OPP_Stats.Vote_Count} votes` : 'No Votes'}</p>
                    ${UserVote === Opposition_CCA_Name
                    ? `<button id = "Interactive_Button" onclick = "DeletePrediction(${Match_Id}, ${Prediction_ID} , '${TP_CCA_Name}', '${Opposition_CCA_Name}', '${TP_Image}', '${Opposition_Image}')">Unvote</button>`
                    : `<button id = "Interactive_Button"  onclick="UpdatePrediction(${Match_Id}, ${Prediction_ID}, '${Opposition_CCA_Name}', '${TP_CCA_Name}', '${Opposition_CCA_Name}', '${TP_Image}', '${Opposition_Image}')">Vote</button>`
                }
                </div>


            `;

            Output = TeamBox1 + TeamBox2
            DynamicInteractive.innerHTML = Output
        } else {
            console.error("Failed to fetch interactive stats brother: ", InteractiveData)
        }

    } catch (error) {
        console.error("Network error while fetching interactive stats", error);
    }

}

async function CheckUserVote(Match_Id, TP_CCA_Name, Opposition_CCA_Name, TP_Image, Opposition_Image) {
    var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/PredictionUser/${Match_Id}`;

    try {
        const CheckUserResponse = await fetch(APIURL, {
            method: "GET",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        const CheckData = await CheckUserResponse.json();

        if (CheckUserResponse.ok && CheckData.length > 0) {

            const userVote = CheckData[0].Predicted_Team;
            const predictionID = CheckData[0].Prediction_ID;

            DisplayInteractiveStats(Match_Id, predictionID, TP_CCA_Name, Opposition_CCA_Name, userVote, TP_Image, Opposition_Image)

        } else {

            ShowVotingOptions(Match_Id, TP_CCA_Name, Opposition_CCA_Name, TP_Image, Opposition_Image)

        }

    } catch (error) {
        console.error("Error checking user vote bro: ", error);
    }

}

function ShowVotingOptions(Match_Id, TP_CCA_Name, Opposition_CCA_Name, TP_Image, Opposition_Image) {

    var DyanmicPrediction = document.getElementById("Prediction_Box")

    var Output2 = `
        <div class="Team1_Box">
            <img class="TP_TEAM" src= ${TP_Image} alt="">
            <h2 id="TP_NAME">${TP_CCA_Name}</h2>
            <button id="PredictButton" onclick="PostPrediction(${Match_Id}, '${TP_CCA_Name}', '${TP_CCA_Name}', '${Opposition_CCA_Name}', '${TP_Image}', '${Opposition_Image}')">Vote</button>
        </div>

        <h2 class="OR">OR</h2>

        <div class="Team2_Box">
            <img class="OPP_Team" src= ${Opposition_Image} alt="">
            <h2 id="OPP_NAME">${Opposition_CCA_Name}</h2>
            <button id="PredictButtonOpposition" onclick="PostPrediction(${Match_Id}, '${Opposition_CCA_Name}', '${TP_CCA_Name}', '${Opposition_CCA_Name}', '${TP_Image}', '${Opposition_Image}')">Vote</button>
        </div>
    `;

    DyanmicPrediction.innerHTML = Output2;

}

async function DeletePrediction(Match_Id, Prediction_ID, TP_CCA_Name, Opposition_CCA_Name, TP_Image, Opposition_Image) {

    var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/AdvancePredictionsDelete/${Prediction_ID}`;

    try {
        const DeleteResponse = await fetch(APIURL, {
            method: "DELETE",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        if (DeleteResponse.ok) {
            CheckUserVote(Match_Id, TP_CCA_Name, Opposition_CCA_Name, TP_Image, Opposition_Image);
        } else {
            const errorData = await DeleteResponse.json();
            console.error("Failed to unvote: ", errorData);
            alert("Failed to unvote.");
        }
    } catch (error) {
        console.error("Network error while deleting vote: ", error);
        alert("Network error, could not unvote.");
    }
}

async function UpdatePrediction(Match_Id, Prediction_ID, NewPredictedTeam, TP_CCA_Name, Opposition_CCA_Name, TP_Image, Opposition_Image) {

    var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/AdvancedPredictionsUpdate/${Prediction_ID}`

    var payload = {
        Match_Id: Match_Id,
        Predicted_Team: NewPredictedTeam
    }

    try {
        const UpdateResponse = await fetch(APIURL, {
            method: "PUT",
            headers: {
                "Authorization": UserAccessToken,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const UpdateData = await UpdateResponse.json()

        if (UpdateResponse.ok) {
            CheckUserVote(Match_Id, TP_CCA_Name, Opposition_CCA_Name, TP_Image, Opposition_Image);
        } else {
            console.error("Failed to update prediction: ", UpdateData);
            alert("Failed to update your prediction.");
        }
    } catch (error) {
        console.error("Network error while updating prediction: ", error);
        alert("Network error, could not update prediction.");
    }

}


function NavigateComments() {
    window.location.href = `Comments.html?ID=${Match_Id}`
}


window.onload = () => {

    const params = new URLSearchParams(window.location.search);
    Match_Id = params.get("ID");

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

    async function GetMatchByID(Match_Id) {
        var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/Matches/${Match_Id}`;

        try {

            const GetMatchResponse = await fetch(APIURL, {
                method: "GET"
            });

            const GetMatchData = await GetMatchResponse.json();

            if (GetMatchResponse.ok) {
                console.log(GetMatchData);
                var match = GetMatchData[0]
                var DynamicMatch = document.getElementById("Match_Container");
                var DyanmicPrediction = document.getElementById("Prediction_Box")
                var Output = ""
                var Output2 = ""
                

                Output = `

                    <div class="Team1">
                        <p class="Team1_Name">${match.TP_CCA_Name}</p>
                    </div>
                    <img src= ${match.TP_Logo} alt="" class="Team1_Icon">

                    <div class="Match_Details">
                        <p class="Date">${new Date(match.Match_Date).toLocaleDateString('en-SG', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                        <p class="Status">
                            ${(match.Match_Status === "Full-Time" || match.Match_Status === "Full-time")
                        ? `${match.TP_Score} - ${match.Opposition_Score}`
                        : (match.Match_Status === "Live"
                            ? "Live"
                            : new Date(match.Match_Date).toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit', hour12: false })
                        )
                    }
                        </p>
                        <p class="location">${match.Match_Venue}</p>
                    </div>

                    <img src= ${match.Opposition_Logo} alt="" class="Team2_Icon">
                    <div class="Team2">
                        <p class="Team2_Name">${match.Opposition_CCA_Name}</p>
                    </div>
                `;

                DynamicMatch.innerHTML = Output;

                if (match.Match_Status === "Upcoming" || match.Match_Status === "Live") {
                    CheckUserVote(Match_Id, match.TP_CCA_Name, match.Opposition_CCA_Name, match.TP_Logo , match.Opposition_Logo)

                } else if (match.Match_Status === "Full-Time" || match.Match_Status === "Full-time") {

                    await GetPredictionStats(Match_Id, match.TP_CCA_Name, match.Opposition_CCA_Name, match.TP_Logo , match.Opposition_Logo);
                }
            } else {
                console.error("Failed to get individual matches boss!: ", GetMatchData)
            }
        } catch (e) {
            console.error("Network error boss: ", e)
            alert("Error fetching match details")
        }

    }

    async function GetPredictionStats(Match_Id, TP_CCA_Name, Opposition_CCA_Name, TP_Logo, OpponentLogo) {
        var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/PredictionsStats/${Match_Id}`;

        try {
            const StatsResponse = await fetch(APIURL, {
                method: "GET",
                headers: {
                    "Authorization": UserAccessToken
                }
            });

            const statsData = await StatsResponse.json();

            if (StatsResponse.ok) {

                console.log(statsData)

                let TP_Stats = statsData.find(item => item.Predicted_Team === TP_CCA_Name);

                let OPP_Stats = statsData.find(item => item.Predicted_Team === Opposition_CCA_Name);

                var DyanmicPrediction = document.getElementById("Prediction_Box")
                Output2 = ""
                var TeamBox1 = ""
                var TeamBox2 = ""

                TeamBox1 = `
                            <div class = "Full_TimeBox">
                                <img class = "TP_TEAM" src = ${TP_Logo} alt = "">
                                <h2 id = "TP_NAME" >${TP_CCA_Name}</h2>
                                <p class = "Stats">${TP_Stats ? `${Math.round(TP_Stats.Percentage)}% - ${TP_Stats.Vote_Count} votes` : 'No Votes'}</p>
                            </div>
                    `;

                TeamBox2 = `
                        <div class = "Full_TimeBox2">
                            <img class = "OPP_Team" src = ${OpponentLogo} alt = "">
                            <h2 id = "OPP_NAME" >${Opposition_CCA_Name}</h2>
                            <p class = "Stats">${OPP_Stats ? `${Math.round(OPP_Stats.Percentage)}% - ${OPP_Stats.Vote_Count} votes` : 'No Votes'}</p>
                        </div>
                    `
                var Output2 = TeamBox1 + TeamBox2
                DyanmicPrediction.innerHTML = Output2
            } else {
                console.error("Failed to fetch prediction stats", statsData);
            }
        } catch (error) {
            console.error("Network Error while fetching stats: ", error);

        }
    }

    GetMatchByID(Match_Id)
    ValidateToken()
    GetUserInfo()
}