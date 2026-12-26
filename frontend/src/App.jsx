import { useEffect, useRef, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL;


const formatCount = (n) => {
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(n);
};
const Icon = ({ d, fill, red }) => (
  <svg className={red ? "icon icon-red" : "icon"} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const ICONS = {
  heart: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
  comment: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  bookmark: "M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z",
  home: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  plus: "M12 5v14M5 12h14",
  edit: "M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z",
  camera: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  image: "M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M21 15l-5-5L5 21",
  eyeOff: "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22",
};

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [username, setUsername] = useState(localStorage.getItem("username") || "");
  const [name, setName] = useState(localStorage.getItem("name") || "");
  const [profilePic, setProfilePic] = useState(localStorage.getItem("profilePic") || "");
  const [bannerPic, setBannerPic] = useState(localStorage.getItem("bannerPic") || "");
  const [bio, setBio] = useState(localStorage.getItem("bio") || "");
  const [about, setAbout] = useState(localStorage.getItem("about") || "");
  const [myFollowers, setMyFollowers] = useState([]);
  const [myFollowing, setMyFollowing] = useState([]);
  const [inbox, setInbox] = useState([]);
  const [sent, setSent] = useState([]);
  const [posts, setPosts] = useState([]);
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [postText, setPostText] = useState("");
  const [postImage, setPostImage] = useState("");
  const [commentText, setCommentText] = useState({});
  const [error, setError] = useState("");
  const [page, setPage] = useState("home");
  const [profileTab, setProfileTab] = useState("posts");
  const [fullImage, setFullImage] = useState("");
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPic, setEditPic] = useState("");
  const [editBanner, setEditBanner] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editAbout, setEditAbout] = useState("");
  const [viewUser, setViewUser] = useState(null);
  const [chatWith, setChatWith] = useState("");
  const [chatText, setChatText] = useState("");
  const [chatProfiles, setChatProfiles] = useState({});
  const [openComments, setOpenComments] = useState({});
  const [profileFrom, setProfileFrom] = useState("home");
  const viewedRef = useRef(new Set());
  const cameraRef = useRef(null);
  const fileRef = useRef(null);
  const bannerFileRef = useRef(null);
  const postFileRef = useRef(null);
  const [photoMenu, setPhotoMenu] = useState(false);
  const [crop, setCrop] = useState(null);
  const dragRef = useRef(null);
  const [ownMenu, setOwnMenu] = useState("");

  const saveMe = (data) => {
    if (data.name !== undefined) { setName(data.name); localStorage.setItem("name", data.name); }
    if (data.profilePic !== undefined) { setProfilePic(data.profilePic); localStorage.setItem("profilePic", data.profilePic); }
    if (data.bannerPic !== undefined) { setBannerPic(data.bannerPic); localStorage.setItem("bannerPic", data.bannerPic); }
    if (data.bio !== undefined) { setBio(data.bio); localStorage.setItem("bio", data.bio); }
    if (data.about !== undefined) { setAbout(data.about); localStorage.setItem("about", data.about); }
    if (data.followers) setMyFollowers(data.followers);
    if (data.following) setMyFollowing(data.following);
    if (data.messages) setInbox(data.messages);
    if (data.sentMessages) setSent(data.sentMessages);
  };

  const loadPosts = async () => {
    const res = await fetch(`${API}/api/posts`);
    const data = await res.json();
    setPosts(data);
    // Doosron ke post dekhne par view ginna, ek post ek hi baar
    data.forEach((p) => {
      if (p.username !== username && !viewedRef.current.has(p._id)) {
        viewedRef.current.add(p._id);
        fetch(`${API}/api/posts/${p._id}/view`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        })
          .then((r) => r.json())
          .then((d) => {
            setPosts((prev) => prev.map((x) => (x._id === p._id ? { ...x, views: d.views } : x)));
          })
          .catch(() => {});
      }
    });
  };

  const loadMe = async () => {
    const res = await fetch(`${API}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) saveMe(data);
  };

  useEffect(() => {
    if (token) { loadPosts(); loadMe(); }
  }, [token]);

  // Naye message/post apne aap dikhein — har 15 second me refresh
  // (tab chhupa ho to refresh nahi, isse website halki rehti hai)
  useEffect(() => {
    if (!token) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      loadPosts(); loadMe();
    }, 15000);
    return () => clearInterval(timer);
  }, [token]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    const url = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
    const res = await fetch(API + url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.message);
    localStorage.setItem("token", data.token);
    localStorage.setItem("username", data.username);
    setToken(data.token);
    setUsername(data.username);
    saveMe(data);
  };

  const logout = () => {
    localStorage.clear();
    setToken(""); setUsername(""); setName(""); setProfilePic(""); setBannerPic(""); setBio(""); setAbout("");
    setPosts([]); setInbox([]); setSent([]); setViewUser(null); setChatWith("");
    setPage("home");
  };

  const readImage = (file, setter) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      // Photo ko chhota karke save karo, warna har post bahut bhaari
      // ho jata hai aur feed slow khulti hai
      const img = new Image();
      img.onload = () => {
        const max = 1080;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        if (scale === 1 && file.size < 300000) return setter(reader.result);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        setter(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => setter(reader.result);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const startCrop = (file, target) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCrop({ src: reader.result, target, zoom: 1.25, x: 50, y: 50 });
    reader.readAsDataURL(file);
  };

  const applyCrop = () => {
    const img = new Image();
    img.onload = () => {
      const ratio = crop.target === "banner" ? 3 : 1;
      const outW = crop.target === "banner" ? 900 : 400;
      const outH = outW / ratio;
      let cropW = img.width / crop.zoom;
      let cropH = cropW / ratio;
      if (cropH > img.height / crop.zoom) {
        cropH = img.height / crop.zoom;
        cropW = cropH * ratio;
      }
      const sx = Math.min(Math.max((img.width - cropW) * crop.x / 100, 0), img.width - cropW);
      const sy = Math.min(Math.max((img.height - cropH) * crop.y / 100, 0), img.height - cropH);
      const canvas = document.createElement("canvas");
      canvas.width = outW; canvas.height = outH;
      canvas.getContext("2d").drawImage(img, sx, sy, cropW, cropH, 0, 0, outW, outH);
      const result = canvas.toDataURL("image/jpeg", 0.85);
      if (crop.target === "banner") setEditBanner(result); else setEditPic(result);
      setCrop(null);
    };
    img.src = crop.src;
  };

  const createPost = async (e) => {
    e.preventDefault();
    if (!postText.trim() && !postImage) return setError("Please add some text or a photo");
    const res = await fetch(`${API}/api/posts`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ text: postText, image: postImage }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.message);
    setPosts([data, ...posts]);
    setPostText(""); setPostImage(""); setError("");
    setPage("home");
  };

  const updatePost = (updated) => {
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)));
  };

  const toggleLike = async (id) => {
    const res = await fetch(`${API}/api/posts/${id}/like`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    updatePost(await res.json());
  };

  const toggleSave = async (id) => {
    const res = await fetch(`${API}/api/posts/${id}/save`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    updatePost(await res.json());
  };

  const addComment = async (id) => {
    const text = commentText[id];
    if (!text?.trim()) return;
    const res = await fetch(`${API}/api/posts/${id}/comment`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ text }),
    });
    updatePost(await res.json());
    setCommentText({ ...commentText, [id]: "" });
  };

  const toggleCommentLike = async (id, index) => {
    const res = await fetch(`${API}/api/posts/${id}/comment/${index}/like`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    updatePost(await res.json());
  };

  const openProfile = async (uname) => {
    if (page !== "profile") setProfileFrom(page);
    if (uname === username) {
      setViewUser(null);
      setPage("profile");
      setProfileTab("posts");
      return;
    }
    const res = await fetch(`${API}/api/auth/user/${uname}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) {
      setViewUser(data);
      setPage("profile");
      setProfileTab("posts");
    }
  };

  const toggleFollow = async (uname) => {
    const res = await fetch(`${API}/api/auth/follow/${uname}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) return setError(data.message);
    setMyFollowing(data.following);
    if (viewUser && viewUser.username === uname) {
      setViewUser({ ...viewUser, followers: data.followers });
    }
  };

  const openEdit = () => {
    setEditName(name || username);
    setEditPic(profilePic);
    setEditBanner(bannerPic);
    setEditBio(bio);
    setEditAbout(about);
    setEditing(true);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/api/auth/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: editName, profilePic: editPic, bannerPic: editBanner, bio: editBio, about: editAbout }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.message);
    saveMe(data);
    setEditing(false);
    setError("");
    loadPosts();
  };

  const sendChat = async (e) => {
    e.preventDefault();
    if (!chatText.trim() || !chatWith) return;
    const res = await fetch(`${API}/api/auth/message/${chatWith}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ text: chatText }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.message);
    saveMe(data);
    setChatText("");
  };

  const myPosts = posts.filter((p) => p.username === username);
  const savedPosts = posts.filter((p) => p.savedBy?.includes(username));
  const myTotalViews = myPosts.reduce((sum, p) => sum + (p.views || 0), 0);

  // Chat wale bande: jinhone bheja ya jinhe bheja
  const lastMessage = (person) =>
    [
      ...inbox.filter((m) => m.from === person).map((m) => ({ ...m, mine: false })),
      ...sent.filter((m) => m.to === person).map((m) => ({ ...m, mine: true })),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  const chatPeople = [...new Set([
    ...inbox.map((m) => m.from),
    ...sent.map((m) => m.to),
  ])].sort((a, b) => new Date(lastMessage(b)?.createdAt || 0) - new Date(lastMessage(a)?.createdAt || 0));
  useEffect(() => {
    chatPeople.forEach(async (person) => {
      if (chatProfiles[person]) return;
      try {
        const res = await fetch(`${API}/api/auth/user/${person}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) setChatProfiles((prev) => ({ ...prev, [person]: data }));
      } catch {}
    });
  }, [page, inbox, sent]);

  useEffect(() => {
    const people = [...new Set(posts.flatMap((post) => post.comments.map((c) => c.username)))];
    people.forEach(async (person) => {
      if (chatProfiles[person]) return;
      try {
        const res = await fetch(`${API}/api/auth/user/${person}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) setChatProfiles((prev) => ({ ...prev, [person]: data }));
      } catch {}
    });
  }, [posts]);

  const thread = chatWith
    ? [
        ...inbox.filter((m) => m.from === chatWith).map((m) => ({ ...m, mine: false })),
        ...sent.filter((m) => m.to === chatWith).map((m) => ({ ...m, mine: true })),
      ].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    : [];

  const navActive = page === "profile" && viewUser ? profileFrom : page;
  const goPage = (pg) => { setViewUser(null); setPage(pg); };

  const avatar = (pic, label, cls) =>
    pic ? (
      <img src={pic} alt="profile" className={cls} />
    ) : (
      <div className={cls + " avatar-letter"}>{(label || "?")[0].toUpperCase()}</div>
    );

  const renderPost = (post) => (
    <div className="post" key={post._id}>
      <div className="post-head">
        <div className="clickable" onClick={() => openProfile(post.username)}>
          {avatar(post.authorPic, post.authorName, "avatar-small")}
        </div>
        <div className="clickable" onClick={() => openProfile(post.username)}>
          <p className="post-name">{post.authorName || post.username}</p>
          <p className="post-handle">@{post.username}</p>
        </div>
        {post.username !== username && (
          <button className="follow-btn" onClick={() => toggleFollow(post.username)}>
            {myFollowing.includes(post.username) ? "Following" : "+ Follow"}
          </button>
        )}
      </div>
      {post.text && <p>{post.text}</p>}
      {post.image && (
        <img src={post.image} alt="post" loading="lazy" className="post-img" onClick={() => setFullImage(post.image)} />
      )}
      <div className="post-actions">
        <button onClick={() => toggleLike(post._id)}>
          <Icon d={ICONS.heart} fill={post.likes.includes(username)} red={post.likes.includes(username)} /> {formatCount(post.likes.length)}
        </button>
        <button onClick={() => setOpenComments({ ...openComments, [post._id]: !openComments[post._id] })}><Icon d={ICONS.comment} /> {formatCount(post.comments.length)}</button>
        <span><Icon d={ICONS.eye} /> {formatCount(post.views || 0)}</span>
        <button className="save-btn" onClick={() => toggleSave(post._id)}>
          <Icon d={ICONS.bookmark} fill={post.savedBy?.includes(username)} />
        </button>
      </div>
      {post.likes.length > 0 && <p className="small">Liked by: {post.likes.join(", ")}</p>}
      {openComments[post._id] && (
      <div className="comments">
        {post.comments.map((c, i) => (
          <div key={i} className="comment-item">
            <div className="clickable" onClick={() => openProfile(c.username)}>
              {avatar(chatProfiles[c.username]?.profilePic, chatProfiles[c.username]?.name || c.username, "avatar-small")}
            </div>
            <div>
              <div className="clickable" onClick={() => openProfile(c.username)}>
                <p className="post-name">{chatProfiles[c.username]?.name || c.username}</p>
                <p className="post-handle">@{c.username}</p>
              </div>
              <p className="comment-text">{c.text}</p>
            </div>
            <button type="button" className="comment-like" onClick={() => toggleCommentLike(post._id, i)}>
              <Icon d={ICONS.heart} fill={(c.likes || []).includes(username)} red={(c.likes || []).includes(username)} />
              <span>{formatCount((c.likes || []).length)}</span>
            </button>
          </div>
        ))}
        <div className="comment-row">
          <input
            placeholder="Write a comment..."
            value={commentText[post._id] || ""}
            onChange={(e) => setCommentText({ ...commentText, [post._id]: e.target.value })}
          />
          <button onClick={() => addComment(post._id)}>Send</button>
        </div>
      </div>
      )}
    </div>
  );

  const topBar = (title) => (
    <header>
      <h1>{title}</h1>
      <div className="top-right">
        <span className="small">Hello, {name || username}</span>
        <div className="clickable" onClick={() => openProfile(username)}>
          {avatar(profilePic, name || username, "avatar-top")}
        </div>
      </div>
    </header>
  );

  if (!token) {
    return (
      <div className="auth-box">
        <h1>Mini Social Post App</h1>
        <form onSubmit={handleAuth}>
          {mode === "signup" && (
            <input
              placeholder="Username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <div className="password-row">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <button type="button" className="eye-btn" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <Icon d={ICONS.eyeOff} /> : <Icon d={ICONS.eye} />}
            </button>
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit">{mode === "signup" ? "Sign Up" : "Login"}</button>
        </form>
        <p>
          {mode === "signup" ? "Already have an account?" : "Don't have an account?"}{" "}
          <button className="link-btn" onClick={() => setMode(mode === "signup" ? "login" : "signup")}>
            {mode === "signup" ? "Log in" : "Sign up"}
          </button>
        </p>
      </div>
    );
  }

  const profilePosts = viewUser ? posts.filter((p) => p.username === viewUser.username) : myPosts;
  const profileViews = profilePosts.reduce((sum, p) => sum + (p.views || 0), 0);

  return (
    <div className="container">
      {page === "home" && (
        <>
          {topBar("Mini Social Post App")}
          <div className="feed">
            {posts.map(renderPost)}
            {posts.length === 0 && <p>No posts yet. Be the first to post!</p>}
          </div>
        </>
      )}

      {page === "post" && (
        <>
          {topBar("New Post")}
          <form className="create-post" onSubmit={createPost}>
            <textarea placeholder="Write something..." value={postText} onChange={(e) => setPostText(e.target.value)} />
            {postImage && (
              <div className="preview-wrap">
                <img src={postImage} alt="preview" className="preview" />
                <button type="button" className="preview-remove" onClick={() => setPostImage("")}>✕</button>
              </div>
            )}
            <div className="create-row">
              <button type="button" className="photo-btn" onClick={() => postFileRef.current.click()}>
                <Icon d={ICONS.image} /> Add photo
              </button>
              <input ref={postFileRef} type="file" accept="image/*" hidden
                onChange={(e) => { readImage(e.target.files[0], setPostImage); e.target.value = ""; }} />
              <button type="submit">Post</button>
            </div>
            {error && <p className="error">{error}</p>}
          </form>
        </>
      )}

      {page === "saved" && (
        <>
          {topBar("Saved Posts")}
          <div className="feed">
            {savedPosts.map(renderPost)}
            {savedPosts.length === 0 && <p>Nothing saved yet. Tap the bookmark on a post and it will show up here.</p>}
          </div>
        </>
      )}

      {page === "message" && (
        <>
          {topBar("Messages")}
          {!chatWith && (
            <div className="feed">
              {chatPeople.map((person) => (
                <div className="post chat-person clickable" key={person} onClick={() => setChatWith(person)}>
                  {avatar(chatProfiles[person]?.profilePic, chatProfiles[person]?.name || person, "avatar-small")}
                  <div>
                    <p className="post-name">{chatProfiles[person]?.name || person}</p>
                    <p className="small">@{person}</p>
                    <p className="small last-msg">{lastMessage(person) ? (lastMessage(person).mine ? "You: " : "") + lastMessage(person).text : "Tap to open chat"}</p>
                  </div>
                </div>
              ))}
              {chatPeople.length === 0 && (
                <p>No chats yet. Go to someone's profile and tap Message to start a chat here.</p>
              )}
            </div>
          )}
          {chatWith && (
            <div className="chat-box">
              <div className="chat-head">
                <button className="link-btn" onClick={() => setChatWith("")}>← Back</button>
                <span className="clickable chat-head-user" onClick={() => openProfile(chatWith)}>{avatar(chatProfiles[chatWith]?.profilePic, chatProfiles[chatWith]?.name || chatWith, "avatar-small")}<b>{chatProfiles[chatWith]?.name || chatWith}</b><span className="small">@{chatWith}</span></span>
              </div>
              <div className="chat-thread">
                {thread.map((m, i) => (
                  <div key={i} className={m.mine ? "bubble mine" : "bubble theirs"}>
                    {m.text}
                  </div>
                ))}
                {thread.length === 0 && <p className="small">Send the first message.</p>}
              </div>
              <form className="comment-row" onSubmit={sendChat}>
                <input placeholder="Write a message..." value={chatText} onChange={(e) => setChatText(e.target.value)} />
                <button type="submit">Send</button>
              </form>
              {error && <p className="error">{error}</p>}
            </div>
          )}
        </>
      )}

      {page === "profile" && (
        <div className="profile">
          {viewUser && (
            <button type="button" className="back-btn" onClick={() => { setViewUser(null); setPage(profileFrom); }}>← Back</button>
          )}
          <div
            className="cover clickable"
            onClick={() => {
              const pic = viewUser ? viewUser.bannerPic : bannerPic;
              if (viewUser) { if (pic) setFullImage(pic); }
              else setOwnMenu(ownMenu === "banner" ? "" : "banner");
            }}
            style={(viewUser ? viewUser.bannerPic : bannerPic)
              ? { backgroundImage: `url(${viewUser ? viewUser.bannerPic : bannerPic})` }
              : {}}
          ></div>
          {ownMenu === "banner" && !viewUser && (
            <div className="photo-menu">
              <button type="button" onClick={() => { setOwnMenu(""); if (bannerPic) setFullImage(bannerPic); }}><Icon d={ICONS.eye} /> View</button>
              <button type="button" onClick={() => { setOwnMenu(""); openEdit(); }}><Icon d={ICONS.edit} /> Edit</button>
            </div>
          )}
          <div className="profile-top">
            {viewUser ? (
              <div className="clickable" onClick={() => viewUser.profilePic && setFullImage(viewUser.profilePic)}>
                {avatar(viewUser.profilePic, viewUser.name || viewUser.username, "avatar-big")}
              </div>
            ) : (
              <div>
                <div className="avatar-wrap" onClick={() => setOwnMenu(ownMenu === "photo" ? "" : "photo")} title="Photo">
                  {avatar(profilePic, name || username, "avatar-big")}
                  <span className="avatar-edit"><Icon d={ICONS.edit} /></span>
                </div>
                {ownMenu === "photo" && (
                  <div className="photo-menu">
                    <button type="button" onClick={() => { setOwnMenu(""); if (profilePic) setFullImage(profilePic); }}><Icon d={ICONS.eye} /> View</button>
                    <button type="button" onClick={() => { setOwnMenu(""); openEdit(); }}><Icon d={ICONS.edit} /> Edit</button>
                  </div>
                )}
              </div>
            )}
            {viewUser ? (
              <div className="profile-btns">
                <button
                  className="logout-btn"
                  onClick={() => { setChatWith(viewUser.username); setPage("message"); }}
                >
                  Message
                </button>
                <button className="edit-btn" onClick={() => toggleFollow(viewUser.username)}>
                  {myFollowing.includes(viewUser.username) ? "Following" : "+ Follow"}
                </button>
              </div>
            ) : (
              <div className="profile-btns">
                <button className="edit-btn" onClick={openEdit}>Edit Profile</button>
                <button className="danger-btn" onClick={logout}>Logout</button>
              </div>
            )}
          </div>
          <h1 className="profile-name">{viewUser ? viewUser.name || viewUser.username : name || username}</h1>
          <p className="profile-handle">@{viewUser ? viewUser.username : username}</p>
          {(viewUser ? viewUser.bio : bio) && <p className="profile-bio">{viewUser ? viewUser.bio : bio}</p>}
          <p className="profile-stats">
            <b>{formatCount(profilePosts.length)}</b> Posts&nbsp;&nbsp;
            <b>{formatCount(viewUser ? viewUser.followers.length : myFollowers.length)}</b> Followers&nbsp;&nbsp;
            <b>{formatCount(viewUser ? viewUser.following.length : myFollowing.length)}</b> Following
          </p>
          <div className="tabs">
            <button className={profileTab === "posts" ? "tab active" : "tab"} onClick={() => setProfileTab("posts")}>
              Posts
            </button>
            {!viewUser && (
              <button className={profileTab === "saved" ? "tab active" : "tab"} onClick={() => setProfileTab("saved")}>
                Saved
              </button>
            )}
            <button className={profileTab === "about" ? "tab active" : "tab"} onClick={() => setProfileTab("about")}>
              About
            </button>
          </div>
          {profileTab === "posts" && (
            <div className="feed">
              {profilePosts.map(renderPost)}
              {profilePosts.length === 0 && <p>No posts yet.</p>}
            </div>
          )}
          {profileTab === "saved" && !viewUser && (
            <div className="feed">
              {savedPosts.map(renderPost)}
              {savedPosts.length === 0 && <p>Nothing saved yet.</p>}
            </div>
          )}
          {profileTab === "about" && (
            <div className="post">
              <p><b>Name:</b> {viewUser ? viewUser.name || viewUser.username : name || username}</p>
              <p><b>Username:</b> @{viewUser ? viewUser.username : username}</p>
              <p><b>Posts:</b> {formatCount(profilePosts.length)}</p>
              <p><b>Total views:</b> <Icon d={ICONS.eye} /> {formatCount(viewUser ? profileViews : myTotalViews)}</p>
              <p><b>About:</b></p>
              <p className="profile-bio">{(viewUser ? viewUser.about : about) || "Nothing written yet. Go to Edit Profile to write about yourself."}</p>
              <p className="small">Member of Mini Social Post App</p>
            </div>
          )}
        </div>
      )}

      <nav className="bottom-nav">
        <button className={navActive === "post" ? "nav-btn active" : "nav-btn"} onClick={() => goPage("post")}>
          <span className="nav-icon"><Icon d={ICONS.plus} /></span>Post
        </button>
        <button className={navActive === "saved" ? "nav-btn active" : "nav-btn"} onClick={() => goPage("saved")}>
          <span className="nav-icon"><Icon d={ICONS.bookmark} /></span>Saved
        </button>
        <button className={navActive === "home" ? "nav-btn active" : "nav-btn"} onClick={() => goPage("home")}>
          <span className="nav-icon"><Icon d={ICONS.home} /></span>Home
        </button>
        <button className={navActive === "message" ? "nav-btn active" : "nav-btn"} onClick={() => goPage("message")}>
          <span className="nav-icon"><Icon d={ICONS.comment} /></span>Message
        </button>
        <button
          className={navActive === "profile" ? "nav-btn active" : "nav-btn"}
          onClick={() => { setViewUser(null); setPage("profile"); }}
        >
          <span className="nav-icon"><Icon d={ICONS.user} /></span>Profile
        </button>
      </nav>

      {editing && (
        <div className="full-overlay" onClick={() => setEditing(false)}>
          <form className="edit-box" onSubmit={saveProfile} onClick={(e) => e.stopPropagation()}>
            <h2>Edit Profile</h2>
            <div className="photo-pick" onClick={() => setPhotoMenu(!photoMenu)} title="Change photo">
              {avatar(editPic, editName || username, "avatar-big center")}
              <span className="camera-icon"><Icon d={ICONS.camera} /></span>
            </div>
            {photoMenu && (
              <div className="photo-menu">
                <button type="button" onClick={() => { setPhotoMenu(false); cameraRef.current.click(); }}><Icon d={ICONS.camera} /> Take a photo</button>
                <button type="button" onClick={() => { setPhotoMenu(false); fileRef.current.click(); }}><Icon d={ICONS.image} /> Upload a file</button>
              </div>
            )}
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden
              onChange={(e) => startCrop(e.target.files[0], "profile")} />
            <input ref={fileRef} type="file" accept="image/*" hidden
              onChange={(e) => startCrop(e.target.files[0], "profile")} />
            <p className="small center-text">Choose a photo to see a preview. It uploads only when you tap Save.</p>
            <label>Banner photo</label>
            <div className="banner-pick" onClick={() => bannerFileRef.current.click()} title="Change banner">
              {editBanner ? <img src={editBanner} alt="banner" className="banner-preview" /> : <div className="banner-empty">Choose a banner</div>}
              <span className="camera-icon"><Icon d={ICONS.camera} /></span>
            </div>
            <input ref={bannerFileRef} type="file" accept="image/*" hidden
              onChange={(e) => startCrop(e.target.files[0], "banner")} />
            <label>Name</label>
            <input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Your name" />
            <label>Bio (shown below your name)</label>
            <input value={editBio} onChange={(e) => setEditBio(e.target.value)} placeholder="A short text or link..." />
            <label>About (shown in the About section)</label>
            <textarea value={editAbout} onChange={(e) => setEditAbout(e.target.value)} placeholder="Write something about yourself..." />
            <label>Username (cannot be changed)</label>
            <input value={"@" + username} disabled />
            {error && <p className="error">{error}</p>}
            <div className="create-row">
              <button type="button" className="logout-btn" onClick={() => setEditing(false)}>Cancel</button>
              <button type="submit">Save</button>
            </div>
          </form>
        </div>
      )}

      {crop && (
        <div className="full-overlay">
          <div className="edit-box" onClick={(e) => e.stopPropagation()}>
            <h2>Edit photo</h2>
            <p className="small">Drag the photo to move it, use the slider to zoom. {crop.target === "banner" ? "The part inside the rectangle will show in your banner." : "The part inside the circle will show in your profile."}</p>
            <div className={crop.target === "banner" ? "crop-box banner-box" : "crop-box"}
              onMouseDown={(e) => { dragRef.current = { x: e.clientX, y: e.clientY, cx: crop.x, cy: crop.y }; }}
              onMouseMove={(e) => { if (!dragRef.current) return; setCrop({ ...crop, x: Math.max(0, Math.min(100, dragRef.current.cx - (e.clientX - dragRef.current.x) / 3)), y: Math.max(0, Math.min(100, dragRef.current.cy - (e.clientY - dragRef.current.y) / 3)) }); }}
              onMouseUp={() => { dragRef.current = null; }}
              onMouseLeave={() => { dragRef.current = null; }}
              onTouchStart={(e) => { const t = e.touches[0]; dragRef.current = { x: t.clientX, y: t.clientY, cx: crop.x, cy: crop.y }; }}
              onTouchMove={(e) => { if (!dragRef.current) return; const t = e.touches[0]; setCrop({ ...crop, x: Math.max(0, Math.min(100, dragRef.current.cx - (t.clientX - dragRef.current.x) / 3)), y: Math.max(0, Math.min(100, dragRef.current.cy - (t.clientY - dragRef.current.y) / 3)) }); }}
              onTouchEnd={() => { dragRef.current = null; }}
            >
              <img src={crop.src} alt="crop" draggable="false" style={{ transform: `scale(${crop.zoom})`, transformOrigin: `${crop.x}% ${crop.y}%`, objectPosition: `${crop.x}% ${crop.y}%` }} />
              <div className="crop-grid" />
              <div className={crop.target === "banner" ? "crop-rect" : "crop-circle"} />
            </div>
            <label>Zoom</label>
            <input type="range" min="1" max="3" step="0.05" value={crop.zoom}
              onChange={(e) => setCrop({ ...crop, zoom: Number(e.target.value) })} />
            <div className="create-row">
              <button type="button" className="logout-btn" onClick={() => setCrop(null)}>Cancel</button>
              <button type="button" onClick={applyCrop}>Crop and apply</button>
            </div>
          </div>
        </div>
      )}

      {fullImage && (
        <div className="full-overlay" onClick={() => setFullImage("")}>
          <img src={fullImage} alt="full" className="full-img" />
          <span className="full-close">✕</span>
        </div>
      )}
    </div>
  );
}

export default App;
