function updateDateTime() {
    const now = new Date();
    const dateString = now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });
    const timeString = now.toLocaleTimeString("en-US", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });

    document.getElementById(
        "dateDisplay"
    ).textContent = `${dateString} - ${timeString}`;
}

// Update clock every second
setInterval(updateDateTime, 1000);
updateDateTime(); // Initial call

const API_BASE_URL = "https://jsonplaceholder.typicode.com";

async function populateIdOptions() {
    try {
        const response = await fetch(`${API_BASE_URL}/users`);
        const users = await response.json();

        const selectElements = [
            document.getElementById("getId"),
            document.getElementById("updateDeleteId"),
        ];

        // Clear existing options (except the first one)
        selectElements.forEach((select) => {
            const firstOption = select.querySelector("option");
            select.innerHTML = "";
            select.appendChild(firstOption);
        });

        users.forEach((user) => {
            const option = document.createElement("option");
            option.value = user.id;
            option.textContent = `ID: ${user.id} - ${user.name}`;

            selectElements.forEach((select) => {
                const newOption = option.cloneNode(true);
                select.appendChild(newOption);
            });
        });
    } catch (error) {
        console.error("Error fetching users for ID options:", error);
    }
}

function displayData(data, formName) {
    const dataDisplay = document.getElementById("dataDisplay");
    const displayPlaceholder = dataDisplay.querySelector(
        ".display-placeholder"
    );

    if (displayPlaceholder) {
        displayPlaceholder.remove();
    }

    dataDisplay.innerHTML = "";

    const dataContainer = document.createElement("div");
    dataContainer.className = "data-container";

    const header = document.createElement("h3");
    header.textContent = `Data from ${formName}`;
    header.className = "data-header";

    dataContainer.appendChild(header);

    // Check if this is an array of users (GET all users)
    if (Array.isArray(data) && data.length > 0 && data[0].id && data[0].name) {
        const usersGrid = document.createElement("div");
        usersGrid.className = "users-grid";

        data.forEach((user) => {
            const userCard = createUserCard(user);
            usersGrid.appendChild(userCard);
        });

        dataContainer.appendChild(usersGrid);
    }
    // Check if this is a single user object
    else if (data && data.id && data.name) {
        const singleUserContainer = document.createElement("div");
        singleUserContainer.className = "single-user-container";

        const userCard = createUserCard(data, true); // true for single user (larger)
        singleUserContainer.appendChild(userCard);

        dataContainer.appendChild(singleUserContainer);
    }
    // Other data - use the original JSON display
    else {
        const dataContent = document.createElement("pre");
        dataContent.className = "data-content";
        dataContent.textContent = JSON.stringify(data, null, 2);
        dataContainer.appendChild(dataContent);
    }

    dataDisplay.appendChild(dataContainer);
}

// Helper function to create info items
function createInfoItem(label, value) {
    const item = document.createElement("div");
    item.className = "user-info-item";

    const labelElement = document.createElement("div");
    labelElement.className = "user-info-label";
    labelElement.textContent = label;

    const valueElement = document.createElement("div");
    valueElement.className = "user-info-value";
    valueElement.textContent = value;

    item.appendChild(labelElement);
    item.appendChild(valueElement);

    return item;
}

function createUserCard(user, isSingleUser = false) {
    const userCard = document.createElement("div");
    userCard.className = isSingleUser
        ? "user-card single-user-card"
        : "user-card";

    const cardHeader = document.createElement("div");
    cardHeader.className = "user-card-header";

    const userId = document.createElement("div");
    userId.className = "user-id";
    userId.textContent = `ID: ${user.id}`;

    const userName = document.createElement("div");
    userName.className = "user-name";
    userName.textContent = user.name;

    cardHeader.appendChild(userId);
    cardHeader.appendChild(userName);

    const userInfo = document.createElement("div");
    userInfo.className = "user-info";

    if (user.email) {
        const emailItem = createInfoItem("Email:", user.email);
        userInfo.appendChild(emailItem);
    }

    if (user.username) {
        const usernameItem = createInfoItem("Username:", user.username);
        userInfo.appendChild(usernameItem);
    }

    if (user.phone) {
        const phoneItem = createInfoItem("Phone:", user.phone);
        userInfo.appendChild(phoneItem);
    }

    if (user.website) {
        const websiteItem = createInfoItem("Website:", user.website);
        if (user.website.startsWith("http")) {
            const link = document.createElement("a");
            link.href = user.website;
            link.target = "_blank";
            link.textContent = user.website;
            websiteItem.querySelector(".user-info-value").innerHTML = "";
            websiteItem.querySelector(".user-info-value").appendChild(link);
        }
        userInfo.appendChild(websiteItem);
    }

    if (user.company && user.company.name) {
        const companyItem = createInfoItem("Company:", user.company.name);
        userInfo.appendChild(companyItem);
    }

    if (user.address) {
        const address = `${user.address.street || ""}, ${
            user.address.city || ""
        }, ${user.address.zipcode || ""}`.replace(/^,\s*|,\s*$/g, "");
        if (address.trim()) {
            const addressItem = createInfoItem("Address:", address);
            userInfo.appendChild(addressItem);
        }
    }

    userCard.appendChild(cardHeader);
    userCard.appendChild(userInfo);

    return userCard;
}

