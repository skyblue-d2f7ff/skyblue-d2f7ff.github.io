const STORAGE_KEY = "developer-portfolio-posts-v1";
const postList = document.getElementById("postList");
const emptyState = document.getElementById("emptyState");
const postCount = document.getElementById("postCount");
const dialog = document.getElementById("postDialog");
const form = document.getElementById("postForm");
const titleInput = document.getElementById("postTitle");
const authorInput = document.getElementById("postAuthor");
const contentInput = document.getElementById("postContent");
let editingId = null;

function loadPosts() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}
function savePosts(posts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}
function formatDate(iso) {
  return new Intl.DateTimeFormat("ko-KR", { year:"numeric", month:"2-digit", day:"2-digit" }).format(new Date(iso));
}
function renderPosts() {
  const posts = loadPosts().sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  postList.replaceChildren();
  postCount.textContent = `전체 ${posts.length}개`;
  emptyState.hidden = posts.length > 0;
  posts.forEach(post => {
    const row = document.createElement("article");
    row.className = "post-row";
    const title = document.createElement("button");
    title.className = "post-title";
    title.type = "button";
    title.textContent = post.title;
    title.addEventListener("click", () => openPost(post.id));
    const author = document.createElement("span");
    author.className = "post-meta";
    author.textContent = post.author;
    const date = document.createElement("time");
    date.className = "post-meta";
    date.textContent = formatDate(post.createdAt);
    row.append(title, author, date);
    postList.append(row);
  });
}
function openPost(id) {
  const post = loadPosts().find(item => item.id === id);
  if (!post) return;
  const detail = document.createElement("div");
  detail.className = "post-detail";
  const heading = document.createElement("h2");
  heading.textContent = post.title;
  const meta = document.createElement("p");
  meta.className = "post-meta";
  meta.textContent = `${post.author} · ${formatDate(post.createdAt)}`;
  const body = document.createElement("p");
  body.style.whiteSpace = "pre-wrap";
  body.textContent = post.content;
  const actions = document.createElement("div");
  actions.className = "dialog-actions";
  const close = document.createElement("button");
  close.className = "button button-ghost";
  close.type = "button";
  close.textContent = "닫기";
  close.addEventListener("click", () => dialog.close());
  const edit = document.createElement("button");
  edit.className = "button button-primary";
  edit.type = "button";
  edit.textContent = "수정";
  edit.addEventListener("click", () => {
    dialog.close();
    editingId = post.id;
    titleInput.value = post.title;
    authorInput.value = post.author;
    contentInput.value = post.content;
    document.getElementById("dialogTitle").textContent = "게시글 수정";
    dialog.showModal();
  });
  const remove = document.createElement("button");
  remove.className = "button button-ghost";
  remove.type = "button";
  remove.textContent = "삭제";
  remove.addEventListener("click", () => {
    if (!confirm("이 게시글을 삭제할까요?")) return;
    savePosts(loadPosts().filter(item => item.id !== post.id));
    dialog.close();
    renderPosts();
  });
  actions.append(close, edit, remove);
  detail.append(heading, meta, body, actions);
  showTemporaryDialog(detail);
}
function showTemporaryDialog(content) {
  const formElement = dialog.querySelector("form");
  formElement.hidden = true;
  let view = dialog.querySelector(".detail-view");
  if (view) view.remove();
  view = document.createElement("div");
  view.className = "detail-view";
  view.style.padding = "28px";
  view.append(content);
  dialog.append(view);
  dialog.addEventListener("close", cleanupDetail, { once:true });
  dialog.showModal();
}
function cleanupDetail() {
  const view = dialog.querySelector(".detail-view");
  if (view) view.remove();
  dialog.querySelector("form").hidden = false;
}
function openEditor() {
  editingId = null;
  form.reset();
  authorInput.value = "Developer";
  document.getElementById("dialogTitle").textContent = "게시글 작성";
  dialog.showModal();
  titleInput.focus();
}
document.getElementById("writeButton").addEventListener("click", openEditor);
document.getElementById("closeDialog").addEventListener("click", () => dialog.close());
document.getElementById("cancelPost").addEventListener("click", () => dialog.close());
form.addEventListener("submit", event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const author = authorInput.value.trim();
  const content = contentInput.value.trim();
  if (!title || !author || !content) return;
  const posts = loadPosts();
  if (editingId) {
    const index = posts.findIndex(item => item.id === editingId);
    if (index >= 0) posts[index] = { ...posts[index], title, author, content };
  } else {
    posts.push({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), title, author, content, createdAt: new Date().toISOString() });
  }
  savePosts(posts);
  dialog.close();
  form.reset();
  authorInput.value = "Developer";
  editingId = null;
  renderPosts();
});
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("open");
});
document.querySelectorAll(".nav-links a").forEach(link => link.addEventListener("click", () => {
  document.getElementById("navLinks").classList.remove("open");
}));
document.getElementById("year").textContent = new Date().getFullYear();
renderPosts();
