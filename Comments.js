var Match_Id;
var LoggedInUser;

var UserAccessToken = sessionStorage.getItem("accessToken");


function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1]; // Get the payload part
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        return JSON.parse(jsonPayload);
    } catch (error) {
        console.error("Failed to parse JWT:", error);
        return null;
    }
}




var decoded = parseJwt(UserAccessToken);
var LoggedInUser = decoded.sub;
var IsAdmin = decoded["cognito:groups"] && decoded["cognito:groups"].includes("Admin");

function ToggleMenu() {
    let submenu = document.getElementById("SubMenu");
    submenu.classList.toggle("open-menu");
}

function NavigatePredictions() {
    window.location.href = `Prediction.html?ID=${Match_Id}`;
}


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

function RenderUserPostComment(data) {
    Dynamic_UserPostComment = document.getElementById("UserPostComment");
    Output = ""

    Output = `
        <h1 class="Username">${data.username}</h1>
        <div class="Post">
            <img class="User_Profile" src=${data.profile_image} alt="">
            <input type="text" id = "PostCommentTextField" class="PostComment" placeholder="Type Something Amazing...">
            <div class="Button">
                <button onclick = "PostComment()">Post</button>
            </div>
        </div>
    `
    Dynamic_UserPostComment.innerHTML = Output
}


async function renderAndCountReplies(commentId, repliesContainerElement) {
    var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/AdvanceReplies/${commentId}`;
    let Output = "";

    try {
        const GetRepliesResponse = await fetch(APIURL, {
            method: "GET",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        const RepliesData = await GetRepliesResponse.json();

        if (GetRepliesResponse.ok) {
            const liveReplyCount = RepliesData.Replies.length;
            repliesContainerElement.setAttribute("data-reply-count", liveReplyCount);

            if (liveReplyCount === 0) {
                Output = ``; // Set to empty string if no replies
            } else {
                RepliesData.Replies.forEach(reply => {
                    const replyLikeIconClass = reply.isLikedByCurrentUser ? 'fa-thumbs-up' : 'fa-thumbs-o-up';
                    const replyLikeIconColorClass = reply.isLikedByCurrentUser ? 'liked-icon-color' : 'unliked-icon-color';
                    Output += `
                        <div class="Parents">
                            <img class="User_Profile_Comment" src=${reply.Profile_Image} alt="">
                            <div class="MetaData">
                                <div class="FlexBox">
                                    <h1 class="Username_Comment">${reply.Username}</h1>
                                    <div class = Date_BRUH>
                                        <p class="Date">${new Date(reply.Date_Posted).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}</p>
                                    </div>
                                    ${reply.User_ID === LoggedInUser || IsAdmin ? `
                                       <div class="UserControls">
                                           <img src="Images/Edit.png" onclick= "Edit_Reply_GET(${reply.Replies_ID}, ${reply.Comment_ID}, this, '${reply.User_ID}', ${reply.Likes})" alt="" class="Edit_Button">
                                           <img onclick = "DeleteReply(${reply.Replies_ID}, ${reply.Comment_ID})" src="Images/bin.png" alt="" class="Delete_Button">
                                       </div>
                                   ` : ''}
                                </div>
                                
                                <div id = "Edit_Reply">
                                    <p class="Content">${reply.Content}</p>
                                    <div class="Engagements">
                                        <!-- Added unique ID for reply likes count and dynamic class for icon -->
                                        <p class = "Likes_Count" id="reply-likes-count-${reply.Replies_ID}">${reply.Likes}</p>
                                        <i class="fa ${replyLikeIconClass} cursor-pointer ${replyLikeIconColorClass}" aria-hidden="true"
                                           onclick="toggleReplyLike(this, ${reply.Replies_ID})"></i>
                                        <i class="fa fa-share" aria-hidden="true"></i>
                                        <!-- Replies typically don't have a "Reply" button themselves, but if they do, ensure it's handled -->
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                });
            }
            repliesContainerElement.innerHTML = Output;
            return liveReplyCount; // Return the count for updating the button text
        } else {
            console.error("Failed to fetch replies:", RepliesData);
            alert("Failed to load replies.");
            return 0; // Return 0 on failure
        }
    } catch (error) {
        console.error("Network error while fetching replies:", error);
        alert("Network error, could not load replies.");
        return 0; // Return 0 on network error
    }
}




