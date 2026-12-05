function createElemWithText(elem = "p", text = "", className){
    const element = document.createElement(elem);
    element.textContent = text;

    if (className) {
        element.className = className;
    }
    return element;
}

function createSelectOptions(users) {
    if (!users) {
        return undefined;
    }

    const options = [];

    users.forEach(user => {
        const option = document.createElement("option");

        option.value = user.id;
        option.textContent = user.name;

        options.push(option);
    });

    return options;
}

function toggleCommentSection(postId) {
    if (postId === undefined) {
        return undefined;
    }

    const section = document.querySelector(
        `section[data-post-id="${postId}"]`
    );

    if (section) {
        section.classList.toggle("hide");
    }

    return section;
}

function toggleCommentButton(postId) {
    if (postId === undefined) {
        return undefined;
    }

    const button = document.querySelector(
        `button[data-post-id="${postId}"]`
    );

    if (button) {
        if (button.textContent === "Show Comments") {
            button.textContent = "Hide Comments";
        } else {
            button.textContent = "Show Comments";
        }
    }

    return button;
}

function deleteChildElements(parentElement) {
    if (!(parentElement instanceof HTMLElement)) {
        return undefined;
    }

    let child = parentElement.lastElementChild;

    while (child) {
        parentElement.removeChild(child);
        child = parentElement.lastElementChild;
    }

    return parentElement;
}

function addButtonListeners() {
    const buttons = document.querySelectorAll("main button");

    buttons.forEach(button => {
        const postId = button.dataset.postId;

        if (postId) {
            button.commentHandler = event => {
                toggleComments(event, postId);
            };

            button.addEventListener("click", button.commentHandler);
        }
    });

    return buttons;
}

function removeButtonListeners() {
    const buttons = document.querySelectorAll("main button");

    buttons.forEach(button => {
        const postId = button.dataset.postId;

        if (postId) {
            button.removeEventListener("click", button.commentHandler);
        }
    });

    return buttons;
}

function createComments(comments) {
    if (!comments) {
        return undefined;
    }

    const fragment = document.createDocumentFragment();

    comments.forEach(comment => {
        const article = document.createElement("article");

        const heading = createElemWithText("h3", comment.name);

        const body = createElemWithText("p", comment.body);

        const email = createElemWithText("p", `From: ${comment.email}`);

        article.append(heading, body, email);

        fragment.append(article);
    });

    return fragment;
}

function populateSelectMenu(users) {
    if (!users) {
        return undefined;
    }
    const selectMenu = document.querySelector("#selectMenu");

    const options = createSelectOptions(users);

    options.forEach(option => {
        selectMenu.append(option);
    });

    return selectMenu;
}

async function getUsers() {
    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/users"
        );

        const users = await response.json();

        return users;
    } catch (error) {
        console.error(error);
    }
}

async function getUserPosts(userId) {
    if (userId === undefined) {
        return undefined;
    }

    try {
        const response = await fetch(
            `https://jsonplaceholder.typicode.com/posts?userId=${userId}`
        );

        const posts = await response.json();

        return posts;
    } catch (error) {
        console.error(error);
    }
}

async function getUser(userId) {
    if (userId === undefined) {
        return undefined;
    }

    try {
        const response = await fetch(
            `https://jsonplaceholder.typicode.com/users/${userId}`
        );

        const user = await response.json();

        return user;
    } catch (error) {
        console.error(error);
    }
}

async function getPostComments(postId) {
     if (postId === undefined) {
        return undefined;
    }

    try {
        const response = await fetch(
            `https://jsonplaceholder.typicode.com/comments?postId=${postId}`
        );

        const comments = await response.json();

        return comments;
    } catch (error) {
        console.error(error);
    }
}

async function displayComments(postId) {
    if (postId === undefined) {
        return undefined;
    }

    const section = document.createElement("section");

    section.dataset.postId = postId;
    section.classList.add("comments", "hide");

    const comments = await getPostComments(postId);
    const fragment = createComments(comments);

    section.append(fragment);

    return section;
}

async function createPosts(posts) {
    if (!posts) {
        return undefined;
    }

    const fragment = document.createDocumentFragment();

    for (const post of posts) {
        const article = document.createElement("article");

        const title = createElemWithText("h2", post.title);
        const body = createElemWithText("p", post.body);
        const postId = createElemWithText("p", `Post ID: ${post.id}`);

        const author = await getUser(post.userId);

        const authorInfo = createElemWithText(
            "p", `Author: ${author.name} with ${author.company.name}`
        );

        const catchPhrase = createElemWithText(
            "p", author.company.catchPhrase
        );

        const button = createElemWithText("button", "Show Comments");
        button.dataset.postId = post.id;

        const section = await displayComments(post.id);

        article.append(
            title, body, postId, authorInfo,
            catchPhrase, button, section
        );

        fragment.append(article);
    }

    return fragment;
}

async function displayPosts(posts) {
    const main = document.querySelector("main");

    let element;

    if (posts && posts.length > 0) {
        element = await createPosts(posts);
    } else {
        element = createElemWithText(
            "p",
            "Select an Employee to display their posts.",
            "default-text"
        );
    }

    main.append(element);

    return element;
}

function toggleComments(event, postId) {
    if (!event || postId === undefined) {
        return undefined;
    }

    event.target.listener = true;

    const section = toggleCommentSection(postId);
    const button = toggleCommentButton(postId);

    return [section, button];
}

async function refreshPosts(posts) {
    if (!posts) {
        return undefined;
    }

    const removeButtons = removeButtonListeners();

    const main = deleteChildElements(
        document.querySelector("main")
    );

    const fragment = await displayPosts(posts);

    const addButtons = addButtonListeners();

    return [removeButtons, main, fragment, addButtons];
}

async function selectMenuChangeEventHandler(event) {
    if (!event) {
        return undefined;
    }

    const selectMenu = document.querySelector("#selectMenu");

    selectMenu.disabled = true;

    const userId = Number(event.target?.value) || 1;

    const posts = await getUserPosts(userId);

    const refreshPostsArray = await refreshPosts(posts);

    selectMenu.disabled = false;

    return [userId, posts, refreshPostsArray];
}

async function initPage() {
    const users = await getUsers();

    const select = populateSelectMenu(users);

    return [users, select];
}

function initApp() {
    initPage();

    const selectMenu = document.querySelector("#selectMenu");

    selectMenu.addEventListener(
        "change", selectMenuChangeEventHandler
    );
}

document.addEventListener("DOMContentLoaded", initApp);