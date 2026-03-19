

const apiBase = 'https://jsonplaceholder.typicode.com/posts';
const csvUrl = 'https://raw.githubusercontent.com/cs109/2014_data/master/countries.csv';

const postListEl = document.getElementById('postList');
const titleInput = document.getElementById('title');
const bodyInput = document.getElementById('body');
const addBtn = document.getElementById('addBtn');
const downloadBtn = document.getElementById('downloadBtn');


function showSuccess(msg) {
  alert(msg);
}
function showError(msg) {
  alert('Error: ' + msg);
}


function createPostElement(post) {
  const div = document.createElement('div');
  div.className = 'post-item';
  div.dataset.id = post.id;
  div.innerHTML = `
    <h3>${post.title}</h3>
    <p>${post.body}</p>
    <button class="editBtn">Edit</button>
    <button class="deleteBtn">Delete</button>
  `;
  div.querySelector('.editBtn').addEventListener('click', () => editPost(post.id));
  div.querySelector('.deleteBtn').addEventListener('click', () => deletePost(post.id));
  return div;
}

async function loadPosts() {
  try {
    const res = await axios.get(apiBase);
    const posts = res.data.slice(0, 10); 
    postListEl.innerHTML = '';
    posts.forEach(p => postListEl.appendChild(createPostElement(p)));
  } catch (err) {
    showError(err.message);
  }
}


async function addPost() {
  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();
  if (!title || !body) {
    showError('Title and body are required');
    return;
  }
  try {
    const res = await axios.post(apiBase, { title, body, userId: 1 });
    const newPost = res.data;
    postListEl.insertBefore(createPostElement(newPost), postListEl.firstChild);
    titleInput.value = '';
    bodyInput.value = '';
    showSuccess('Post added successfully');
  } catch (err) {
    showError(err.message);
  }
}

async function editPost(id) {
  const postDiv = document.querySelector(`.post-item[data-id='${id}']`);
  const currentTitle = postDiv.querySelector('h3').innerText;
  const currentBody = postDiv.querySelector('p').innerText;
  const newTitle = prompt('Edit title', currentTitle);
  const newBody = prompt('Edit body', currentBody);
  if (newTitle === null || newBody === null) return; 
  try {
    const res = await axios.put(`${apiBase}/${id}`, {
      title: newTitle,
      body: newBody,
      userId: 1,
    });
    postDiv.querySelector('h3').innerText = res.data.title;
    postDiv.querySelector('p').innerText = res.data.body;
    showSuccess('Post updated');
  } catch (err) {
    showError(err.message);
  }
}

async function deletePost(id) {
  if (!confirm('Are you sure you want to delete this post?')) return;
  try {
    await axios.delete(`${apiBase}/${id}`);
    const postDiv = document.querySelector(`.post-item[data-id='${id}']`);
    postDiv.remove();
    showSuccess('Post deleted');
  } catch (err) {
    showError(err.message);
  }
}

async function downloadCSV() {
  try {
    const res = await axios.get(csvUrl, { responseType: 'blob' });
    const blob = new Blob([res.data], { type: 'text/csv' });
    saveAs(blob, 'countries.csv');
    showSuccess('CSV downloaded');
  } catch (err) {
    showError(err.message);
  }
}

addBtn.addEventListener('click', addPost);
downloadBtn.addEventListener('click', downloadCSV);

loadPosts();
