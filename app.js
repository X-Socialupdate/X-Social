
function addPost() {
    const input = document.getElementById("postText");
    const posts = document.getElementById("posts");

    const text = input.value.trim();

    if (!text) {
        alert("اكتب منشوراً أولاً");
        return;
    }

    const article = document.createElement("article");
    article.className = "post";

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "X";

    const content = document.createElement("div");
    content.className = "post-content";

    const user = document.createElement("div");
    user.className = "post-user";
    user.textContent = "Dastan @DastanX · الآن";

    const paragraph = document.createElement("p");
    paragraph.className = "post-text";
    paragraph.textContent = text;

    const footer = document.createElement("div");
    footer.className = "post-footer";

    const comment = document.createElement("button");
    comment.textContent = "💬 0";

    const repost = document.createElement("button");
    repost.textContent = "🔁 0";

    const like = document.createElement("button");
    like.textContent = "♡ 0";

    like.addEventListener("click", function () {
        const liked = like.dataset.liked === "true";
        like.dataset.liked = String(!liked);
        like.textContent = liked ? "♡ 0" : "♥ 1";
        like.style.color = liked ? "" : "#f91880";
    });

    const views = document.createElement("button");
    views.textContent = "📊 0";

    footer.append(comment, repost, like, views);
    content.append(user, paragraph, footer);
    article.append(avatar, content);

    posts.prepend(article);
    input.value = "";
}