document
    .getElementById("getDataForm")
    .addEventListener("submit", async function (e) {
        e.preventDefault();

        const formData = new FormData(this);
        const id = formData.get("id");

        try {
            let url = API_BASE_URL;
            if (id === "all") {
                url += "/users";
            } else {
                url += `/users/${id}`;
            }

            const response = await fetch(url);
            const data = await response.json();

            displayData(data, "Get Users Form");

            Swal.fire({
                icon: "success",
                title: "Success!",
                text: `Successfully retrieved user data from ${url}`,
                confirmButtonColor: "#ff6600",
            });
        } catch (error) {
            console.error("Error fetching user data:", error);
            Swal.fire({
                icon: "error",
                title: "Error!",
                text: "Error fetching user data. Check console for details.",
                confirmButtonColor: "#ff6600",
            });
        }
    });

document
    .getElementById("postMethodsForm")
    .addEventListener("submit", async function (e) {
        e.preventDefault();

        const formData = new FormData(this);
        const name = formData.get("input1");
        const email = formData.get("input2");
        const phone = formData.get("input3");
        const website = formData.get("input4");

        try {
            const postData = {
                name: name,
                email: email,
                username: name.toLowerCase().replace(/\s+/g, ""),
                phone: phone,
                website: website,
            };

            const response = await fetch(`${API_BASE_URL}/users`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(postData),
            });

            const data = await response.json();

            displayData(data, "Post Users Form (POST)");

            Swal.fire({
                icon: "success",
                title: "User Created!",
                text: "Successfully created new user!",
                confirmButtonColor: "#ff6600",
            });

            await populateIdOptions();
        } catch (error) {
            console.error("Error creating user:", error);
            Swal.fire({
                icon: "error",
                title: "Error!",
                text: "Error creating user. Check console for details.",
                confirmButtonColor: "#ff6600",
            });
        }
    });

document
    .getElementById("updateDeleteForm")
    .addEventListener("submit", async function (e) {
        e.preventDefault();

        const formData = new FormData(this);
        const id = formData.get("id");
        const action = formData.get("action");

        if (!id || id === "") {
            Swal.fire({
                icon: "warning",
                title: "ID Required",
                text: "Please select an ID for update/delete operations",
                confirmButtonColor: "#ff6600",
            });
            return;
        }

        if (!action || action === "") {
            Swal.fire({
                icon: "warning",
                title: "Action Required",
                text: "Please select an action (Update or Delete)",
                confirmButtonColor: "#ff6600",
            });
            return;
        }

        try {
            let response;

            if (action === "DELETE") {
                // Show confirmation dialog for delete
                const result = await Swal.fire({
                    icon: "warning",
                    title: "Are you sure?",
                    text: `Do you want to delete user with ID ${id}?`,
                    showCancelButton: true,
                    confirmButtonColor: "#ff6600",
                    cancelButtonColor: "#d33",
                    confirmButtonText: "Yes, delete!",
                    cancelButtonText: "Cancel",
                });

                if (result.isConfirmed) {
                    response = await fetch(`${API_BASE_URL}/users/${id}`, {
                        method: "DELETE",
                    });

                    if (response.ok) {
                        displayData(
                            {
                                message: "User deleted successfully",
                                id: id,
                                status: "deleted",
                            },
                            "Update/Delete Form (DELETE)"
                        );

                        Swal.fire({
                            icon: "success",
                            title: "Deleted!",
                            text: "User deleted successfully!",
                            confirmButtonColor: "#ff6600",
                        });

                        // Refresh ID options after deleting user
                        await populateIdOptions();
                    } else {
                        throw new Error("Failed to delete user");
                    }
                }
            } else {
                // PUT request
                const name = formData.get("input1");
                const email = formData.get("input2");
                const phone = formData.get("input3");
                const website = formData.get("input4");

                const putData = {
                    id: parseInt(id),
                    name: name || "Updated Name",
                    email: email || "updated@email.com",
                    username: (name || "Updated Name")
                        .toLowerCase()
                        .replace(/\s+/g, ""),
                    phone: phone || "555-0123",
                    website: website || "example.com",
                };

                response = await fetch(`${API_BASE_URL}/users/${id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(putData),
                });

                const data = await response.json();
                displayData(data, "Update/Delete Form (PUT)");

                Swal.fire({
                    icon: "success",
                    title: "Updated!",
                    text: "User updated successfully!",
                    confirmButtonColor: "#ff6600",
                });
            }
        } catch (error) {
            console.error(`Error with ${action} request:`, error);
            Swal.fire({
                icon: "error",
                title: "Error!",
                text: `Error with ${action} request. Check console for details.`,
                confirmButtonColor: "#ff6600",
            });
        }
    });

document.getElementById("actionType").addEventListener("change", function () {
    const updateFields = document.getElementById("updateFields");
    const selectedAction = this.value;

    if (selectedAction === "PUT") {
        updateFields.style.display = "block";
    } else {
        updateFields.style.display = "none";
    }
});
// Populate ID options when page loads
window.addEventListener("load", async function () {
    await populateIdOptions();

    const sampleData = {
        message: "Welcome to the User Management Interface!",
        instructions: [
            "Form 1: Get user data from API (GET request)",
            "Form 2: Create new user (POST request)",
            "Form 3: Update/Delete user (PUT/DELETE request)",
            "ID options are dynamically loaded from the API",
            "Data will be displayed below",
        ],
        timestamp: new Date().toISOString(),
    };
    displayData(sampleData, "Welcome Message");
});