async function GetCommentsByMatch(Match_Id) {

    const selectedFilter = document.getElementById("Filter")?.value;

    let APIURL = "";

    if (selectedFilter === "Most Likes") {
        APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/CommentsDESC/${Match_Id}`;
    } else if (selectedFilter === "Oldest") {
        APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/CommentsOLDEST/${Match_Id}`;
    } else {
        APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/CommentsByMatch/${Match_Id}`;
    }


    try {
        const CommentResponse = await fetch(APIURL, {
            method: "GET",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        const CommentData = await CommentResponse.json();

        if (CommentResponse.ok) {
            console.log(CommentData);
            DynamicComments = document.getElementById("Comments")
            Output = ""

            if (CommentData.length === 0) {
                // No comments, show default content
                DynamicComments.innerHTML = `
                    <div class="Default">
                        <img src="Images/Default Comments.png" alt="">
                        <h3 class="Default_text">No Comments posted. Be the first today!</h3>
                    </div>
                `;
                return;
            }

            CommentData.forEach(comment => {

                const initialReplyCount = comment.replyCount || 0;

                // Added stuff for the persistent like to work //
                const likeIconClass = comment.isLikedByCurrentUser ? 'fa-thumbs-up' : 'fa-thumbs-o-up';

                const likeIconColorClass = comment.isLikedByCurrentUser ? 'liked-icon-color' : 'unliked-icon-color';

                Output += `
                    <div class="Parents">
                        <img class="User_Profile_Comment" src=${comment.Profile_Image} alt="">

                        <div class="MetaData">
                            <div class="FlexBox">
                                <h1 class="Username_Comment">${comment.Username}</h1>
                                <div class = Date_BRUH>
                                    <p class="Date">${new Date(comment.Date_Posted).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}</p>
                                </div>

                                ${comment.User_ID === LoggedInUser || IsAdmin ? `
                                    <div class="UserControls">
                                        <img onclick = "EditCommentGET(${comment.Comment_ID}, this,  '${comment.User_ID}', ${Match_Id}, ${comment.Likes})" src="Images/Edit.png" alt="" class="Edit_Button">
                                        <img onclick = "DeleteComment(${comment.Comment_ID})" src="Images/bin.png" alt="" class="Delete_Button">
                                    </div>
                                ` : ''}
                            </div>

                            <div id = "Edit_Comment">
                                <p class="Content">${comment.Content}</p>
                                <div class="Engagements">
                                    <!-- Added unique ID for likes count and dynamic class for icon -->
                                    <p class = "Likes_Count" id="likes-count-${comment.Comment_ID}">${comment.Likes}</p>
                                    <i class="fa ${likeIconClass} cursor-pointer ${likeIconColorClass}" aria-hidden="true"
                                       onclick="toggleLike(this, ${comment.Comment_ID})"></i>
                                    <i class="fa fa-share" aria-hidden="true"></i>
                                    <p class="Reply" onclick = "RevealReply(this)">Reply</p>
                                </div>
                            </div>

                            <div class = "Reply_Baby" style="display: none;">
                                <input type="text" id = "ReplyCommentTextField" class="ReplyComment" placeholder="Reply to your brothers">
                                <div class="Button">
                                    <button onclick = "PostReply(this, ${comment.Comment_ID})">Reply</button>
                                </div>
                            </div>

                            ${initialReplyCount > 0 ? `
                                <div class = "Replies" onclick = "GetReplies(${comment.Comment_ID}, this)" data-comment-id="${comment.Comment_ID}">
                                    <p>View </p><p>${initialReplyCount}</p><p> Replies</p>
                                </div>
                                <div class = "RenderingReplies" style="display: none;" data-reply-count="${initialReplyCount}"></div>
                            ` : ''}
                        </div>
                    </div>
                `
            });
            console.log(`Logged in user id: ${LoggedInUser}`)
            DynamicComments.innerHTML = Output
        } else {
            console.error("Failed to fetch comments: ", CommentData);
            alert("Failed to load comments.");
        }
    } catch (error) {
        console.error("Network error while fetching comments: ", error);
        alert("Network error, could not load comments.");
    }
}

async function toggleLike(clickedElement, commentId) {
    // Determine the current like status from the icon class
    const isCurrentlyLiked = clickedElement.classList.contains('fa-thumbs-up');

    // Get the likes count element using its unique ID
    const likesCountElement = document.getElementById(`likes-count-${commentId}`);
    let currentLikes = parseInt(likesCountElement.textContent); // Parse current count to integer

    let APIURL;
    let method;

    if (isCurrentlyLiked) {
        // User wants to UNLIKE: Call DELETE API
        APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/likesComment/${commentId}`;
        method = 'DELETE';
    } else {
        // User wants to LIKE: Call POST API
        APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/likesComments/${commentId}`;
        method = 'POST';
    }

    try {
        const response = await fetch(APIURL, {
            method: method,
            headers: {
                "Authorization": UserAccessToken,
                "Content-Type": "application/json"
            }
        });

        if (response.ok) {
            // Update UI based on successful API call
            if (isCurrentlyLiked) {
                // Successfully unliked
                clickedElement.classList.remove('fa-thumbs-up', 'liked-icon-color');
                clickedElement.classList.add('fa-thumbs-o-up', 'unliked-icon-color');
                currentLikes--;
            } else {
                // Successfully liked
                clickedElement.classList.remove('fa-thumbs-o-up', 'unliked-icon-color');
                clickedElement.classList.add('fa-thumbs-up', 'liked-icon-color');
                currentLikes++;
            }
            likesCountElement.textContent = currentLikes; // Update the displayed count
        } else {
            const errorData = await response.json();
            console.error(`Failed to ${isCurrentlyLiked ? 'unlike' : 'like'} comment:`, errorData);
            // Provide more specific feedback from the backend message if available
            alert(`Failed to ${isCurrentlyLiked ? 'unlike' : 'like'} comment: ${errorData.message || 'Unknown error'}`);
        }
    } catch (error) {
        console.error(`Network error while ${isCurrentlyLiked ? 'unliking' : 'liking'} comment:`, error);
        alert("Network error, could not process like/unlike request.");
    }
}

async function toggleReplyLike(clickedElement, replyId) {
    const isCurrentlyLiked = clickedElement.classList.contains('fa-thumbs-up');
    const likesCountElement = document.getElementById(`reply-likes-count-${replyId}`);
    let currentLikes = parseInt(likesCountElement.textContent);

    let APIURL;
    let method;

    if (isCurrentlyLiked) {
        APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/LikesReply/${replyId}`;
        method = 'DELETE';
    } else {
        APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/LikesReply/${replyId}`;
        method = 'POST';
    }

    try {
        const response = await fetch(APIURL, {
            method: method,
            headers: {
                "Authorization": UserAccessToken,
                "Content-Type": "application/json"
            }
        });

        if (response.ok) {
            if (isCurrentlyLiked) {
                clickedElement.classList.remove('fa-thumbs-up', 'liked-icon-color');
                clickedElement.classList.add('fa-thumbs-o-up', 'unliked-icon-color');
                currentLikes--;
            } else {
                clickedElement.classList.remove('fa-thumbs-o-up', 'unliked-icon-color');
                clickedElement.classList.add('fa-thumbs-up', 'liked-icon-color');
                currentLikes++;
            }
            likesCountElement.textContent = currentLikes;
        } else {
            const errorData = await response.json();
            console.error(`Failed to ${isCurrentlyLiked ? 'unlike' : 'like'} reply:`, errorData);
            alert(`Failed to ${isCurrentlyLiked ? 'unlike' : 'like'} reply: ${errorData.message || 'Unknown error'}`);
        }
    } catch (error) {
        console.error(`Network error while ${isCurrentlyLiked ? 'unliking' : 'liking'} reply:`, error);
        alert("Network error, could not process reply like/unlike request.");
    }
}

function RevealReply(clickedComment) {
    const parent = clickedComment.closest(".MetaData");
    const replyBox = parent.querySelector(".Reply_Baby");

    if (replyBox.style.display === "none" || replyBox.style.display === "") {
        replyBox.style.display = "flex";
    } else {
        replyBox.style.display = "none";
    }
}

// Modified GetReplies to toggle visibility and refresh content
async function GetReplies(Comment_ID, clickedElement) {
    const parent = clickedElement.closest(".MetaData");
    const repliesContainer = parent.querySelector(".RenderingReplies");

    if (repliesContainer.style.display === "block") {
        // If replies are currently visible, hide them
        repliesContainer.style.display = "none";
        const currentReplyCount = repliesContainer.getAttribute("data-reply-count") || "0";
        clickedElement.innerHTML = `<p>View </p><p>${currentReplyCount}</p><p> Replies</p>`;
    } else {
        await renderAndCountReplies(Comment_ID, repliesContainer);
        repliesContainer.style.display = "block";
        clickedElement.innerHTML = `<p>Hide Replies</p>`;
    }
}

async function PostComment() {
    const CommentInput = document.getElementById("PostCommentTextField");
    const CommentText = CommentInput.value.trim();

    if (CommentText == "") {
        alert("Brother you can send nothing deh!");
        return;
    }

    var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/CommentsAdvanced`;

    const CommentPayload = {
        Match_ID: Match_Id,
        Content: CommentText
    };

    try {
        const PostCommentResponse = await fetch(APIURL, {
            method: "POST",
            headers: {
                "Authorization": UserAccessToken,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(CommentPayload)
        });

        const CommentPostData = await PostCommentResponse.json();

        if (PostCommentResponse.ok) {
            CommentInput.value = "";
            GetCommentsByMatch(Match_Id) // Refresh all comments to show the new one
        } else {
            console.error("Failed to post comment:", CommentPostData);
            alert("Failed to post comment, try again.");
        }
    } catch (error) {
        console.error("Network error while posting comment:", error);
        alert("Network error, could not post comment.");
    }
}

// Modified PostReply to handle reply display and count correctly
async function PostReply(Clicked_Button, Comment_ID) {
    const parentReplyBox = Clicked_Button.closest(".Reply_Baby");
    const replyInput = parentReplyBox.querySelector(".ReplyComment");
    const ReplyValue = replyInput.value.trim();

    if (ReplyValue === "") {
        alert("Cannot post empty reply bro!");
        return;
    }

    var APIURL = "https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/Replies";

    const ReplyPayload = {
        Comment_ID: Comment_ID,
        Content: ReplyValue
    };

    try {
        const PostReplyResponse = await fetch(APIURL, {
            method: "POST",
            headers: {
                "Authorization": UserAccessToken,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(ReplyPayload)
        });

        const ReplyPostData = await PostReplyResponse.json();

        if (PostReplyResponse.ok) {
            replyInput.value = ""; // Clear the input field
            parentReplyBox.style.display = "none"; // Hide the reply input box

            const commentMetaData = Clicked_Button.closest(".MetaData");
            let repliesButton = commentMetaData.querySelector(".Replies");
            let repliesContainer = commentMetaData.querySelector(".RenderingReplies");

            // Check if replies section elements exist. If not, create them (for the first reply)
            if (!repliesButton) {
                // Create the .Replies div
                repliesButton = document.createElement('div');
                repliesButton.className = 'Replies';
                // Attach the event listener dynamically
                repliesButton.onclick = () => GetReplies(Comment_ID, repliesButton);
                repliesButton.setAttribute("data-comment-id", Comment_ID);
                commentMetaData.appendChild(repliesButton); // Append it to MetaData

                // Create the .RenderingReplies div
                repliesContainer = document.createElement('div');
                repliesContainer.className = 'RenderingReplies';
                repliesContainer.style.display = 'none'; // Initially hidden
                commentMetaData.appendChild(repliesContainer); // Append it to MetaData
            }

            // Now that we are sure repliesButton and repliesContainer exist, proceed as before
            const wasRepliesOpen = repliesContainer.style.display === "block";

            // Refresh the replies content and get the new count
            const newReplyCount = await renderAndCountReplies(Comment_ID, repliesContainer);

            // If it was open, keep it open and update button to "Hide Replies"
            if (wasRepliesOpen) {
                repliesContainer.style.display = "block";
                repliesButton.innerHTML = `<p>Hide Replies</p>`;
            } else {
                // If it was closed, update the count on the button, but keep it closed
                repliesButton.innerHTML = `<p>View </p><p>${newReplyCount}</p><p> Replies</p>`;
            }
        } else {
            console.error("Failed to post reply:", ReplyPostData);
            alert("Failed to post reply, try again.");
        }
    } catch (error) {
        console.error("Network error while posting reply:", error);
        alert("Network error, could not post reply.");
    }
}

async function DeleteComment(Comment_ID) {
    if (!confirm("Are you sure you want to delete this comment?")) {
        return;
    };



    var APIURL = IsAdmin
        ? `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/Comments/${Comment_ID} `
        : `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/AdvanceCommentsDelete/${Comment_ID}`;

    try {
        const DeleteResponse = await fetch(APIURL, {
            method: "DELETE",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        const DeleteData = await DeleteResponse.json()

        if (DeleteResponse.ok) {
            GetCommentsByMatch(Match_Id);
        } else {
            console.error("Failed to delete comment:", DeleteData);
            alert("Failed to delete comment.");
        }
    } catch (error) {
        console.error("Network error while deleting comment:", error);
        alert("Network error, could not delete comment.");
    }

}

async function DeleteReply(Reply_ID, Comment_ID) {

    if (!confirm("Are you sure you want to delete this reply boss?")) {
        return;
    };

    var APIURL = IsAdmin
        ? `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/Replies/${Reply_ID}`
        : `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/AdvanceRepliesDelete/${Reply_ID}`;


    try {
        DeleteReplyResponse = await fetch(APIURL, {
            method: "DELETE",
            headers: {
                "Authorization": UserAccessToken
            }
        });
        const DeleteReplyData = await DeleteReplyResponse.json();

        if (DeleteReplyResponse.ok) {
            const commentMetaData = document.querySelector(`[data-comment-id="${Comment_ID}"]`).closest(".MetaData");
            const repliesContainer = commentMetaData.querySelector(".RenderingReplies");
            await renderAndCountReplies(Comment_ID, repliesContainer);
        } else {
            console.error("Failed to delete reply:", DeleteReplyData);
            alert("Failed to delete reply.");
        }
    } catch (error) {
        console.error("Network error while deleting reply:", error);
        alert("Network error, could not delete reply.");
    }
}


async function EditCommentGET(Comment_ID, clickedButton, User_ID, Match_ID, Likes) {

    var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/Comments/${Comment_ID}`

    try {
        const GETCommentByIDResponse = await fetch(APIURL, {
            method: "GET",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        const GetCommentData = await GETCommentByIDResponse.json();

        if (GETCommentByIDResponse.ok) {

            // Use the clicked button to find the correct .MetaData container
            const parentMetaData = clickedButton.closest(".MetaData");
            const Edit_Comment = parentMetaData.querySelector("#Edit_Comment");

            const existingInput = Edit_Comment.querySelector("#EditCommentTextField");

            if (existingInput) {
                Edit_Comment.innerHTML = `
                    <p class="Content">${GetCommentData[0].Content}</p>
                    <div class="Engagements">
                        <p class="Likes_Count">${GetCommentData[0].Likes}</p>
                        <i class="fa fa-thumbs-up" aria-hidden="true"></i>
                        <i class="fa fa-share" aria-hidden="true"></i>
                        <p class="Reply" onclick="RevealReply(this)">Reply</p>
                    </div>
                `;
            } else {
                // Enter edit mode
                Edit_Comment.innerHTML = `
                    <div class="Edit_Baby">  
                        <input type="text" id="EditCommentTextField" class="EditComment" value="${GetCommentData[0].Content}">
                        <div class="Button">
                            <button onclick="EditCommentBaby(${Comment_ID}, '${User_ID}', ${Match_ID}, ${Likes})">Save</button>
                        </div>
                    </div>
                `;
            }
        } else {
            console.error("Failed to get Comment By Id:", GetCommentData);
            alert("Failed to get comment by ID.");
        }
    } catch (error) {
        console.error("Network error while getting comment by ID:", error);
        alert("Network error, could not get comment by ID.");
    }
}


async function EditCommentBaby(Comment_ID, User_ID, Match_ID, Likes) {
    const NewComment = document.getElementById("EditCommentTextField").value.trim();

    if (NewComment === "") {
        alert("Cannot submit an empty comment bro!");
        return;
    }

    const payload = IsAdmin
        ? {
            Match_ID: Match_ID,
            User_ID: User_ID,
            Content: NewComment,
            Likes: Likes
        }
        : {
            Content: NewComment
        };


    var APIURL = IsAdmin
        ? `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/Comments/${Comment_ID}`
        : `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/AdvancedCommentsPUT/${Comment_ID}`;


    try {
        const editResponse = await fetch(APIURL, {
            method: "PUT",
            headers: {
                "Authorization": UserAccessToken,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const EditData = await editResponse.json();

        if (editResponse.ok) {
            GetCommentsByMatch(Match_Id);
        } else {
            console.error("Failed to update comment:", EditData);
            alert("Failed to update comment.");
        }
    } catch (error) {
        console.error("Network error while updating comment:", error);
        alert("Network error, could not update comment.");
    }

}

async function Edit_Reply_GET(Replies_ID, Comment_ID, clickedButton, User_ID, Likes) {
    var APIURL = `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/Replies/${Replies_ID}`;

    try {
        const GetReplyResponse = await fetch(APIURL, {
            method: "GET",
            headers: {
                "Authorization": UserAccessToken
            }
        });

        const GetReplyData = await GetReplyResponse.json();

        if (GetReplyResponse.ok) {

            // Use 'this' to find the correct reply container easily
            const parentMetaData = clickedButton.closest(".MetaData");
            const Edit_Reply = parentMetaData.querySelector("#Edit_Reply");

            // Check if already in edit mode
            const existingInput = Edit_Reply.querySelector("#EditReplyTextField");

            if (existingInput) {
                // Revert back to normal view
                Edit_Reply.innerHTML = `
                    <p class="Content">${GetReplyData[0].Content}</p>
                    <div class="Engagements">
                        <p class="Likes_Count">${GetReplyData[0].Likes}</p>
                        <i class="fa fa-thumbs-up" aria-hidden="true"></i>
                        <i class="fa fa-share" aria-hidden="true"></i>
                    </div>
                `;
            } else {
                // Enter edit mode
                Edit_Reply.innerHTML = `
                    <div class="EditReply_Baby">  
                        <input type="text" id="EditReplyTextField" class="EditReply" value="${GetReplyData[0].Content}">
                        <div class="Button">
                            <button onclick="EditReplyPUT(${Replies_ID}, ${Comment_ID}, '${User_ID}', ${Likes})">Save</button>
                        </div>
                    </div>
                `;
            }

        } else {
            console.error("Failed to get reply");
            alert("Failed to get reply by ID.");
        }

    } catch (error) {
        console.error("Network error while getting reply by ID:", error);
        alert("Network error, could not get reply by ID.");
    }
}

async function EditReplyPUT(Replies_ID, Comment_ID, User_ID, Likes) {
    const NewReplyContent = document.getElementById("EditReplyTextField").value.trim();

    if (NewReplyContent === "") {
        alert("Cannot update with empty reply bro!");
        return;
    }

    const Payload = IsAdmin
        ? {
            Comment_ID: Comment_ID,
            User_ID: User_ID,
            Content: NewReplyContent,
            Likes: Likes
        }
        : {
            Content: NewReplyContent
        };


    var APIURL = IsAdmin
        ? `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/Replies/${Replies_ID}`
        : `https://f8dzl4ahx9.execute-api.us-east-1.amazonaws.com/AdvanceRepliesPUT/${Replies_ID}`;



    try {
        const UpdateReplyResponse = await fetch(APIURL, {
            method: "PUT",
            headers: {
                "Authorization": UserAccessToken,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(Payload)
        });

        const UpdateReplyData = await UpdateReplyResponse.json();

        if (UpdateReplyResponse.ok) {


            // Refresh the replies section to reflect the new content
            const commentMetaData = document.querySelector(`[data-comment-id="${Comment_ID}"]`).closest(".MetaData");
            const repliesContainer = commentMetaData.querySelector(".RenderingReplies");

            await renderAndCountReplies(Comment_ID, repliesContainer);

        } else {
            console.error("Failed to update reply:", UpdateReplyData);
            alert("Failed to update reply.");
        }
    } catch (error) {
        console.error("Network error while updating reply:", error);
        alert("Network error, could not update reply.");
    }
}




window.onload = async () => {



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
                LoggedInUser = data.User_ID;
                RenderUserPostComment(data)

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
                var Output = ""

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
            } else {
                console.error("Failed to get individual matches boss!: ", GetMatchData)
            }
        } catch (e) {
            console.error("Network error boss: ", e)
            alert("Error fetching match details")
        }
    }

    await ValidateToken()
    await GetUserInfo()
    GetCommentsByMatch(Match_Id)
    GetMatchByID(Match_Id)
};
